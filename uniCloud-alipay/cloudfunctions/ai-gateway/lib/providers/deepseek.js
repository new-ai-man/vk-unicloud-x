"use strict";
/** DeepSeek：OpenAI 兼容 chat / models */

const { createOpenAICompatible } = require("./openai-compatible");

function createDeepSeek(provider) {
  return createOpenAICompatible({ provider });
}

module.exports = { createDeepSeek };
