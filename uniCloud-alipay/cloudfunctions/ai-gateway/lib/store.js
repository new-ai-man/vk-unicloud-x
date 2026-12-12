"use strict";
/** 配置存储：单文档 ai_gateway_config/default，进程内 60 秒缓存，读失败回退旧值或代码默认值 */

const DEFAULT_CONFIG = require("./route.config");
const { validateConfig } = require("./route-schema");
const { GatewayError } = require("./errors");

const COLLECTION = "ai_gateway_config";
const DOC_ID = "default";
const CONFIG_TTL_MS = 60 * 1000;
const MAX_TTL_MS = 600000;

let cache = { at: 0, value: null };

function resetConfigCache() {
  cache = { at: 0, value: null };
}

function ttlOf(ctx) {
  const fromCtx = ctx && ctx.env ? ctx.env.AI_GATEWAY_CONFIG_TTL_MS : undefined;
  const fromProcess = typeof process !== "undefined" && process.env ? process.env.AI_GATEWAY_CONFIG_TTL_MS : undefined;
  const raw = fromCtx !== undefined && String(fromCtx).trim() !== "" ? fromCtx : fromProcess;
  const n = Number(raw);
  if (raw === undefined || raw === null || String(raw).trim() === "" || !Number.isFinite(n) || n < 0) return CONFIG_TTL_MS;
  return Math.min(n, MAX_TTL_MS);
}

function dbOf(ctx) {
  const uniCloud = ctx && ctx.uniCloud;
  return uniCloud && typeof uniCloud.database === "function" ? uniCloud.database() : null;
}

function nowOf(ctx) {
  return (ctx && ctx.now ? ctx.now : Date.now)();
}

function normalizeDoc(doc) {
  const out = {};
  for (const [key, value] of Object.entries(doc || {})) {
    if (key === "_id" || key === "source") continue;
    out[key] = value;
  }
  return out;
}

function fallback(source) {
  return { ...DEFAULT_CONFIG, version: Number(DEFAULT_CONFIG.version) || 0, source };
}

async function loadConfig(ctx, options = {}) {
  const now = nowOf(ctx);
  if (!options.force && cache.value && now - cache.at < ttlOf(ctx)) {
    return { ...cache.value, source: "cache" };
  }
  const db = dbOf(ctx);
  if (!db) return fallback("default");
  try {
    const res = await db.collection(COLLECTION).doc(DOC_ID).get();
    const doc = (res.data || [])[0];
    if (!doc) return fallback("default");
    const config = normalizeDoc(doc);
    cache = { at: now, value: config };
    return { ...config, source: "db" };
  } catch (error) {
    if (cache.value) return { ...cache.value, source: "cache-stale" };
    return fallback("default");
  }
}

async function saveConfig(ctx, config) {
  const next = normalizeDoc(config);
  const errors = validateConfig(next);
  if (errors.length) {
    throw new GatewayError(4009, `配置校验失败：${errors[0].path} ${errors[0].message}`, { detail: errors });
  }
  const db = dbOf(ctx);
  if (!db) throw new GatewayError(5003, "当前环境没有数据库，无法写入配置");
  const current = await loadConfig(ctx, { force: true });
  const doc = {
    ...next,
    version: Number(current.version || 0) + 1,
    updatedAt: nowOf(ctx),
  };
  await db.collection(COLLECTION).doc(DOC_ID).set(doc);
  cache = { at: nowOf(ctx), value: doc };
  return doc;
}

module.exports = { loadConfig, saveConfig, resetConfigCache, CONFIG_TTL_MS, MAX_TTL_MS, COLLECTION, DOC_ID };
