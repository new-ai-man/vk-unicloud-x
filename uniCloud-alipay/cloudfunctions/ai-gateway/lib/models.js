"use strict";
/** 模型目录：按 provider 拉取，聚合 provider 前缀，进程内缓存 5 分钟 */

const { GatewayError, normalizeError } = require("./errors");
const { capabilitiesOf } = require("./route");
const { getProvider } = require("./providers");

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

function clearModelCache() {
  cache.clear();
}

async function modelsFor(ctx, id, force = false) {
  const provider = ctx.config.providers[id];
  if (!provider) throw new GatewayError(4002, `未知 provider：${id}`);

  const hit = cache.get(id);
  if (!force && hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;

  const adapter = getProvider(provider, ctx);
  const list = await adapter.models(ctx);
  const value = {
    provider: id,
    label: provider.label,
    models: list.map((item) => ({
      id: `${id}/${item.id}`,
      provider: id,
      model: item.id,
      capabilities: capabilitiesOf(provider),
    })),
  };
  cache.set(id, { at: Date.now(), value });
  return value;
}

async function collectModels(ctx, options = {}) {
  const ids = Array.isArray(options.providers) && options.providers.length
    ? options.providers
    : Object.keys(ctx.config.providers);

  const results = await Promise.all(
    ids.map(async (id) => {
      const provider = ctx.config.providers[id];
      if (!provider) {
        return { provider: id, ok: false, configured: false, count: 0, error: { code: 4002, message: `未知 provider：${id}` } };
      }
      const configured = Boolean(provider.apiKey);
      if (!configured) {
        return {
          provider: id,
          label: provider.label,
          configured: false,
          ok: false,
          count: 0,
          error: { code: 5003, message: `未配置 ${provider.apiKeyEnv}` },
        };
      }

      const started = Date.now();
      try {
        const value = await modelsFor(ctx, id, Boolean(options.force));
        return { provider: id, label: provider.label, configured: true, ok: true, count: value.models.length, ms: Date.now() - started, value };
      } catch (error) {
        const err = normalizeError(error);
        return {
          provider: id,
          label: provider.label,
          configured: true,
          ok: false,
          count: 0,
          ms: Date.now() - started,
          error: { code: err.code, message: err.message },
        };
      }
    }),
  );

  const models = [];
  const providers = [];
  const errors = [];
  for (const item of results) {
    if (item.value) models.push(...item.value.models);
    delete item.value;
    providers.push(item);
    if (!item.ok) errors.push({ provider: item.provider, ...item.error });
  }
  return { models, providers, errors };
}

module.exports = { modelsFor, collectModels, clearModelCache, CACHE_TTL_MS };
