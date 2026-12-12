"use strict";
/**
 * ai-gateway：一个入口对接任意 OpenAI / Anthropic 兼容供应商，支持别名与路由组
 *
 * 入参（callFunction）：
 *   { action: "chat", model: "<别名|group/xxx|provider/model>", messages: [...] }
 *   { action: "models" | "health" | "embeddings" | "rerank" | "image", ... }
 *   { action: "config.get" | "provider.save" | "model.save" | "group.save" | ... }
 * URL 化：
 *   POST /chat/completions | GET /models | POST /embeddings | POST /rerank | POST /images/generations
 *   路径以配置的 URL 化 path 为根，建议 path=/ai-gateway、base_url=https://域名/ai-gateway/v1
 * 不做流式：stream:true 被忽略，返回完整 JSON。
 */

const { createConfig } = require("./lib/config");
const { loadConfig } = require("./lib/store");
const { createBudget } = require("./lib/budget");
const { GatewayError, httpStatus, normalizeError, openAIError } = require("./lib/errors");
const { assertAuthorized } = require("./lib/auth");
const { resolveRoute, listRoutes, assertCapability } = require("./lib/route");
const { handleAdmin, ACTIONS: ADMIN_ACTIONS } = require("./lib/admin");
const { getProvider } = require("./lib/providers");
const { executeRoute, normalizeChatResult } = require("./lib/chat");
const { collectModels } = require("./lib/models");
const { health } = require("./lib/health");
const { TOOL_ACTIONS, runTool } = require("./lib/tools");

const VERSION = "2.0.0";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type,authorization,x-api-key",
  "access-control-allow-methods": "POST,GET,OPTIONS",
};

const ADMIN_ACTION_LIST = Array.from(ADMIN_ACTIONS);

const SERVICE = {
  name: "ai-gateway",
  version: VERSION,
  auth: "HTTP 用 x-api-key 或 Authorization: Bearer；callFunction 用 apiKey 字段",
  actions: ["chat", "models", "health", "embeddings", "rerank", "image", ...TOOL_ACTIONS, ...ADMIN_ACTION_LIST],
  openai: {
    base_url: "https://<URL化域名>/ai-gateway/v1",
    endpoints: [
      "POST /chat/completions",
      "GET /models",
      "POST /embeddings",
      "POST /rerank",
      "POST /images/generations",
      "POST /tools/search",
      "POST /tools/fetch",
      "POST /tools/ocr",
      "POST /tools/tts",
      "POST /tools/asr",
    ],
    note: "不支持流式：stream:true 会被忽略并返回完整 JSON；/tools/* 与 DeepSeek 原生 schema 一致",
  },
};

const ROUTES = [
  { method: "POST", suffix: "/chat/completions", action: "chat" },
  { method: "GET", suffix: "/models", action: "models" },
  { method: "POST", suffix: "/embeddings", action: "embeddings" },
  { method: "POST", suffix: "/rerank", action: "rerank" },
  { method: "POST", suffix: "/images/generations", action: "image" },
  { method: "POST", suffix: "/tools/search", action: "tool.search" },
  { method: "POST", suffix: "/tools/fetch", action: "tool.fetch" },
  { method: "POST", suffix: "/tools/ocr", action: "tool.ocr" },
  { method: "POST", suffix: "/tools/tts", action: "tool.tts" },
  { method: "POST", suffix: "/tools/asr", action: "tool.asr" },
];

function unboxEvent(event) {
  const raw = event || {};
  const http = Boolean(raw.httpMethod || raw.requestContext || raw.path);
  if (!http) return { event: raw, http: false, headers: {}, method: "", path: "" };

  let body = raw.body;
  if (typeof body === "string" && raw.isBase64Encoded) body = Buffer.from(body, "base64").toString("utf8");
  let parsed = {};
  if (typeof body === "string") {
    if (body.trim()) {
      try {
        parsed = JSON.parse(body);
      } catch {
        throw new GatewayError(4001, "body 不是合法 JSON");
      }
    }
  } else if (body && typeof body === "object") {
    parsed = body;
  }

  return {
    event: Object.assign({}, raw.queryStringParameters || {}, parsed),
    http: true,
    headers: raw.headers || {},
    method: String(raw.httpMethod || "").toUpperCase(),
    path: String(raw.path || ""),
  };
}

function routeForPath(path) {
  const normalized = String(path || "").replace(/\/+$/, "").toLowerCase();
  if (!normalized) return null;
  return ROUTES.find((route) => normalized.endsWith(route.suffix)) || null;
}

function isRoot(path) {
  return path === "" || path === "/";
}

function envelopeOk(data) {
  return { code: 0, message: "ok", data };
}

function envelopeFail(error) {
  const err = normalizeError(error);
  return {
    code: err.code,
    message: err.message,
    ...(err.detail ? { detail: err.detail } : {}),
    ...(err.upstreamStatus ? { upstreamStatus: err.upstreamStatus } : {}),
    ...(err.attempts ? { attempts: err.attempts } : {}),
  };
}

function httpJson(status, body, extraHeaders) {
  return {
    // 阿里云 URL 化：必须带集成响应标记，否则整个对象会被 JSON 化塞进 body
    mpserverlessComposedResponse: true,
    isBase64Encoded: false,
    statusCode: status,
    headers: { "content-type": "application/json; charset=utf-8", ...CORS, ...(extraHeaders || {}) },
    body: JSON.stringify(body),
  };
}

function httpEmpty(status, extraHeaders) {
  return {
    mpserverlessComposedResponse: true,
    isBase64Encoded: false,
    statusCode: status,
    headers: { ...CORS, ...(extraHeaders || {}) },
    body: "",
  };
}

/** 音频等二进制：URL 化必须 isBase64Encoded，callFunction 则转成 base64 字段 */
function httpBinary(binary, extraHeaders) {
  const headers = {
    "content-type": binary.mime || "application/octet-stream",
    "content-disposition": `inline; filename="${binary.filename || "audio.bin"}"`,
    ...CORS,
    ...(extraHeaders || {}),
  };
  return {
    mpserverlessComposedResponse: true,
    isBase64Encoded: true,
    statusCode: 200,
    headers,
    body: binary.buffer.toString("base64"),
  };
}

function binaryPayload(binary) {
  return {
    provider: binary.provider,
    tool: binary.tool,
    mime: binary.mime,
    format: binary.format,
    chars: binary.chars,
    bytes: binary.buffer.length,
    audio_base64: binary.buffer.toString("base64"),
  };
}

function openAIModels(payload) {
  const names = [...(payload.models || []), ...(payload.groups || [])];
  return {
    object: "list",
    data: names.map((item) => {
      const id = typeof item === "string" ? item : item.id;
      return { id, object: "model", created: 0, owned_by: "ai-gateway" };
    }),
  };
}

function requireField(event, name) {
  const value = event[name];
  if (value === undefined || value === null || value === "") {
    throw new GatewayError(4001, `缺少 ${name}`);
  }
}

async function chatAction(event, ctx) {
  if (event.stream) {
    // v2 明确不做流式：忽略并标注，客户端仍拿到完整 JSON
    ctx.extraHeaders["x-ai-gateway-stream"] = "unsupported";
  }
  const { target, json, attempts } = await executeRoute(event, ctx);
  if (ctx.openai) return json;
  return normalizeChatResult(json, target, { attempts });
}

async function assetAction(event, ctx, kind) {
  if (kind === "embeddings") requireField(event, "input");
  if (kind === "rerank") {
    requireField(event, "query");
    if (!Array.isArray(event.documents) || !event.documents.length) throw new GatewayError(4001, "documents 必须是非空数组");
  }
  if (kind === "image") requireField(event, "prompt");

  const route = resolveRoute(event.model, ctx.config);
  if (route.kind === "group") throw new GatewayError(4006, `路由组不支持 ${kind}`);
  const member = route.members[0];
  const provider = ctx.config.providers[member.provider];
  assertCapability(provider, kind, provider.label);
  const adapter = getProvider(provider, ctx);
  if (typeof adapter[kind] !== "function") {
    throw new GatewayError(4006, `${provider.label} 未实现 ${kind}`);
  }
  const result = await adapter[kind]({ ...event, model: member.model }, ctx);
  return ctx.openai ? result : { provider: member.provider, model: member.model, result };
}

async function toolAction(action, event, ctx) {
  const name = action.slice("tool.".length);
  const out = await runTool(name, event, ctx);
  if (out.binary) {
    return {
      __binary: true,
      provider: out.provider.id,
      tool: out.tool,
      ...out.binary,
    };
  }
  // URL 化与 DeepSeek 原生 schema 对齐；callFunction 把原生字段拍平到 data 下，
  // 只额外标注 provider / tool，避免 data.result.results 这种多余嵌套
  return ctx.openai ? out.native : { ...out.native, provider: out.provider.id, tool: out.tool };
}

async function runAction(event, ctx) {
  const action = event.action || "chat";
  if (ADMIN_ACTIONS.has(action)) return handleAdmin(action, event, ctx);
  if (TOOL_ACTIONS.includes(action)) return toolAction(action, event, ctx);
  switch (action) {
    case "chat":
      return chatAction(event, ctx);
    case "models": {
      // 默认返回我们的别名与路由组；要看上游原始清单传 source:"upstream"
      if (event.source === "upstream") {
        const res = await collectModels(ctx, {
          providers: event.provider ? [String(event.provider)] : undefined,
          force: Boolean(event.refresh),
        });
        return ctx.openai ? openAIModels({ models: res.models.map((item) => item.id) }) : res;
      }
      const payload = listRoutes(ctx.config);
      return ctx.openai ? openAIModels(payload) : payload;
    }
    case "health":
      return health(ctx);
    case "embeddings":
    case "rerank":
    case "image":
      return assetAction(event, ctx, action);
    default:
      throw new GatewayError(4001, `未知 action：${action}`);
  }
}

function detectUniCloud(deps) {
  if (deps && deps.uniCloud) return deps.uniCloud;
  try {
    return typeof uniCloud !== "undefined" ? uniCloud : null;
  } catch {
    return null;
  }
}

async function dispatch(rawEvent, deps = {}) {
  let box;
  try {
    box = unboxEvent(rawEvent);
  } catch (error) {
    return httpJson(400, envelopeFail(error));
  }

  if (box.http && box.method === "OPTIONS") return httpEmpty(204, { "access-control-max-age": "86400" });
  if (box.http && box.method === "GET" && isRoot(box.path)) return httpJson(200, SERVICE);

  const route = box.http ? routeForPath(box.path) : null;
  if (box.http && !route && !isRoot(box.path)) {
    return httpJson(404, { error: { message: `未知路径：${box.path}`, type: "invalid_request_error", code: 4044 } });
  }
  if (box.http && route && box.method !== route.method) {
    return httpJson(405, { error: { message: `该路径只支持 ${route.method}`, type: "invalid_request_error", code: 4005 } });
  }

  const event = route ? { ...box.event, action: route.action } : box.event;
  const uniCloudRef = detectUniCloud(deps);
  const now = deps.now || Date.now;

  let config = deps.config;
  if (!config) {
    try {
      const loaded = deps.routeConfig
        ? { ...deps.routeConfig, source: "injected" }
        : await loadConfig({ uniCloud: uniCloudRef, now, env: deps.env || process.env });
      config = createConfig(deps.env || process.env, { ...deps, routeConfig: loaded });
    } catch (error) {
      const err = normalizeError(error);
      return box.http ? httpJson(httpStatus(err.code), openAIError(err)) : envelopeFail(err);
    }
  }

  const ctx = {
    config,
    budget: deps.budget || createBudget({ budgetMs: config.budgetMs, now }),
    fetchImpl: deps.fetchImpl || globalThis.fetch,
    now,
    uniCloud: uniCloudRef,
    http: box.http,
    openai: Boolean(route),
    extraHeaders: {},
  };

  try {
    assertAuthorized({ http: box.http, headers: box.headers, apiKey: event.apiKey }, config);
  } catch (error) {
    return box.http ? httpJson(401, openAIError(error)) : envelopeFail(error);
  }

  try {
    const data = await runAction(event, ctx);
    if (data && data.__binary) {
      const payload = binaryPayload(data);
      if (!box.http) return envelopeOk(payload);
      // /tools/tts?as=json 用于需要结构化返回的客户端；默认直接返回音频字节
      return event.as === "json" ? httpJson(200, payload, ctx.extraHeaders) : httpBinary(data, ctx.extraHeaders);
    }
    if (!box.http) return envelopeOk(data);
    return httpJson(200, ctx.openai ? data : envelopeOk(data), ctx.extraHeaders);
  } catch (error) {
    const err = normalizeError(error);
    if (!box.http) return envelopeFail(err);
    return httpJson(httpStatus(err.code), ctx.openai ? openAIError(err) : envelopeFail(err), ctx.extraHeaders);
  }
}

exports.main = async (event) => dispatch(event);
exports.dispatch = dispatch;
exports.SERVICE = SERVICE;
