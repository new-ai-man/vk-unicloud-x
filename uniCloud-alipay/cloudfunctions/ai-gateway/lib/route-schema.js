"use strict";
/** 配置校验：管理接口写入前、import 前都必须跑一遍。返回空数组表示合法。 */

const PARAM_FIELDS = require("./params");

const ALIAS_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const ROUTING_MODES = ["order", "rotate", "weight"];
const CAPABILITIES = ["chat", "models", "embeddings", "rerank", "image", "tools"];
const GROUP_PREFIX = "group/";
const MAX_DEPTH = 3;
const MAX_BUDGET_MS = 110000;

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateConfig(config) {
  const errors = [];
  const push = (path, message) => errors.push({ path, message });

  if (!isObject(config)) return [{ path: "config", message: "配置必须是对象" }];

  if (config.budgetMs !== undefined) {
    const n = Number(config.budgetMs);
    if (!Number.isFinite(n) || n < 1000 || n > MAX_BUDGET_MS) push("budgetMs", `必须在 1000–${MAX_BUDGET_MS} 之间`);
  }

  const providers = isObject(config.providers) ? config.providers : {};
  if (!Object.keys(providers).length) push("providers", "至少配置一个 provider");

  for (const [id, p] of Object.entries(providers)) {
    const at = `providers.${id}`;
    if (!isObject(p)) {
      push(at, "必须是对象");
      continue;
    }
    if (!["openai", "anthropic"].includes(p.protocol)) push(`${at}.protocol`, "只能是 openai 或 anthropic");
    if (!/^https?:\/\//i.test(String(p.baseUrl || ""))) push(`${at}.baseUrl`, "必须是 http(s) 地址");
    if (!p.apiKeyEnv) push(`${at}.apiKeyEnv`, "必须填写环境变量名");
    if (p.timeoutMs !== undefined && !(Number(p.timeoutMs) >= 1000)) push(`${at}.timeoutMs`, "必须 ≥ 1000");
    if (p.capabilities !== undefined) {
      if (!Array.isArray(p.capabilities)) push(`${at}.capabilities`, "必须是数组");
      else {
        const bad = p.capabilities.filter((kind) => !CAPABILITIES.includes(kind));
        if (bad.length) push(`${at}.capabilities`, `不支持的能力：${bad.join(", ")}；可选 ${CAPABILITIES.join(" / ")}`);
      }
    }
    if (p.tools !== undefined && typeof p.tools !== "boolean") push(`${at}.tools`, "必须是布尔值");
    if (p.toolPaths !== undefined && !isObject(p.toolPaths)) push(`${at}.toolPaths`, "必须是对象");
    if (isObject(p.toolPaths)) {
      for (const key of Object.keys(p.toolPaths)) {
        if (!["search", "fetch", "ocr", "tts", "asr"].includes(key)) push(`${at}.toolPaths.${key}`, "只支持 search / fetch / ocr / tts / asr");
        else if (!String(p.toolPaths[key] || "").startsWith("/")) push(`${at}.toolPaths.${key}`, "必须以 / 开头");
      }
    }
  }

  const models = isObject(config.models) ? config.models : {};
  for (const [id, m] of Object.entries(models)) {
    const at = `models.${id}`;
    if (!ALIAS_RE.test(id) || id.startsWith(GROUP_PREFIX)) {
      push(at, "别名只能用小写字母/数字/下划线/中划线，且不能以 group/ 开头");
    }
    if (!isObject(m)) {
      push(at, "必须是对象");
      continue;
    }
    if (!providers[m.provider]) push(`${at}.provider`, `provider ${m.provider} 不存在`);
    if (!m.model) push(`${at}.model`, "必须填写上游模型 id");
    if (isObject(m.params)) {
      for (const key of Object.keys(m.params)) {
        if (!PARAM_FIELDS.includes(key)) push(`${at}.params.${key}`, "不在允许的参数白名单里");
      }
    }
    if (m.locked !== undefined) {
      if (!Array.isArray(m.locked)) push(`${at}.locked`, "必须是数组");
      else {
        const extra = m.locked.filter((key) => !isObject(m.params) || !(key in m.params));
        if (extra.length) push(`${at}.locked`, `必须是 params 的子集：${extra.join(", ")}`);
      }
    }
  }

  const groups = isObject(config.groups) ? config.groups : {};
  const visiting = new Set();
  const visited = new Set();

  function walkGroup(id, depth, trail) {
    const at = `groups.${id}`;
    if (depth > MAX_DEPTH) {
      push(at, `嵌套超过 ${MAX_DEPTH} 层`);
      return;
    }
    if (visiting.has(id)) {
      push(at, `循环引用：${[...trail, `group/${id}`].join(" → ")}`);
      return;
    }
    if (visited.has(id)) return;
    const group = groups[id];
    if (!isObject(group)) {
      push(at, "必须是对象");
      return;
    }
    visiting.add(id);
    if (group.routing !== undefined && !ROUTING_MODES.includes(group.routing)) {
      push(`${at}.routing`, `只能是 ${ROUTING_MODES.join(" / ")}`);
    }
    if (group.retry && group.retry.maxAttempts !== undefined) {
      const n = Number(group.retry.maxAttempts);
      if (!(n >= 1 && n <= 4)) push(`${at}.retry.maxAttempts`, "必须在 1–4 之间");
    }
    if (group.retry && group.retry.minAttemptMs !== undefined && !(Number(group.retry.minAttemptMs) >= 1000)) {
      push(`${at}.retry.minAttemptMs`, "必须 ≥ 1000");
    }
    if (group.weights !== undefined) {
      if (!isObject(group.weights)) push(`${at}.weights`, "必须是对象");
      else {
        for (const [memberId, w] of Object.entries(group.weights)) {
          const n = Number(w);
          if (!(n >= 1 && n <= 1000)) push(`${at}.weights.${memberId}`, "权重必须在 1–1000 之间");
        }
      }
    }
    if (!Array.isArray(group.members) || !group.members.length) push(`${at}.members`, "必须是非空数组");
    else if (group.members.length > 10) push(`${at}.members`, "最多 10 个成员");
    else {
      for (const name of group.members) {
        if (typeof name !== "string") {
          push(`${at}.members`, "成员必须是字符串");
          continue;
        }
        if (name.startsWith(GROUP_PREFIX)) {
          const sub = name.slice(GROUP_PREFIX.length);
          if (!groups[sub]) push(`${at}.members`, `组 ${name} 不存在`);
          else walkGroup(sub, depth + 1, [...trail, `group/${id}`]);
        } else if (!models[name]) {
          push(`${at}.members`, `模型 ${name} 不存在`);
        }
      }
    }
    visiting.delete(id);
    visited.add(id);
  }

  for (const id of Object.keys(groups)) walkGroup(id, 1, []);
  return errors;
}

module.exports = { validateConfig, ALIAS_RE, CAPABILITIES, MAX_DEPTH, MAX_BUDGET_MS };
