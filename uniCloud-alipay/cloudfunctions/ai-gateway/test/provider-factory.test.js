"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { getProvider } = require("../lib/providers");
const { createConfig } = require("../lib/config");
const { jsonResponse, fetchQueue } = require("./helpers");

function configOf(routeConfig, env) {
  return createConfig(env || {}, { fileEnv: {}, routeConfig });
}

const RELAY_CONFIG = {
  default: "chat",
  providers: {
    relay: {
      label: "Relay",
      protocol: "openai",
      baseUrl: "https://relay.example.com/v1",
      apiKeyEnv: "RELAY_KEY",
      headers: { "x-custom": "1" },
      chatPath: "/chat/completions",
      modelsPath: "/models",
      timeoutMs: 30000,
    },
  },
  models: { chat: { provider: "relay", model: "m" } },
  groups: {},
};

test("自定义 OpenAI 兼容线路使用配置里的 baseUrl / headers / 路径", async () => {
  const fetchImpl = fetchQueue([jsonResponse({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] })]);
  const config = configOf(RELAY_CONFIG, { RELAY_KEY: "sk-x" });
  const ctx = { config, fetchImpl, now: Date.now };
  const json = await getProvider(config.providers.relay, ctx).chat({ model: "m", messages: [{ role: "user", content: "hi" }] }, ctx);
  assert.equal(json.choices[0].message.content, "ok");
  assert.equal(fetchImpl.calls[0].url, "https://relay.example.com/v1/chat/completions");
  assert.equal(fetchImpl.calls[0].headers["x-custom"], "1");
  assert.equal(fetchImpl.calls[0].headers.Authorization, "Bearer sk-x");
});

test("anthropic 协议走 messages 路径与 x-api-key，并转换请求/响应", async () => {
  const fetchImpl = fetchQueue([jsonResponse({
    id: "msg_1",
    content: [{ type: "text", text: "你好" }],
    stop_reason: "end_turn",
    usage: { input_tokens: 3, output_tokens: 2 },
  })]);
  const config = configOf({
    default: "claude",
    providers: {
      anthropic: {
        label: "Anthropic",
        protocol: "anthropic",
        baseUrl: "https://api.anthropic.com",
        apiKeyEnv: "ANTHROPIC_API_KEY",
        messagesPath: "/v1/messages",
        timeoutMs: 30000,
      },
    },
    models: { claude: { provider: "anthropic", model: "claude-sonnet-5" } },
    groups: {},
  }, { ANTHROPIC_API_KEY: "sk-ant" });
  const ctx = { config, fetchImpl, now: Date.now };
  const json = await getProvider(config.providers.anthropic, ctx).chat(
    { model: "claude-sonnet-5", messages: [{ role: "user", content: "hi" }], max_tokens: 128 },
    ctx
  );
  assert.equal(json.choices[0].message.content, "你好");
  assert.equal(fetchImpl.calls[0].url, "https://api.anthropic.com/v1/messages");
  assert.equal(fetchImpl.calls[0].headers["x-api-key"], "sk-ant");
  assert.equal(fetchImpl.calls[0].headers["anthropic-version"], "2023-06-01");
  assert.equal(fetchImpl.calls[0].body.max_tokens, 128);
});

test("缺少密钥时按 apiKeyEnv 报 5003", async () => {
  const config = configOf(RELAY_CONFIG, {});
  const ctx = { config, fetchImpl: async () => jsonResponse({}), now: Date.now };
  await assert.rejects(
    getProvider(config.providers.relay, ctx).chat({ model: "m", messages: [{ role: "user", content: "hi" }] }, ctx),
    (e) => e.code === 5003 && /RELAY_KEY/.test(e.message)
  );
});
