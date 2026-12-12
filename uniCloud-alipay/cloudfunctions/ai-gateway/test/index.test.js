"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { dispatch } = require("../index");
const { jsonResponse, fetchQueue } = require("./helpers");
const REGISTRY = require("./registry");

const ENV = {
  AI_GATEWAY_KEY: "{{SECRET_8m4k2n1v}}",
  OPENCODE_API_KEY: "sk-opencode",
  COMMANDCODE_API_KEY: "user_cc",
  DEEPSEEK_API_KEY: "{{SECRET_gl7b3xq9}}",
  SILICONFLOW_API_KEY: "sk-siliconflow",
};

const AUTH = { "x-api-key": "{{SECRET_8m4k2n1v}}" };

function httpEvent(path, options = {}) {
  const method = options.method || "POST";
  return {
    httpMethod: method,
    path,
    headers: options.headers || {},
    queryStringParameters: options.query || {},
    body: options.body === undefined ? "" : JSON.stringify(options.body),
    isBase64Encoded: false,
  };
}

function deps(fetchImpl, extra) {
  return {
    env: ENV,
    fileEnv: {},
    fetchImpl,
    routeConfig: REGISTRY,
    now: () => Date.parse("2026-11-17T00:00:00Z"),
    ...(extra || {}),
  };
}

const CHAT = { model: "chat", messages: [{ role: "user", content: "你好" }] };

test("GET / 返回服务说明且不需要鉴权", async () => {
  const res = await dispatch(httpEvent("/", { method: "GET" }), deps(fetchQueue([])));
  assert.equal(res.statusCode, 200);
  assert.equal(res.mpserverlessComposedResponse, true);
  const body = JSON.parse(res.body);
  assert.equal(body.name, "ai-gateway");
  assert.ok(body.openai.endpoints.includes("POST /chat/completions"));
});

test("OPTIONS 预检直接 204", async () => {
  const res = await dispatch(httpEvent("/v1/chat/completions", { method: "OPTIONS" }), deps(fetchQueue([])));
  assert.equal(res.statusCode, 204);
  assert.equal(res.headers["access-control-allow-origin"], "*");
});

test("URL 化未带密钥返回 401（OpenAI 错误形状）", async () => {
  const res = await dispatch(httpEvent("/v1/chat/completions", { body: CHAT }), deps(fetchQueue([])));
  assert.equal(res.statusCode, 401);
  assert.equal(JSON.parse(res.body).error.code, 4004);
});

test("OpenAI 路径透传上游响应，并带 Bearer 与 stream:false", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({
      id: "cmpl-1",
      choices: [{ index: 0, message: { role: "assistant", content: "你好呀" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 1, completion_tokens: 2 },
    }),
  ]);
  const res = await dispatch(httpEvent("/v1/chat/completions", { headers: AUTH, body: CHAT }), deps(fetchImpl));
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).choices[0].message.content, "你好呀");
  assert.equal(fetchImpl.calls[0].url, "https://api.deepseek.com/v1/chat/completions");
  assert.equal(fetchImpl.calls[0].headers.Authorization, "Bearer {{SECRET_gl7b3xq9}}");
  assert.equal(fetchImpl.calls[0].body.stream, false);
  assert.equal(fetchImpl.calls[0].body.model, "deepseek-chat");
});

test("URL 化带 stream:true 时忽略流式并标注响应头", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] }),
  ]);
  const res = await dispatch(
    httpEvent("/v1/chat/completions", { headers: AUTH, body: { ...CHAT, stream: true } }),
    deps(fetchImpl),
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["x-ai-gateway-stream"], "unsupported");
  assert.equal(fetchImpl.calls[0].body.stream, false);
});

test("callFunction 带 stream:true 也返回完整 JSON", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] }),
  ]);
  const res = await dispatch(
    { apiKey: AUTH["x-api-key"], action: "chat", ...CHAT, stream: true },
    deps(fetchImpl),
  );
  assert.equal(res.code, 0);
  assert.equal(res.data.content, "ok");
  assert.equal(fetchImpl.calls[0].body.stream, false);
});

test("callFunction 返回归一化结果与 attempts", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({
      id: "cmpl-2",
      choices: [{ message: { role: "assistant", content: "归一化" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 3, completion_tokens: 4 },
    }),
  ]);
  const res = await dispatch({ apiKey: "{{SECRET_8m4k2n1v}}", action: "chat", ...CHAT }, deps(fetchImpl));
  assert.equal(res.code, 0);
  assert.equal(res.data.content, "归一化");
  assert.equal(res.data.provider, "deepseek");
  assert.equal(res.data.model, "deepseek-chat");
  assert.equal(res.data.attempts.length, 1);
  assert.deepEqual(res.data.usage, { prompt_tokens: 3, completion_tokens: 4 });
});

test("action=models 返回别名与路由组，不请求上游", async () => {
  const fetchImpl = fetchQueue([]);
  const res = await dispatch({ apiKey: AUTH["x-api-key"], action: "models" }, deps(fetchImpl));
  assert.equal(res.code, 0);
  assert.deepEqual(res.data, {
    default: "chat",
    models: ["chat", "cc-chat", "oc-chat", "oc-claude", "embed", "rerank", "image"],
    groups: ["group/coding"],
  });
  assert.equal(fetchImpl.calls.length, 0);
});

test("GET /v1/models 返回别名与组，不带供应商前缀", async () => {
  const fetchImpl = fetchQueue([]);
  const res = await dispatch(httpEvent("/v1/models", { method: "GET", headers: AUTH }), deps(fetchImpl));
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.deepEqual(
    body.data.map((m) => m.id),
    ["chat", "cc-chat", "oc-chat", "oc-claude", "embed", "rerank", "image", "group/coding"]
  );
  assert.equal(body.data[0].object, "model");
  assert.equal(fetchImpl.calls.length, 0);
});

test("models 传 source=upstream 时才去拉上游清单", async () => {
  const fetchImpl = fetchQueue([jsonResponse({ data: [{ id: "deepseek-chat" }] })]);
  const res = await dispatch({ apiKey: AUTH["x-api-key"], action: "models", source: "upstream", provider: "deepseek" }, deps(fetchImpl));
  assert.equal(res.code, 0);
  assert.equal(fetchImpl.calls.length, 1);
  assert.match(fetchImpl.calls[0].url, /deepseek\.com/);
});

test("未知模型报 4003 并列出可用别名与组", async () => {
  const res = await dispatch(
    { apiKey: AUTH["x-api-key"], action: "chat", model: "nope", messages: [{ role: "user", content: "x" }] },
    deps(fetchQueue([]))
  );
  assert.equal(res.code, 4003);
  assert.match(res.message, /未知模型/);
  assert.match(res.message, /chat/);
  assert.match(res.message, /group\/coding/);
});

test("直连 provider/model 可用", async () => {
  const fetchImpl = fetchQueue([jsonResponse({ choices: [{ message: { content: "ok" } }] })]);
  const res = await dispatch(
    { apiKey: AUTH["x-api-key"], action: "chat", model: "deepseek/deepseek-reasoner", messages: [{ role: "user", content: "x" }] },
    deps(fetchImpl)
  );
  assert.equal(res.code, 0);
  assert.equal(fetchImpl.calls[0].body.model, "deepseek-reasoner");
});

test("未知路径返回 404，方法不匹配返回 405", async () => {
  const notFound = await dispatch(httpEvent("/v1/whatever", { headers: AUTH }), deps(fetchQueue([])));
  assert.equal(notFound.statusCode, 404);
  const wrongMethod = await dispatch(httpEvent("/v1/models", { method: "POST", headers: AUTH }), deps(fetchQueue([])));
  assert.equal(wrongMethod.statusCode, 405);
});

test("能力不支持时返回 4006，路由组不能用于 embeddings", async () => {
  const res = await dispatch(
    httpEvent("/v1/embeddings", { headers: AUTH, body: { model: "chat", input: "x" } }),
    deps(fetchQueue([])),
  );
  assert.equal(res.statusCode, 400);
  assert.equal(JSON.parse(res.body).error.code, 4006);

  const group = await dispatch(
    httpEvent("/v1/embeddings", { headers: AUTH, body: { model: "group/coding", input: "x" } }),
    deps(fetchQueue([])),
  );
  assert.equal(JSON.parse(group.body).error.code, 4006);
});
