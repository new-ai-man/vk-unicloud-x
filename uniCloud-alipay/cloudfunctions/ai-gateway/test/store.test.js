"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { loadConfig, saveConfig, resetConfigCache, CONFIG_TTL_MS } = require("../lib/store");
const { fakeDb } = require("./helpers");
const BASE = require("./registry");

function ctxWith(db, start = 1000, env) {
  let now = start;
  return {
    uniCloud: db ? { database: () => db } : null,
    env,
    now: () => now,
    advance(ms) {
      now += ms;
    },
  };
}

test("没有数据库时回退默认配置", async () => {
  resetConfigCache();
  const loaded = await loadConfig(ctxWith(null));
  assert.equal(loaded.source, "default");
  assert.equal(loaded.default, "chat");
  assert.equal(loaded.providers.deepseek.protocol, "openai");
});

test("读到文档时以数据库为准", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  const loaded = await loadConfig(ctxWith(db));
  assert.equal(loaded.source, "db");
  assert.equal(loaded.models.qwen, undefined);
  assert.equal(loaded.models.chat.provider, "deepseek");
});

test("TTL 内不再读库，过期后再读", async () => {
  resetConfigCache();
  const { db, state } = fakeDb({ doc: BASE });
  let reads = 0;
  const original = db.collection;
  db.collection = (name) => {
    const c = original(name);
    return {
      doc(id) {
        const d = c.doc(id);
        return {
          get: async () => {
            reads += 1;
            return d.get();
          },
          set: d.set,
        };
      },
    };
  };
  const ctx = ctxWith(db);
  await loadConfig(ctx);
  await loadConfig(ctx);
  assert.equal(reads, 1);
  ctx.advance(CONFIG_TTL_MS + 1);
  await loadConfig(ctx);
  assert.equal(reads, 2);
  assert.ok(state.doc);
});

test("AI_GATEWAY_CONFIG_TTL_MS=0 时每次都读库（调试用）", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  let reads = 0;
  const original = db.collection;
  db.collection = (name) => {
    const c = original(name);
    return {
      doc(id) {
        const d = c.doc(id);
        return {
          get: async () => {
            reads += 1;
            return d.get();
          },
          set: d.set,
        };
      },
    };
  };
  const ctx = ctxWith(db, 1000, { AI_GATEWAY_CONFIG_TTL_MS: "0" });
  await loadConfig(ctx);
  await loadConfig(ctx);
  assert.equal(reads, 2);
});

test("读库失败但有旧缓存时用旧值", async () => {
  resetConfigCache();
  const { db, state } = fakeDb({ doc: BASE });
  await loadConfig(ctxWith(db));
  state.error = "db down";
  const loaded = await loadConfig(ctxWith(db), { force: true });
  assert.equal(loaded.source, "cache-stale");
  assert.equal(loaded.default, "chat");
});

test("saveConfig 先校验，非法配置抛 4009", async () => {
  resetConfigCache();
  const { db } = fakeDb({ doc: BASE });
  const ctx = ctxWith(db);
  const bad = { ...BASE, providers: {} };
  await assert.rejects(saveConfig(ctx, bad), (e) => e.code === 4009);
});

test("saveConfig 写入成功并让版本 +1、缓存同步", async () => {
  resetConfigCache();
  const { db, state } = fakeDb({ doc: BASE });
  const ctx = ctxWith(db);
  await loadConfig(ctx);
  const next = { ...BASE, groups: { ...BASE.groups, extra: { members: ["chat"] } } };
  const saved = await saveConfig(ctx, next);
  assert.equal(saved.version, BASE.version + 1);
  assert.equal(state.doc.version, BASE.version + 1);
  const loaded = await loadConfig(ctx);
  assert.ok(loaded.groups.extra);
  assert.equal(loaded.source, "cache");
});

test("saveConfig 在无数据库环境抛 5003", async () => {
  resetConfigCache();
  await assert.rejects(saveConfig(ctxWith(null), BASE), (e) => e.code === 5003);
});
