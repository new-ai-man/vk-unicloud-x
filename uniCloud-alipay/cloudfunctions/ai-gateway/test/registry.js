"use strict";

module.exports = {
  version: 1,
  default: "chat",
  budgetMs: 100000,
  providers: {
    deepseek: { label: "DeepSeek", protocol: "openai", baseUrl: "https://api.deepseek.com/v1", apiKeyEnv: "DEEPSEEK_API_KEY", capabilities: ["chat", "models", "tools"] },
    siliconflow: { label: "硅基流动", preset: "siliconflow", protocol: "openai", baseUrl: "https://api.siliconflow.cn/v1", apiKeyEnv: "SILICONFLOW_API_KEY", capabilities: ["chat", "models", "embeddings", "rerank", "image"] },
    opencode: { label: "opencode Go", preset: "opencode", protocol: "openai", baseUrl: "https://opencode.ai/zen/go/v1", apiKeyEnv: "OPENCODE_API_KEY" },
    commandcode: { label: "Command Code", preset: "commandcode", protocol: "openai", baseUrl: "https://api.commandcode.ai", apiKeyEnv: "COMMANDCODE_API_KEY" },
  },
  models: {
    chat: { provider: "deepseek", model: "deepseek-chat" },
    "cc-chat": { provider: "commandcode", model: "deepseek/deepseek-v4-flash" },
    "oc-chat": { provider: "opencode", model: "glm-5.3" },
    "oc-claude": { provider: "opencode", model: "claude-opus-4-6" },
    embed: { provider: "siliconflow", model: "BAAI/bge-m3" },
    rerank: { provider: "siliconflow", model: "BAAI/bge-reranker-v2-m3" },
    image: { provider: "siliconflow", model: "black-forest-labs/FLUX.1-schnell" },
  },
  groups: {
    coding: { members: ["chat", "oc-chat"], routing: "order" },
  },
};
