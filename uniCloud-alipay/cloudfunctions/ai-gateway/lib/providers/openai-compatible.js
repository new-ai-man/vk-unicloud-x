"use strict";
/** OpenAI 兼容 provider 工厂：chat / models */

const { GatewayError } = require("../errors");
const { fetchJson } = require("../http");

function authHeaders(provider, extra) {
  if (!provider.apiKey) throw new GatewayError(5003, `缺少环境变量 ${provider.apiKeyEnv || "API_KEY"}`);
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey}`,
    ...(provider.headers || {}),
    ...(extra || {}),
  };
}

function createOpenAICompatible({ provider }) {
  const base = String(provider.baseUrl || "").replace(/\/+$/, "");
  const chatPath = provider.chatPath || "/chat/completions";
  const modelsPath = provider.modelsPath || "/models";
  const timeoutOf = (ctx) => ctx.timeoutMs || provider.timeoutMs || ctx.config.timeoutMs;

  async function chat(body, ctx) {
    return fetchJson({
      url: `${base}${chatPath}`,
      headers: authHeaders(provider),
      body: { ...body, stream: false },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  async function models(ctx) {
    const json = await fetchJson({
      url: `${base}${modelsPath}`,
      method: "GET",
      headers: authHeaders(provider),
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
    return Array.isArray(json.data) ? json.data.map((item) => ({ id: item.id, raw: item })) : [];
  }

  return { id: provider.id, chat, models };
}

module.exports = { createOpenAICompatible, authHeaders };
