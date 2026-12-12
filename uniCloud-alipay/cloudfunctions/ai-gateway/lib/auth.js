"use strict";
/** 网关自鉴权：常数时间比较，未配置密钥时 HTTP 一律拒绝（fail closed） */

const crypto = require("node:crypto");
const { GatewayError } = require("./errors");

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function lowerHeaders(headers) {
  const out = {};
  for (const [name, value] of Object.entries(headers || {})) out[String(name).toLowerCase()] = value;
  return out;
}

function bearer(headers) {
  const raw = headers.authorization || "";
  const m = String(raw).match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : "";
}

function headerKey(headers) {
  const lower = lowerHeaders(headers);
  return lower["x-api-key"] || bearer(lower);
}

function assertAuthorized({ http, headers, apiKey }, config) {
  if (!config.gatewayKey) {
    if (http) throw new GatewayError(4004, "未配置 AI_GATEWAY_KEY，URL 化访问已拒绝");
    return;
  }
  const provided = headerKey(headers) || String(apiKey || "");
  if (!safeEqual(provided, config.gatewayKey)) {
    throw new GatewayError(4004, "网关密钥缺失或错误（HTTP 用 x-api-key / Bearer，callFunction 用 apiKey）");
  }
}

module.exports = { assertAuthorized, safeEqual };
