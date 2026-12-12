"use strict";
/** opencode 的模型族到协议映射；其余协议由 provider.protocol 决定 */

const MESSAGES_FAMILIES = [/^claude-/i, /^qwen3\.[5-9]/i, /^qwen3-max/i];

function chatProtocol(provider, model) {
  if (!provider || provider.preset !== "opencode") {
    return provider && provider.protocol === "anthropic" ? "messages" : "chat";
  }
  const overrides = Array.isArray(provider.messagesModels) ? provider.messagesModels : [];
  if (overrides.includes(model)) return "messages";
  return MESSAGES_FAMILIES.some((re) => re.test(model)) ? "messages" : "chat";
}

module.exports = { MESSAGES_FAMILIES, chatProtocol };
