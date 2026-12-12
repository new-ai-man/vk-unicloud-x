"use strict";
/** 配置管理动作：读取当前文档 → 修改 → 全量校验 → 写回（版本 +1） */

const { loadConfig, saveConfig } = require("./store");
const { validateConfig } = require("./route-schema");
const { GatewayError } = require("./errors");

const ACTIONS = new Set([
  "config.get", "config.export", "config.import", "config.validate",
  "provider.save", "provider.remove", "model.save", "model.remove",
  "group.save", "group.remove",
]);

function maskConfig(config) {
  const out = JSON.parse(JSON.stringify(config));
  for (const provider of Object.values(out.providers || {})) {
    if (provider.apiKey) provider.apiKey = "***";
  }
  return out;
}

function pickEntity(event, key) {
  const value = event[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new GatewayError(4001, `缺少 ${key}`);
  const id = value.id || event.id;
  if (!id) throw new GatewayError(4001, `${key}.id 不能为空`);
  return { ...value, id: String(id) };
}

function assertNoReferences(config, kind, id) {
  if (kind === "provider") {
    const usedBy = Object.keys(config.models || {}).filter((name) => config.models[name].provider === id);
    if (usedBy.length) throw new GatewayError(4009, `provider ${id} 仍被引用：${usedBy.join(" / ")}`);
  }
  if (kind === "model") {
    const usedBy = Object.keys(config.groups || {}).filter((name) => (config.groups[name].members || []).includes(id));
    if (usedBy.length) throw new GatewayError(4009, `模型 ${id} 仍被路由组引用：${usedBy.join(" / ")}`);
  }
}

async function handleAdmin(action, event, ctx) {
  if (!ACTIONS.has(action)) throw new GatewayError(4001, `未知管理动作：${action}`);
  const current = await loadConfig(ctx, { force: true });
  const draft = JSON.parse(JSON.stringify(current));
  delete draft.source;

  if (action === "config.get" || action === "config.export") {
    return { source: current.source, version: current.version, config: maskConfig(draft) };
  }
  if (action === "config.validate") {
    const errors = validateConfig(event.config || {});
    return { ok: errors.length === 0, errors };
  }
  if (action === "config.import") {
    const next = JSON.parse(JSON.stringify(event.config || {}));
    delete next.source;
    const saved = await saveConfig(ctx, next);
    return { version: saved.version, config: maskConfig(saved) };
  }

  const [kind, verb] = action.split(".");

  if (kind === "provider") {
    if (verb === "save") {
      const entity = pickEntity(event, "provider");
      draft.providers = draft.providers || {};
      draft.providers[entity.id] = { ...(draft.providers[entity.id] || {}), ...entity };
      delete draft.providers[entity.id].id;
    } else {
      const id = String(event.id || "");
      if (!draft.providers || !draft.providers[id]) throw new GatewayError(4002, `未知 provider：${id}`);
      assertNoReferences(draft, "provider", id);
      delete draft.providers[id];
      if (!Object.keys(draft.providers).length) throw new GatewayError(4009, "至少保留一个 provider");
    }
  }

  if (kind === "model") {
    if (verb === "save") {
      const entity = pickEntity(event, "model");
      draft.models = draft.models || {};
      draft.models[entity.id] = { ...(draft.models[entity.id] || {}), ...entity };
      delete draft.models[entity.id].id;
    } else {
      const id = String(event.id || "");
      if (!draft.models || !draft.models[id]) throw new GatewayError(4003, `未知模型：${id}`);
      assertNoReferences(draft, "model", id);
      delete draft.models[id];
    }
  }

  if (kind === "group") {
    if (verb === "save") {
      const entity = pickEntity(event, "group");
      draft.groups = draft.groups || {};
      draft.groups[entity.id] = { ...(draft.groups[entity.id] || {}), ...entity };
      delete draft.groups[entity.id].id;
    } else {
      const id = String(event.id || "");
      if (!draft.groups || !draft.groups[id]) throw new GatewayError(4003, `未知路由组：group/${id}`);
      delete draft.groups[id];
    }
  }

  const saved = await saveConfig(ctx, draft);
  return { version: saved.version, config: maskConfig(saved) };
}

module.exports = { handleAdmin, ACTIONS, maskConfig };
