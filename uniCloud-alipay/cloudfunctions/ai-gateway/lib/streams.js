"use strict";
/**
 * Command Code /alpha/generate 的 NDJSON 解析（上游只给流，这里收成非流式结果）。
 * 产出 {type: "delta"|"reasoning"|"finish"|"usage"|"error", ...}
 */

const { GatewayError } = require("./errors");

async function* readLines(body) {
  if (!body || typeof body.getReader !== "function") return;
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let at;
      while ((at = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, at).replace(/\r$/, "");
        buffer = buffer.slice(at + 1);
        yield line;
      }
    }
    buffer += decoder.decode();
    if (buffer) yield buffer;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // 已释放
    }
  }
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const ALPHA_TEXT = new Set(["text-delta"]);
const ALPHA_REASONING = new Set(["reasoning-delta"]);

async function* alphaEvents(body) {
  let finished = false;
  for await (const line of readLines(body)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(":") || trimmed.startsWith("event:")) continue;
    const payload = trimmed.startsWith("data:") ? trimmed.slice(5).trim() : trimmed;
    if (!payload || payload === "[DONE]") continue;
    const event = parseJson(payload);
    if (!event || typeof event !== "object") continue;

    const type = typeof event.type === "string" ? event.type : "";
    if (ALPHA_TEXT.has(type)) {
      if (event.text) yield { type: "delta", text: String(event.text) };
      continue;
    }
    if (ALPHA_REASONING.has(type)) {
      if (event.text) yield { type: "reasoning", text: String(event.text) };
      continue;
    }
    if (type === "finish") {
      finished = true;
      const usage = event.usage || (event.rawUsage ? event.rawUsage : null);
      yield { type: "finish", finishReason: String(event.finishReason || event.rawFinishReason || "stop") };
      if (usage) yield { type: "usage", usage };
      continue;
    }
    if (type === "error") {
      yield { type: "error", message: String((event.error && event.error.message) || event.message || "上游流式错误") };
      return;
    }
    if (type === "abort") {
      finished = true;
      yield { type: "finish", finishReason: "stop" };
      continue;
    }
    // start / start-step / *-start / *-end / tool-* 在 v1 不消费
  }
  if (!finished) yield { type: "finish" };
}

/** 把统一流事件收成非流式结果（Command Code alpha 只提供流） */
async function collect(events) {
  let content = "";
  let reasoning = "";
  let finishReason = "stop";
  let usage = null;
  for await (const event of events) {
    if (event.type === "delta") content += event.text;
    else if (event.type === "reasoning") reasoning += event.text;
    else if (event.type === "finish") finishReason = event.finishReason || finishReason;
    else if (event.type === "usage") usage = event.usage;
    else if (event.type === "error") {
      throw new GatewayError(5002, event.message);
    }
  }
  return { content, reasoning, finishReason, usage };
}

module.exports = { readLines, alphaEvents, collect };
