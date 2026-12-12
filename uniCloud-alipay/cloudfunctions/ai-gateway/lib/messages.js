"use strict";
/** 消息形状转换：OpenAI ↔ Anthropic Messages ↔ Command Code wire */

function textOf(content) {
  if (typeof content === "string") return content;
  if (content === null || content === undefined) return "";
  if (!Array.isArray(content)) return String(content);
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      return part && typeof part.text === "string" ? part.text : "";
    })
    .join("");
}

function wireContentParts(content) {
  if (typeof content === "string") return content ? [{ type: "text", text: content }] : [];
  if (!Array.isArray(content)) return content ? [{ type: "text", text: String(content) }] : [];
  const parts = [];
  for (const part of content) {
    if (typeof part === "string") {
      if (part) parts.push({ type: "text", text: part });
      continue;
    }
    if (!part || typeof part !== "object") continue;
    if ((part.type === "text" || part.type === "input_text") && typeof part.text === "string") {
      parts.push({ type: "text", text: part.text });
    } else if (part.type === "image_url") {
      const url = typeof part.image_url === "string" ? part.image_url : part.image_url && part.image_url.url;
      if (url) parts.push({ type: "image", image: url, mimeType: mimeFromUrl(url) });
    }
  }
  return parts;
}

function mimeFromUrl(url) {
  const m = String(url).match(/^data:([^;,]+)[;,]/);
  if (m) return m[1];
  if (/\.png($|\?)/i.test(url)) return "image/png";
  if (/\.webp($|\?)/i.test(url)) return "image/webp";
  if (/\.gif($|\?)/i.test(url)) return "image/gif";
  return "image/jpeg";
}

function parseArgs(value) {
  if (value && typeof value === "object") return value;
  try {
    return JSON.parse(value || "{}");
  } catch {
    return {};
  }
}

function toAnthropic(body) {
  const system = [];
  const messages = [];
  for (const message of body.messages || []) {
    if (!message) continue;
    if (message.role === "system" || message.role === "developer") {
      const text = textOf(message.content);
      if (text) system.push(text);
      continue;
    }
    if (message.role === "tool" || message.role === "function") {
      messages.push({
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: message.tool_call_id || message.name || "tool",
            content: textOf(message.content),
          },
        ],
      });
      continue;
    }
    if (message.role === "assistant") {
      const blocks = [];
      const text = textOf(message.content);
      if (text) blocks.push({ type: "text", text });
      for (const call of message.tool_calls || []) {
        blocks.push({
          type: "tool_use",
          id: call.id || `tool_${blocks.length}`,
          name: (call.function && call.function.name) || call.name || "tool",
          input: parseArgs(call.function ? call.function.arguments : call.arguments),
        });
      }
      if (blocks.length) messages.push({ role: "assistant", content: blocks });
      continue;
    }
    const parts = wireContentParts(message.content).map((part) =>
      part.type === "image" ? { type: "image", source: { type: "url", url: part.image } } : { type: "text", text: part.text },
    );
    if (parts.length) messages.push({ role: "user", content: parts });
  }

  const out = {
    messages,
    max_tokens: Number(body.max_tokens || body.max_completion_tokens || 4096),
  };
  if (system.length) out.system = system.join("\n\n");
  if (body.temperature !== undefined) out.temperature = body.temperature;
  if (body.top_p !== undefined) out.top_p = body.top_p;
  if (Array.isArray(body.tools) && body.tools.length) {
    out.tools = body.tools
      .map((tool) => {
        const fn = tool.function || tool;
        if (!fn || typeof fn.name !== "string") return null;
        return { name: fn.name, description: fn.description || "", input_schema: fn.parameters || fn.input_schema || { type: "object" } };
      })
      .filter(Boolean);
  }
  return out;
}

const STOP_MAP = {
  end_turn: "stop",
  stop_sequence: "stop",
  max_tokens: "length",
  tool_use: "tool_calls",
};

function fromAnthropic(json) {
  const blocks = Array.isArray(json.content) ? json.content : [];
  const content = blocks
    .filter((b) => b && b.type === "text")
    .map((b) => b.text)
    .join("");
  const toolCalls = blocks
    .filter((b) => b && b.type === "tool_use")
    .map((b) => ({ id: b.id, type: "function", function: { name: b.name, arguments: JSON.stringify(b.input || {}) } }));
  return {
    id: json.id || "",
    model: json.model || "",
    choices: [
      {
        index: 0,
        message: { role: "assistant", content, ...(toolCalls.length ? { tool_calls: toolCalls } : {}) },
        finish_reason: STOP_MAP[json.stop_reason] || json.stop_reason || "stop",
      },
    ],
    usage: json.usage
      ? {
          prompt_tokens: json.usage.input_tokens || 0,
          completion_tokens: json.usage.output_tokens || 0,
          total_tokens: (json.usage.input_tokens || 0) + (json.usage.output_tokens || 0),
        }
      : undefined,
  };
}

function toWireTools(tools) {
  return (Array.isArray(tools) ? tools : [])
    .map((tool) => {
      const fn = tool.function || tool;
      if (!fn || typeof fn.name !== "string" || !fn.name) return null;
      return { name: fn.name, description: fn.description || "", input_schema: fn.parameters || fn.input_schema || { type: "object" } };
    })
    .filter(Boolean);
}

function toWireMessages(messages) {
  const system = [];
  const out = [];
  const toolNames = new Map();

  for (const message of messages || []) {
    if (!message) continue;
    if (message.role === "system" || message.role === "developer") {
      const text = textOf(message.content);
      if (text) system.push(text);
      continue;
    }
    if (message.role === "tool" || message.role === "function") {
      const id = String(message.tool_call_id || "");
      out.push({
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: id,
            toolName: message.name || toolNames.get(id) || "tool",
            output: { type: "text", value: textOf(message.content) },
          },
        ],
      });
      continue;
    }
    if (message.role === "assistant") {
      const content = [];
      if (typeof message.reasoning_content === "string" && message.reasoning_content) {
        content.push({ type: "reasoning", text: message.reasoning_content });
      }
      for (const part of wireContentParts(message.content)) content.push(part);
      for (const call of message.tool_calls || []) {
        const id = String(call.id || "");
        const name = String((call.function && call.function.name) || call.name || "tool");
        toolNames.set(id, name);
        content.push({
          type: "tool-call",
          toolCallId: id,
          toolName: name,
          input: parseArgs(call.function ? call.function.arguments : call.arguments),
        });
      }
      if (content.length) out.push({ role: "assistant", content });
      continue;
    }
    const content = wireContentParts(message.content);
    if (content.length) out.push({ role: "user", content });
  }
  return { system: system.join("\n\n"), messages: out };
}

function normalizeAssistant(json) {
  const choice = (json && Array.isArray(json.choices) ? json.choices[0] : null) || {};
  const message = choice.message || {};
  return {
    id: json.id || "",
    created: json.created || 0,
    content: textOf(message.content),
    reasoning: message.reasoning_content || message.reasoning || "",
    toolCalls: Array.isArray(message.tool_calls) ? message.tool_calls : [],
    finishReason: choice.finish_reason || "stop",
    usage: json.usage || null,
  };
}

module.exports = { textOf, wireContentParts, mimeFromUrl, parseArgs, toAnthropic, fromAnthropic, toWireTools, toWireMessages, normalizeAssistant };
