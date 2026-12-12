"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveRoute, listRoutes, capabilitiesOf } = require("../lib/route");

const CONFIG = {
  default: "chat",
  providers: {
    deepseek: { label: "DeepSeek", protocol: "openai" },
    siliconflow: { label: "硅基流动", protocol: "openai", capabilities: ["chat", "models", "embeddings"] },
  },
  models: {
    chat: { provider: "deepseek", model: "deepseek-chat", params: { temperature: 0.7 }, locked: ["temperature"] },
    qwen: { provider: "siliconflow", model: "Qwen/Qwen3-235B-A22B" },
  },
  groups: {
    coding: { members: ["chat", "qwen"], routing: "order" },
    fast: { members: ["qwen"] },
    nested: { members: ["group/fast", "chat"], routing: "weight", weights: { chat: 3 } },
  },
};

test("别名解析成单个成员，带参数与锁定字段", () => {
  const route = resolveRoute("chat", CONFIG);
  assert.equal(route.kind, "model");
  assert.equal(route.id, "chat");
  assert.deepEqual(route.members.map((m) => m.id), ["chat"]);
  assert.deepEqual(route.members[0].params, { temperature: 0.7 });
  assert.deepEqual(route.members[0].locked, ["temperature"]);
});

test("不传 model 时用 default", () => {
  assert.equal(resolveRoute("", CONFIG).id, "chat");
  assert.equal(resolveRoute("", { ...CONFIG, default: "qwen" }).id, "qwen");
});

test("组展开成成员列表，嵌套组被拍平", () => {
  const route = resolveRoute("group/coding", CONFIG);
  assert.equal(route.kind, "group");
  assert.deepEqual(route.members.map((m) => m.id), ["chat", "qwen"]);
  assert.equal(route.routing, "order");

  const nested = resolveRoute("group/nested", CONFIG);
  assert.deepEqual(nested.members.map((m) => m.id), ["qwen", "chat"]);
  assert.equal(nested.routing, "weight");
});

test("直连 provider/model 不做上游清单校验", () => {
  const route = resolveRoute("deepseek/deepseek-reasoner", CONFIG);
  assert.equal(route.kind, "model");
  assert.deepEqual(route.members.map((m) => m.id), ["deepseek/deepseek-reasoner"]);
  assert.equal(route.members[0].model, "deepseek-reasoner");
});

test("未知名字报 4003 并列出别名与组", () => {
  assert.throws(
    () => resolveRoute("nope", CONFIG),
    (e) => {
      assert.equal(e.code, 4003);
      assert.match(e.message, /chat/);
      assert.match(e.message, /group\/coding/);
      return true;
    }
  );
});

test("provider 不存在报 4002", () => {
  const broken = { ...CONFIG, models: { bad: { provider: "nope", model: "x" } } };
  assert.throws(() => resolveRoute("bad", broken), (e) => e.code === 4002);
});

test("组循环引用报 4009", () => {
  const cyclic = {
    ...CONFIG,
    groups: { a: { members: ["group/b"] }, b: { members: ["group/a"] } },
  };
  assert.throws(() => resolveRoute("group/a", cyclic), (e) => e.code === 4009);
});

test("组内成员全部 disabled 时报 4003", () => {
  const disabled = {
    ...CONFIG,
    models: { ...CONFIG.models, qwen: { ...CONFIG.models.qwen, disabled: true }, chat: { ...CONFIG.models.chat, disabled: true } },
  };
  assert.throws(() => resolveRoute("group/coding", disabled), (e) => e.code === 4003);
});

test("listRoutes 同时给别名与带前缀的组名", () => {
  assert.deepEqual(listRoutes(CONFIG), {
    default: "chat",
    models: ["chat", "qwen"],
    groups: ["group/coding", "group/fast", "group/nested"],
  });
});

test("能力矩阵按 provider.capabilities 判断", () => {
  assert.deepEqual(capabilitiesOf(CONFIG.providers.siliconflow), ["chat", "models", "embeddings"]);
  assert.deepEqual(capabilitiesOf({ protocol: "openai" }), ["chat", "models"]);
});
