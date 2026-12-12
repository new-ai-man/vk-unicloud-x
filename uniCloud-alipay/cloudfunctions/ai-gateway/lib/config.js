"use strict";
/** 配置解析：路由配置（数据库/代码默认） + 进程环境变量 → 运行时配置（支付宝云，单次调用上限 180 秒） */

const fs = require("node:fs");
const path = require("node:path");
const { GatewayError } = require("./errors");
const DEFAULT_ROUTE = require("./route.config");

const ENV_FILES = [path.resolve(__dirname, "../../../.env")];
const DEFAULT_TIMEOUT_MS = 45000;
const MAX_TIMEOUT_MS = 110000;
const MAX_BUDGET_MS = 110000;

function readEnvFiles(files) {
  const out = {};
  for (const file of files) {
    let text = "";
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m || out[m[1]] !== undefined) continue;
      out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return out;
}

function normalizeBaseUrl(value, envName, fallbackUrl) {
  const url = String(value || fallbackUrl || "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(url)) throw new GatewayError(5003, `${envName} 必须是 http/https 地址`);
  return url;
}

function clampNumber(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.max(n, min), max);
}

function splitList(value) {
  return String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function createConfig(env = process.env, options = {}) {
  const fileEnv = options.fileEnv || readEnvFiles(options.envFiles || ENV_FILES);
  const pick = (name) => {
    if (!name) return "";
    const fromEnv = env ? env[name] : undefined;
    if (fromEnv !== undefined && fromEnv !== null && String(fromEnv).trim() !== "") return String(fromEnv).trim();
    const fromFile = fileEnv[name];
    if (fromFile !== undefined && fromFile !== null && String(fromFile).trim() !== "") return String(fromFile).trim();
    return "";
  };

  const routeConfig = options.routeConfig || DEFAULT_ROUTE;
  const providers = {};
  for (const [id, p] of Object.entries(routeConfig.providers || {})) {
    const baseUrl = normalizeBaseUrl(pick(p.baseUrlEnv) || p.baseUrl, `${id}.baseUrl`, p.baseUrl);
    providers[id] = {
      id,
      label: p.label || id,
      protocol: p.protocol || "openai",
      preset: p.preset || "",
      baseUrl,
      apiKeyEnv: p.apiKeyEnv || "",
      apiKey: pick(p.apiKeyEnv),
      headers: { ...(p.headers || {}) },
      chatPath: p.chatPath || "/chat/completions",
      messagesPath: p.messagesPath || "/messages",
      modelsPath: p.modelsPath || "/models",
      capabilities: p.capabilities,
      // tools 能力由 tools.js 判定；toolPaths 可覆盖 /tools/* 端点
      tools: p.tools,
      toolPaths: { ...(p.toolPaths || {}) },
      timeoutMs: clampNumber(p.timeoutMs, DEFAULT_TIMEOUT_MS, 1000, MAX_TIMEOUT_MS),
      messagesModels: splitList(pick("OPENCODE_MESSAGES_MODELS")),
      session: pick("OPENCODE_SESSION"),
      route: (pick("COMMAND_CODE_ROUTE") || p.route || "auto").toLowerCase(),
      cliVersion: pick("COMMAND_CODE_CLI_VERSION") || p.cliVersion || "1.0.0",
      zdr: pick("COMMAND_CODE_ZDR") === "1",
    };
  }

  return {
    gatewayKey: pick("AI_GATEWAY_KEY"),
    defaultModel: pick("AI_GATEWAY_DEFAULT_MODEL"),
    budgetMs: clampNumber(pick("AI_GATEWAY_BUDGET_MS") || routeConfig.budgetMs, 100000, 1000, MAX_BUDGET_MS),
    timeoutMs: clampNumber(pick("AI_GATEWAY_TIMEOUT_MS"), DEFAULT_TIMEOUT_MS, 1000, MAX_TIMEOUT_MS),
    routeConfig,
    providers,
    debug: pick("AI_GATEWAY_DEBUG") === "1",
  };
}

module.exports = { createConfig, readEnvFiles, ENV_FILES, DEFAULT_TIMEOUT_MS, MAX_TIMEOUT_MS, MAX_BUDGET_MS };
