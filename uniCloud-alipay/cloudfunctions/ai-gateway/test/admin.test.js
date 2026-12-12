"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { handleAdmin } = require("../lib/admin");
const { resetConfigCache, loadConfig } = require("../lib/store");
const { fakeDb } = require("./helpers");
const BASE = require("./registry");

function ctxOf(db) {
  return { uniCloud: { database: () => db }, now: () => 1000 };
}

test("config.get 返回当前配置并标记来源", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  const out = await handleAdmin("config.get", {}, ctxOf(db));
  assert.equal(out.source, "db");
  assert.equal(out.config.default, "chat");
});

test("config.validate 只校验不写库", async () => {
  resetConfigCache();
  const { db, state } = fakeDb({ doc: BASE });
  const before = JSON.stringify(state.doc);
  const out = await handleAdmin("config.validate", { config: { ...BASE, budgetMs: 999999 } }, ctxOf(db));
  assert.equal(out.ok, false);
  assert.equal(JSON.stringify(state.doc), before);
});

test("provider.save 新增线路并让版本 +1", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  const out = await handleAdmin(
    "provider.save",
    { provider: { id: "relay", label: "Relay", protocol: "openai", baseUrl: "https://relay.example.com/v1", apiKeyEnv: "RELAY_KEY" } },
    ctxOf(db)
  );
  assert.equal(out.config.providers.relay.label, "Relay");
  assert.equal(out.version, BASE.version + 1);
});

test("provider.remove 被模型引用时拒绝", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  await assert.rejects(
    handleAdmin("provider.remove", { id: "deepseek" }, ctxOf(db)),
    (e) => e.code === 4009 && /chat/.test(e.message)
  );
});

test("model.save 非法别名被拒绝，且不落库", async () => {
  resetConfigCache();
  const { db, state } = fakeDb({ doc: BASE });
  const before = JSON.stringify(state.doc);
  await assert.rejects(
    handleAdmin("model.save", { model: { id: "Bad Name", provider: "deepseek", model: "x" } }, ctxOf(db)),
    (e) => e.code === 4009
  );
  assert.equal(JSON.stringify(state.doc), before);
});

test("group.save 带未知成员被拒绝", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  await assert.rejects(
    handleAdmin("group.save", { group: { id: "x", members: ["nope"] } }, ctxOf(db)),
    (e) => e.code === 4009
  );
});

test("config.import 整份替换", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  const next = { ...BASE, default: "oc-chat" };
  const out = await handleAdmin("config.import", { config: next }, ctxOf(db));
  assert.equal(out.config.default, "oc-chat");
  const loaded = await loadConfig(ctxOf(db));
  assert.equal(loaded.default, "oc-chat");
});
