"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { validateConfig } = require("../lib/route-schema");
const BASE = require("./registry");

function clone() {
  return JSON.parse(JSON.stringify(BASE));
}

test("默认配置合法", () => {
  assert.deepEqual(validateConfig(BASE), []);
});

test("baseUrl 必须是 http(s)", () => {
  const cfg = clone();
  cfg.providers.deepseek.baseUrl = "ftp://x";
  assert.equal(validateConfig(cfg)[0].path, "providers.deepseek.baseUrl");
});

test("模型引用的 provider 必须存在", () => {
  const cfg = clone();
  cfg.models.chat.provider = "nope";
  assert.match(validateConfig(cfg)[0].message, /provider/);
});

test("组引用不存在的模型 / 组", () => {
  const cfg = clone();
  cfg.groups.coding.members = ["chat", "group/none"];
  const errors = validateConfig(cfg);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /group\/none/);
});

test("组循环引用与过深嵌套被拒绝", () => {
  const cfg = clone();
  cfg.groups = {
    a: { members: ["group/b"] },
    b: { members: ["group/a"] },
  };
  assert.match(validateConfig(cfg)[0].message, /循环/);

  const deep = clone();
  deep.groups = {
    a: { members: ["group/b"] },
    b: { members: ["group/c"] },
    c: { members: ["group/d"] },
    d: { members: ["chat"] },
  };
  assert.match(validateConfig(deep)[0].message, /嵌套/);
});

test("别名只允许小写字母数字下划线中划线，且不能带 group/ 前缀", () => {
  const cfg = clone();
  cfg.models["Bad Name"] = { provider: "deepseek", model: "x" };
  assert.ok(validateConfig(cfg).some((e) => e.path === "models.Bad Name"));

  const prefixed = clone();
  prefixed.models["group/x"] = { provider: "deepseek", model: "x" };
  assert.ok(validateConfig(prefixed).some((e) => e.path === "models.group/x"));
});

test("params 只允许白名单字段，locked 必须是 params 子集", () => {
  const cfg = clone();
  cfg.models.chat.params = { temperature: 0.5, nope: 1 };
  cfg.models.chat.locked = ["temperature", "top_p"];
  const errors = validateConfig(cfg);
  assert.ok(errors.some((e) => e.path === "models.chat.params.nope"));
  assert.ok(errors.some((e) => e.path === "models.chat.locked"));
});

test("routing / 权重 / 重试次数越界被拒绝", () => {
  const cfg = clone();
  cfg.groups.coding.routing = "smart";
  cfg.groups.coding.retry = { maxAttempts: 9 };
  cfg.groups.coding.weights = { chat: 5000 };
  const errors = validateConfig(cfg);
  assert.ok(errors.some((e) => e.path === "groups.coding.routing"));
  assert.ok(errors.some((e) => e.path === "groups.coding.retry.maxAttempts"));
  assert.ok(errors.some((e) => e.path === "groups.coding.weights.chat"));
});

test("budgetMs 上限 110000", () => {
  const cfg = clone();
  cfg.budgetMs = 200000;
  assert.equal(validateConfig(cfg)[0].path, "budgetMs");
});
