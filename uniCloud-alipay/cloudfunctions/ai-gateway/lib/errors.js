"use strict";
/** 统一错误：4xxx 调用方/上游业务错误，5xxx 网关或上游故障 */

class GatewayError extends Error {
  constructor(code, message, meta) {
    super(message);
    this.name = "GatewayError";
    this.code = Number(code) || 5000;
    if (meta && typeof meta === "object") Object.assign(this, meta);
  }
}

const HTTP_STATUS = {
  4001: 400,
  4002: 400,
  4003: 400,
  4004: 401,
  4005: 405,
  4006: 400,
  4007: 400,
  4008: 400,
  4020: 401,
  4021: 429,
  4022: 403,
  4023: 404,
  4024: 504,
  5002: 502,
  5003: 500,
};

function httpStatus(code) {
  return HTTP_STATUS[code] || (Number(code) >= 5000 ? 502 : 400);
}

function normalizeError(error) {
  if (error instanceof GatewayError) return error;
  return new GatewayError(5000, (error && error.message) || String(error));
}

function openAIError(error) {
  const err = normalizeError(error);
  return {
    error: {
      message: err.message,
      type: err.code === 4004 ? "authentication_error" : err.code >= 5000 ? "upstream_error" : "invalid_request_error",
      code: err.code,
    },
  };
}

function upstreamMessage(payload) {
  if (!payload) return "";
  if (typeof payload === "string") return payload.slice(0, 500);
  if (typeof payload.error === "string") return payload.error;
  if (payload.error && typeof payload.error.message === "string") return payload.error.message;
  if (typeof payload.message === "string") return payload.message;
  if (typeof payload.msg === "string") return payload.msg;
  return "";
}

function upstreamError(status, payload, meta) {
  const text = upstreamMessage(payload) || `上游返回 HTTP ${status}`;
  const detail = (payload && (payload.code || (payload.error && payload.error.code))) || "";
  const haystack = `${detail} ${text}`.toLowerCase();

  let code = 4008;
  if (status === 401 || status === 403) {
    code = /upgrade_required|upgrade required|plan|subscription|entitlement|套餐/.test(haystack) ? 4022 : 4020;
  } else if (status === 429) {
    code = 4021;
  } else if (status === 404) {
    code = /model/.test(haystack) ? 4023 : 5002;
  } else if (status >= 500) {
    code = 5002;
  }

  return new GatewayError(code, text, { upstreamStatus: status, upstreamCode: detail, ...(meta || {}) });
}

module.exports = { GatewayError, httpStatus, normalizeError, openAIError, upstreamError, upstreamMessage };
