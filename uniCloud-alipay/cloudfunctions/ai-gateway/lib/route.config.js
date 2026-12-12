"use strict";
/** 默认路由配置：数据库不可用、本地运行、单测时使用。密钥只写环境变量名。 */

module.exports = {
  version: 0,
  default: "chat",
  budgetMs: 100000,
  providers: {
    deepseek: {
      label: "DeepSeek",
      protocol: "openai",
      baseUrl: "https://api.deepseek.com/v1",
      apiKeyEnv: "DEEPSEEK_API_KEY",
      // chat/models + 工具 API（/tools/search|fetch|ocr|tts|asr）
      capabilities: ["chat", "models", "tools"],
      timeoutMs: 45000,
    },
    siliconflow: {
      label: "硅基流动",
      preset: "siliconflow",
      protocol: "openai",
      baseUrl: "https://api.siliconflow.cn/v1",
      apiKeyEnv: "SILICONFLOW_API_KEY",
      capabilities: ["chat", "models", "embeddings", "rerank", "image"],
      timeoutMs: 45000,
    },
    opencode: {
      label: "opencode Go",
      preset: "opencode",
      protocol: "openai",
      baseUrl: "https://opencode.ai/zen/go/v1",
      apiKeyEnv: "OPENCODE_API_KEY",
      timeoutMs: 45000,
    },
    commandcode: {
      label: "Command Code",
      preset: "commandcode",
      protocol: "openai",
      baseUrl: "https://api.commandcode.ai",
      apiKeyEnv: "COMMANDCODE_API_KEY",
      timeoutMs: 45000,
    },
  },
  models: {
    chat: { provider: "deepseek", model: "deepseek-chat", params: {} },
  },
  groups: {},
};
