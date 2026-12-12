#!/usr/bin/env node
"use strict";
/**
 * ai-gateway 本地运行器（真实调用上游，会计费）
 *
 * 用法：
 *   node local-run.js health
 *   node local-run.js models [provider]   # 上游原始清单，用于往 lib/route.config.js 里加模型
 *   node local-run.js config              # 查看当前生效配置（本地没有数据库，用默认配置）
 *   node local-run.js chat <模型名> "你好"
 *   node local-run.js embed <模型名> "文本"
 *   node local-run.js image <模型名> "一只猫"
 *   node local-run.js search "DeepSeek V4"
 *   node local-run.js fetch "https://example.com/article"
 *   node local-run.js tts "你好，我是 DeepSeek。"
 *
 * 密钥来源：进程环境变量 > 工程根 .env（与云函数同一套解析逻辑）
 */

const fs = require("node:fs");
const { dispatch } = require("./index");
const { readEnvFiles, ENV_FILES } = require("./lib/config");

const USAGE = `用法：
  node local-run.js health
  node local-run.js models [provider]   # 上游原始清单
  node local-run.js config              # 当前生效配置
  node local-run.js chat <模型名> "你好"
  node local-run.js embed <模型名> "文本"
  node local-run.js image <模型名> "一只猫"
  node local-run.js search "关键词"
  node local-run.js fetch "https://..."
  node local-run.js tts "要朗读的文本"   # 音频写入 speech.wav`;

function buildEvent(argv) {
  const [command, ...rest] = argv;
  const fileEnv = readEnvFiles(ENV_FILES);
  const apiKey = process.env.AI_GATEWAY_KEY || fileEnv.AI_GATEWAY_KEY || "";

  switch (command) {
    case "health":
      return { apiKey, action: "health" };
    case "config":
      return { apiKey, action: "config.get" };
    case "models":
      return { apiKey, action: "models", source: "upstream", ...(rest[0] ? { provider: rest[0] } : {}), refresh: true };
    case "chat":
      if (!rest[0]) throw new Error("缺少模型名，例如 chat（见 lib/route.config.js）");
      return {
        apiKey,
        action: "chat",
        model: rest[0],
        messages: [{ role: "user", content: rest.slice(1).join(" ") || "ping" }],
      };
    case "embed":
      if (!rest[0]) throw new Error("缺少 model");
      return { apiKey, action: "embeddings", model: rest[0], input: [rest.slice(1).join(" ") || "ping"] };
    case "image":
      if (!rest[0]) throw new Error("缺少 model");
      return { apiKey, action: "image", model: rest[0], prompt: rest.slice(1).join(" ") || "一只猫" };
    case "search":
      return { apiKey, action: "tool.search", query: rest.join(" ") || "DeepSeek", count: 5, need_content: true };
    case "fetch":
      if (!rest[0]) throw new Error("缺少 URL");
      return { apiKey, action: "tool.fetch", url: rest[0] };
    case "tts":
      return { apiKey, action: "tool.tts", text: rest.join(" ") || "你好，我是 DeepSeek。" };
    default:
      throw new Error(USAGE);
  }
}

async function main() {
  const event = buildEvent(process.argv.slice(2));
  const result = await dispatch(event, { env: process.env, envFiles: ENV_FILES });
  if (result.code === 0 && result.data && result.data.audio_base64) {
    const out = `speech.${result.data.format || "wav"}`;
    fs.writeFileSync(out, Buffer.from(result.data.audio_base64, "base64"));
    const data = { ...result.data, audio_base64: `(${result.data.bytes} bytes → ${out})` };
    console.log(JSON.stringify({ ...result, data }, null, 2));
    return;
  }
  console.log(JSON.stringify(result, null, 2));
  if (result.code !== 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
