"use strict";
/** Anthropic Messages 协议：请求/响应在 messages.js 里转换，这里只管 HTTP 与鉴权 */

const { GatewayError } = require("../errors");
const { fetchJson } = require("../http");
const { toAnthropic, fromAnthropic } = require("../messages");

function authHeaders(provider) {
  if (!provider.apiKey) throw new GatewayError(5003, `缺少环境变量 ${provider.apiKeyEnv || "API_KEY"}`);
  return {
    "Content-Type": "application/json",
    "x-api-key": provider.apiKey,
    "anthropic-version": (provider.headers && provider.headers["anthropic-version"]) || "2023-06-01",
    ...(provider.headers || {}),
  };
}

function createAnthropicCompatible({ provider }) {
  const base = String(provider.baseUrl || "").replace(/\/+$/, "");
  const timeoutOf = (ctx) => ctx.timeoutMs || provider.timeoutMs || ctx.config.timeoutMs;

  async function chat(body, ctx) {
    const json = await fetchJson({
      url: `${base}${provider.messagesPath || "/messages"}`,
      headers: authHeaders(provider),
      body: { ...toAnthropic(body), stream: false },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
    return fromAnthropic(json);
  }

  async function models(ctx) {
    const json = await fetchJson({
      url: `${base}${provider.modelsPath || "/models"}`,
      method: "GET",
      headers: authHeaders(provider),
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
    const list = Array.isArray(json.data) ? json.data : [];
    return list.map((item) => ({ id: typeof item === "string" ? item : item.id, raw: item })).filter((item) => item.id);
  }

  return { id: provider.id, chat, models };
}

module.exports = { createAnthropicCompatible, authHeaders };
