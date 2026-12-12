"use strict";
/** 上游 HTTP 封装：超时、错误映射、JSON 解析 */

const { GatewayError, upstreamError, upstreamMessage } = require("./errors");

function abortGuard(timeoutMs) {
  if (typeof AbortController !== "function") return { signal: undefined, clear: () => {} };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

async function request({ url, method = "POST", headers, body, timeoutMs, fetchImpl }) {
  if (typeof fetchImpl !== "function") throw new GatewayError(5003, "运行环境缺少 fetch");
  const guard = abortGuard(timeoutMs);
  try {
    // multipart 直接传 Buffer；JSON 请求仍然序列化
    const raw = Buffer.isBuffer(body) || body instanceof Uint8Array;
    return await fetchImpl(url, {
      method,
      headers: headers || {},
      ...(body === undefined ? {} : { body: raw ? body : JSON.stringify(body) }),
      ...(guard.signal ? { signal: guard.signal } : {}),
    });
  } catch (error) {
    if (error && (error.name === "AbortError" || error.code === "ABORT_ERR")) {
      throw new GatewayError(4024, `上游超时（${timeoutMs}ms）`);
    }
    throw new GatewayError(5002, `上游请求失败：${(error && error.message) || error}`);
  } finally {
    guard.clear();
  }
}

async function readPayload(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function fetchJson(options) {
  const res = await request(options);
  const payload = await readPayload(res);
  if (!res.ok) throw upstreamError(res.status, payload, { url: options.url });
  if (payload === null) return {};
  if (typeof payload === "string") {
    throw new GatewayError(5002, `上游返回非 JSON：${payload.slice(0, 200)}`, { upstreamStatus: res.status });
  }
  return payload;
}

async function fetchStream(options) {
  const res = await request(options);
  if (!res.ok) {
    const payload = await readPayload(res);
    throw upstreamError(res.status, payload, { url: options.url });
  }
  return res;
}

module.exports = { request, fetchJson, fetchStream, readPayload, upstreamMessage };
