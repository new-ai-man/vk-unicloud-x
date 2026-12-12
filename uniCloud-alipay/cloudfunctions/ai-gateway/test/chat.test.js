"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { executeRoute } = require("../lib/chat");
const { createConfig } = require("../lib/config");
const { createBudget } = require("../lib/budget");
const { fetchQueue, jsonResponse } = require("./helpers");
const REGISTRY = require("./registry");

const ENV = { DEEPSEEK_API_KEY: "k1", OPENCODE_API_KEY: "k2" };

function buildCtx(fetchImpl, options = {}) {
  const now = options.now || (() => 0);
  const config = createConfig(ENV, { fileEnv: {}, routeConfig: options.routeConfig || REGISTRY });
  return {
    config,
    fetchImpl,
    now,
    budget: options.budget || createBudget({ budgetMs: 100000, now }),
    http: false,
    openai: false,
  };
}

const EVENT = { action: "chat", model: "group/coding", messages: [{ role: "user", content: "hi" }] };

test("首个成员 429 时切到下一个成员并成功", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ error: { message: "rate limited" } }, { status: 429 }),
    jsonResponse({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] }),
  ]);
  const result = await executeRoute(EVENT, buildCtx(fetchImpl));
  assert.equal(result.json.choices[0].message.content, "ok");
  assert.equal(result.target.provider, "opencode");
  assert.equal(result.attempts.length, 2);
  assert.equal(result.attempts[0].code, 4021);
});

test("全部成员失败时抛最后一个错误，并带 attempts", async () => {
  const fetchImpl = fetchQueue([
    jsonResponse({ error: { message: "rate limited" } }, { status: 429 }),
    jsonResponse({ error: { message: "boom" } }, { status: 500 }),
  ]);
  await assert.rejects(executeRoute(EVENT, buildCtx(fetchImpl)), (e) => {
    assert.equal(e.code, 5002);
    assert.equal(e.attempts.length, 2);
    return true;
  });
});

test("参数错误不再换成员", async () => {
  const fetchImpl = fetchQueue([jsonResponse({ error: { message: "bad" } }, { status: 400 })]);
  await assert.rejects(executeRoute(EVENT, buildCtx(fetchImpl)), (e) => {
    assert.equal(e.code, 4008);
    assert.equal(fetchImpl.calls.length, 1);
    return true;
  });
});

test("预算不足时不再换成员，报 5041", async () => {
  let now = 0;
  const budget = createBudget({ budgetMs: 20000, now: () => now });
  const fetchImpl = async () => {
    now = 18000;
    return jsonResponse({ error: { message: "rate limited" } }, { status: 429 });
  };
  await assert.rejects(executeRoute(EVENT, buildCtx(fetchImpl, { budget, now: () => now })), (e) => {
    assert.equal(e.code, 5041);
    assert.equal(e.attempts.length, 1);
    return true;
  });
});

test("locked 字段不被客户端覆盖，未锁定的字段客户端优先", async () => {
  const routeConfig = {
    ...REGISTRY,
    models: {
      ...REGISTRY.models,
      chat: { ...REGISTRY.models.chat, params: { temperature: 0.2, top_p: 0.9 }, locked: ["temperature"] },
    },
    groups: {},
  };
  const fetchImpl = fetchQueue([jsonResponse({ choices: [{ message: { content: "ok" } }] })]);
  const ctx = buildCtx(fetchImpl, { routeConfig });
  await executeRoute({ ...EVENT, model: "chat", temperature: 0.9, top_p: 0.1 }, ctx);
  assert.equal(fetchImpl.calls[0].body.temperature, 0.2);
  assert.equal(fetchImpl.calls[0].body.top_p, 0.1);
});
