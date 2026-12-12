"use strict";
/** 健康检查：并发拉模型列表，单家 8 秒上限 */

const { collectModels } = require("./models");

const HEALTH_TIMEOUT_MS = 8000;

async function health(ctx) {
  const fast = { ...ctx, timeoutMs: Math.min(ctx.config.timeoutMs, HEALTH_TIMEOUT_MS) };
  const res = await collectModels(fast, { force: true });
  const configured = res.providers.filter((item) => item.configured);
  const ok = configured.filter((item) => item.ok).length;
  const status = configured.length === 0 ? "down" : ok === configured.length ? "ok" : ok > 0 ? "degraded" : "down";

  return {
    status,
    checkedAt: new Date(ctx.now()).toISOString(),
    providers: res.providers.map((item) => ({
      provider: item.provider,
      label: item.label,
      configured: item.configured,
      ok: item.ok,
      count: item.count,
      ms: item.ms,
      error: item.error,
    })),
  };
}

module.exports = { health, HEALTH_TIMEOUT_MS };
