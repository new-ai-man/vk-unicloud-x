"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { dispatch } = require("../index");
const { jsonResponse, streamResponse, fetchQueue } = require("./helpers");
const REGISTRY = require("./registry");

const ENV = {
  AI_GATEWAY_KEY: "{{SECRET_8m4k2n1v}}",
  OPENCODE_API_KEY: "sk-opencode",
  COMMANDCODE_API_KEY: "user_cc",
  DEEPSEEK_API_KEY: "{{SECRET_gl7b3xq9}}",
  SILICONFLOW_API_KEY: "sk-siliconflow",
};

const deps = (fetchImpl) => ({ env: ENV, fileEnv: {}, fetchImpl, routeConfig: REGISTRY, now: () => Date.parse("2026-11-17T00:00:00Z") });

test("Command Code：官方 403 时降级 alpha 并拼出 CLI envelope", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ error: { message: "upgrade_required", code: "upgrade_required" } }, { status: 403 }),
    streamResponse('{"type":"text-delta","text":"hi"}\n{"type":"finish","finishReason":"stop"}\n'),
  ]);
  const res = await dispatch(
    {
      apiKey: "{{SECRET_8m4k2n1v}}",
      action: "chat",
      model: "cc-chat",
      messages: [
        { role: "system", content: "sys" },
        { role: "user", content: "hi" },
      ],
    },
    deps(fetchImpl),
  );

  assert.equal(res.code, 0);
  assert.equal(res.data.content, "hi");
  assert.equal(fetchImpl.calls[0].url, "https://api.commandcode.ai/provider/v1/chat/completions");
  assert.equal(fetchImpl.calls[1].url, "https://api.commandcode.ai/alpha/generate");

  const envelope = fetchImpl.calls[1].body;
  assert.equal(envelope.params.model, "deepseek/deepseek-v4-flash");
  assert.equal(envelope.params.system, "sys");
  assert.equal(envelope.params.max_tokens, 4096);
  assert.equal(envelope.permissionMode, "standard");
  assert.deepEqual(envelope.params.messages, [{ role: "user", content: [{ type: "text", text: "hi" }] }]);
  assert.equal(fetchImpl.calls[1].headers["x-session-id"], envelope.threadId);
  assert.match(envelope.threadId, /^gw-/);
});

test("Command Code：COMMAND_CODE_ROUTE=provider 不降级", async () => {
  const fetchImpl = fetchQueue([jsonResponse({ error: { message: "upgrade_required" } }, { status: 403 })]);
  const res = await dispatch(
    { apiKey: "{{SECRET_8m4k2n1v}}", action: "chat", model: "cc-chat", messages: [{ role: "user", content: "hi" }] },
    { ...deps(fetchImpl), env: { ...ENV, COMMAND_CODE_ROUTE: "provider" } },
  );
  assert.equal(res.code, 4022);
  assert.equal(fetchImpl.calls.length, 1);
});

test("opencode：Claude 模型走 Anthropic messages 并转回 OpenAI 形状", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({
      id: "msg_1",
      type: "message",
      content: [{ type: "text", text: "hello" }],
      stop_reason: "end_turn",
      usage: { input_tokens: 1, output_tokens: 2 },
    }),
  ]);
  const res = await dispatch(
    {
      apiKey: "{{SECRET_8m4k2n1v}}",
      action: "chat",
      model: "oc-claude",
      messages: [{ role: "user", content: "hi" }],
    },
    deps(fetchImpl),
  );

  assert.equal(res.code, 0);
  assert.equal(res.data.content, "hello");
  assert.equal(res.data.finishReason, "stop");
  assert.equal(res.data.usage.prompt_tokens, 1);
  assert.equal(fetchImpl.calls[0].url, "https://opencode.ai/zen/go/v1/messages");
  assert.equal(fetchImpl.calls[0].headers["x-api-key"], "sk-opencode");
  assert.equal(fetchImpl.calls[0].body.max_tokens, 4096);
});

test("opencode：普通模型走 chat/completions", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] }),
  ]);
  const res = await dispatch(
    { apiKey: "{{SECRET_8m4k2n1v}}", action: "chat", model: "oc-chat", messages: [{ role: "user", content: "hi" }] },
    deps(fetchImpl),
  );
  assert.equal(res.code, 0);
  assert.equal(fetchImpl.calls[0].url, "https://opencode.ai/zen/go/v1/chat/completions");
  assert.equal(fetchImpl.calls[0].headers.Authorization, "Bearer sk-opencode");
});

test("硅基流动：embeddings / rerank / image 打到对应路径", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ data: [{ embedding: [0.1], index: 0 }] }),
    jsonResponse({ results: [{ index: 0, relevance_score: 0.9 }] }),
    jsonResponse({ images: [{ url: "https://img" }] }),
  ]);
  const base = { apiKey: "{{SECRET_8m4k2n1v}}" };

  const embed = await dispatch({ ...base, action: "embeddings", model: "embed", input: ["a"] }, deps(fetchImpl));
  const rerank = await dispatch(
    { ...base, action: "rerank", model: "rerank", query: "q", documents: ["a", "b"] },
    deps(fetchImpl),
  );
  const image = await dispatch(
    { ...base, action: "image", model: "image", prompt: "cat" },
    deps(fetchImpl),
  );

  assert.equal(embed.code, 0);
  assert.equal(rerank.code, 0);
  assert.equal(image.code, 0);
  assert.equal(fetchImpl.calls[0].url, "https://api.siliconflow.cn/v1/embeddings");
  assert.equal(fetchImpl.calls[0].body.model, "BAAI/bge-m3");
  assert.equal(fetchImpl.calls[1].url, "https://api.siliconflow.cn/v1/rerank");
  assert.equal(fetchImpl.calls[2].url, "https://api.siliconflow.cn/v1/images/generations");
  assert.equal(fetchImpl.calls[2].body.batch_size, undefined);
});

test("上游 429 / 401 / 500 映射到统一错误码", async () => {
  const cases = [
    [jsonResponse({ error: { message: "rate limited" } }, { status: 429 }), 4021],
    [jsonResponse({ error: { message: "bad key" } }, { status: 401 }), 4020],
    [jsonResponse({ error: { message: "boom" } }, { status: 500 }), 5002],
    [jsonResponse({ error: { message: "model not found" } }, { status: 404 }), 4023],
  ];
  for (const [response, code] of cases) {
    const res = await dispatch(
      { apiKey: "{{SECRET_8m4k2n1v}}", action: "chat", model: "chat", messages: [{ role: "user", content: "x" }] },
      deps(fetchQueue([response])),
    );
    assert.equal(res.code, code);
  }
});
