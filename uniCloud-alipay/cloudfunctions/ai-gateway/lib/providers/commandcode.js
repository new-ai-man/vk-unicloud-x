"use strict";
/** Command Code：官方 Provider API 优先，403 upgrade_required 时降级 /alpha/generate（CLI 私有 NDJSON） */

const crypto = require("node:crypto");
const { GatewayError } = require("../errors");
const { fetchJson, fetchStream } = require("../http");
const { alphaEvents, collect } = require("../streams");
const { toWireTools, toWireMessages } = require("../messages");

const NEUTRAL_SYSTEM = "You are a helpful assistant.";

function originOf(baseUrl) {
  return String(baseUrl || "")
    .replace(/\/+$/, "")
    .replace(/\/provider\/v1$/, "")
    .replace(/\/alpha\/generate$/, "");
}

function bearer(provider) {
  if (!provider.apiKey) throw new GatewayError(5003, `缺少环境变量 ${provider.apiKeyEnv || "COMMANDCODE_API_KEY"}`);
  return { "Content-Type": "application/json", Authorization: `Bearer ${provider.apiKey}` };
}

function alphaThreadId() {
  if (typeof crypto.randomUUID === "function") return `gw-${crypto.randomUUID()}`;
  return `gw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function alphaBody(body, provider, model, now) {
  const { system, messages } = toWireMessages(body.messages);
  const params = {
    model,
    messages,
    tools: toWireTools(body.tools),
    system: system || NEUTRAL_SYSTEM,
    max_tokens: Number(body.max_tokens || body.max_completion_tokens || 4096),
    stream: true,
  };
  if (body.temperature !== undefined) params.temperature = body.temperature;
  if (body.reasoning_effort) params.reasoning_effort = body.reasoning_effort;

  return {
    config: {
      workingDir: "",
      date: new Date(now).toISOString().slice(0, 10),
      environment: "production",
      structure: [],
      isGitRepo: false,
      currentBranch: "",
      mainBranch: "",
      gitStatus: "",
      recentCommits: [],
    },
    memory: null,
    taste: null,
    skills: null,
    permissionMode: "standard",
    threadId: alphaThreadId(),
    params,
  };
}

function alphaHeaders(provider, threadId) {
  return {
    ...bearer(provider),
    Accept: "text/event-stream",
    "User-Agent": "cli",
    "x-cli-environment": "production",
    "x-command-code-version": provider.cliVersion || "1.0.0",
    "x-project-slug": "ai-gateway",
    "x-taste-learning": "true",
    "x-co-flag": "false",
    "x-session-id": threadId,
    ...(provider.zdr ? { "x-cmd-zdr": "1" } : {}),
  };
}

function createCommandCode(provider, config) {
  const origin = originOf(provider.baseUrl);
  const route = provider.route || "auto";
  const timeoutOf = (ctx) => ctx.timeoutMs || provider.timeoutMs || ctx.config.timeoutMs;

  async function providerChat(body, ctx) {
    return fetchJson({
      url: `${origin}/provider/v1/chat/completions`,
      headers: bearer(provider),
      body: { ...body, stream: false },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  async function* alphaStream(body, ctx) {
    const now = ctx.now ? ctx.now() : Date.now();
    const envelope = alphaBody(body, provider, body.model, now);
    const res = await fetchStream({
      url: `${origin}/alpha/generate`,
      headers: alphaHeaders(provider, envelope.threadId),
      body: envelope,
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
    yield* alphaEvents(res.body);
  }

  async function alphaChat(body, ctx) {
    const result = await collect(alphaStream(body, ctx));
    return {
      id: `chatcmpl-${Date.now().toString(36)}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: body.model,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: result.content,
            ...(result.reasoning ? { reasoning_content: result.reasoning } : {}),
          },
          finish_reason: result.finishReason,
        },
      ],
      usage: result.usage || undefined,
    };
  }

  async function chat(body, ctx) {
    if (route === "alpha") return alphaChat(body, ctx);
    if (route === "provider") return providerChat(body, ctx);
    try {
      return await providerChat(body, ctx);
    } catch (error) {
      if (error && error.code === 4022) return alphaChat(body, ctx);
      throw error;
    }
  }

  async function models(ctx) {
    const json = await fetchJson({
      url: `${origin}/provider/v1/models`,
      method: "GET",
      headers: { "Content-Type": "application/json" },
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

module.exports = { createCommandCode, alphaBody, originOf };
