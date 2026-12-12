"use strict";
/** opencode Go：chat/completions 与 Anthropic messages 混排，按模型族选择 */

const { GatewayError } = require("../errors");
const { fetchJson } = require("../http");
const { chatProtocol } = require("../catalog");
const { toAnthropic, fromAnthropic } = require("../messages");

function headers(provider, protocol) {
  if (!provider.apiKey) throw new GatewayError(5003, `缺少环境变量 ${provider.apiKeyEnv || "OPENCODE_API_KEY"}`);
  const base = { "Content-Type": "application/json", "x-opencode-session": provider.session || "" };
  if (!base["x-opencode-session"]) delete base["x-opencode-session"];
  if (protocol === "messages") {
    return { ...base, "x-api-key": provider.apiKey, "anthropic-version": "2023-06-01" };
  }
  return { ...base, Authorization: `Bearer ${provider.apiKey}` };
}

function createOpencode(provider, config) {
  const base = String(provider.baseUrl || "").replace(/\/+$/, "");
  const timeoutOf = (ctx) => ctx.timeoutMs || provider.timeoutMs || ctx.config.timeoutMs;

  async function chat(body, ctx) {
    const protocol = chatProtocol(provider, body.model);
    if (protocol === "messages") {
      const json = await fetchJson({
        url: `${base}${provider.messagesPath || "/messages"}`,
        headers: headers(provider, "messages"),
        body: { ...toAnthropic(body), stream: false },
        timeoutMs: timeoutOf(ctx),
        fetchImpl: ctx.fetchImpl,
      });
      return fromAnthropic(json);
    }
    return fetchJson({
      url: `${base}${provider.chatPath || "/chat/completions"}`,
      headers: headers(provider, "chat"),
      body: { ...body, stream: false },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  async function models(ctx) {
    const json = await fetchJson({
      url: `${base}${provider.modelsPath || "/models"}`,
      method: "GET",
      headers: headers(provider, "chat"),
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
    const list = Array.isArray(json.data) ? json.data : Array.isArray(json.models) ? json.models : [];
    return list
      .map((item) => ({ id: typeof item === "string" ? item : item.id, raw: item }))
      .filter((item) => item.id);
  }

  return { id: provider.id, chat, models };
}

module.exports = { createOpencode };
