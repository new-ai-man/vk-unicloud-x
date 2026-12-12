"use strict";
/** provider 实例工厂：预置优先，其余按 protocol 走通用适配器 */

const { GatewayError } = require("../errors");
const { createOpencode } = require("./opencode");
const { createCommandCode } = require("./commandcode");
const { createOpenAICompatible } = require("./openai-compatible");
const { createAnthropicCompatible } = require("./anthropic-compatible");
const { createSiliconFlow } = require("./siliconflow");

function getProvider(provider, ctx) {
  if (!provider || !provider.id) throw new GatewayError(4002, "未知 provider");
  if (provider.preset === "opencode") return createOpencode(provider, ctx.config);
  if (provider.preset === "commandcode") return createCommandCode(provider, ctx.config);
  if (provider.preset === "siliconflow") return createSiliconFlow(provider);
  if (provider.protocol === "anthropic") return createAnthropicCompatible({ provider });
  return createOpenAICompatible({ provider });
}

module.exports = { getProvider };
