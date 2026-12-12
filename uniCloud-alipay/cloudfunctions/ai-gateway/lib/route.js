"use strict";
/** 路由解析：别名 / 路由组 / provider 直连。别名是稳定契约，线路可以被换掉。 */

const { GatewayError } = require("./errors");

const GROUP_PREFIX = "group/";
const MAX_DEPTH = 3;
const ROUTING_MODES = ["order", "rotate", "weight"];
const DEFAULT_RETRY = { statuses: [429, 500, 502, 503, 504], onTimeout: true, maxAttempts: 2, minAttemptMs: 15000 };
const DEFAULT_CAPABILITIES = ["chat", "models"];

function routeConfigOf(config) {
  if (config && config.routeConfig) return config.routeConfig;
  return config || {};
}

function capabilitiesOf(provider) {
  if (Array.isArray(provider && provider.capabilities)) return provider.capabilities.slice();
  return DEFAULT_CAPABILITIES.slice();
}

function assertCapability(provider, kind, label) {
  if (!capabilitiesOf(provider).includes(kind)) {
    throw new GatewayError(4006, `${label || (provider && provider.label) || "该供应商"} 不支持 ${kind}`);
  }
}

function defaultRouteId(rc, config) {
  return String((config && config.defaultModel) || rc.default || "").trim();
}

function normalizeRouting(group) {
  return ROUTING_MODES.includes(group && group.routing) ? group.routing : "order";
}

function normalizeRetry(retry) {
  const src = retry || {};
  return {
    statuses: Array.isArray(src.statuses) && src.statuses.length ? src.statuses.map(Number) : DEFAULT_RETRY.statuses.slice(),
    onTimeout: src.onTimeout !== false,
    maxAttempts: Number(src.maxAttempts) > 0 ? Number(src.maxAttempts) : DEFAULT_RETRY.maxAttempts,
    minAttemptMs: Number(src.minAttemptMs) > 0 ? Number(src.minAttemptMs) : DEFAULT_RETRY.minAttemptMs,
  };
}

function aliasMember(name, rc) {
  const model = (rc.models || {})[name];
  if (!model) return null;
  const provider = (rc.providers || {})[model.provider];
  if (!provider) throw new GatewayError(4002, `模型 ${name} 的 provider ${model.provider} 不存在`);
  return {
    id: name,
    provider: model.provider,
    model: model.model,
    params: { ...(model.params || {}) },
    locked: Array.isArray(model.locked) ? model.locked.slice() : [],
    timeoutMs: Number(model.timeoutMs || provider.timeoutMs || 0),
  };
}

function expandMembers(names, rc, depth, stack) {
  if (depth > MAX_DEPTH) throw new GatewayError(4009, `路由组嵌套超过 ${MAX_DEPTH} 层`);
  const members = [];
  for (const name of names || []) {
    if (typeof name !== "string" || !name) throw new GatewayError(4009, "路由组成员必须是非空字符串");
    if (!name.startsWith(GROUP_PREFIX)) {
      const member = aliasMember(name, rc);
      if (!member) throw new GatewayError(4003, `路由组引用了不存在的模型：${name}`);
      if (rc.models[name].disabled) continue;
      members.push(member);
      continue;
    }
    if (stack.includes(name)) {
      throw new GatewayError(4009, `路由组循环引用：${[...stack, name].join(" → ")}`);
    }
    const group = (rc.groups || {})[name.slice(GROUP_PREFIX.length)];
    if (!group || group.disabled) throw new GatewayError(4003, `未知路由组：${name}`);
    members.push(...expandMembers(group.members, rc, depth + 1, [...stack, name]));
  }
  return members;
}

function unknownRoute(wanted, rc) {
  const names = Object.keys(rc.models || {});
  const groups = Object.keys(rc.groups || {}).map((id) => GROUP_PREFIX + id);
  const available = [...names, ...groups];
  return new GatewayError(
    4003,
    `未知模型：${wanted}${available.length ? `；可用：${available.join(" / ")}` : "；请先在网关配置里添加"}`
  );
}

function resolveRoute(raw, config) {
  const rc = routeConfigOf(config);
  const wanted = String(raw || defaultRouteId(rc, config) || "").trim();
  if (!wanted) throw new GatewayError(4003, "未指定模型：请在网关配置里设置 default");

  if (wanted.startsWith(GROUP_PREFIX)) {
    const group = (rc.groups || {})[wanted.slice(GROUP_PREFIX.length)];
    if (!group || group.disabled) throw unknownRoute(wanted, rc);
    const members = expandMembers(group.members, rc, 1, [wanted]);
    if (!members.length) throw new GatewayError(4003, `路由组 ${wanted} 没有可用成员`);
    return { kind: "group", id: wanted, routing: normalizeRouting(group), retry: normalizeRetry(group.retry), members };
  }

  const member = aliasMember(wanted, rc);
  if (member && !rc.models[wanted].disabled) {
    return { kind: "model", id: wanted, routing: "order", retry: normalizeRetry(), members: [member] };
  }

  const slash = wanted.indexOf("/");
  if (slash > 0) {
    const providerId = wanted.slice(0, slash);
    const upstream = wanted.slice(slash + 1);
    const provider = (rc.providers || {})[providerId];
    if (provider && upstream) {
      return {
        kind: "model",
        id: wanted,
        routing: "order",
        retry: normalizeRetry(),
        members: [{
          id: wanted,
          provider: providerId,
          model: upstream,
          params: {},
          locked: [],
          timeoutMs: Number(provider.timeoutMs || 0),
        }],
      };
    }
  }

  throw unknownRoute(wanted, rc);
}

function listRoutes(config) {
  const rc = routeConfigOf(config);
  return {
    default: defaultRouteId(rc, config),
    models: Object.keys(rc.models || {}).filter((id) => !rc.models[id].disabled),
    groups: Object.keys(rc.groups || {}).filter((id) => !rc.groups[id].disabled).map((id) => GROUP_PREFIX + id),
  };
}

module.exports = {
  GROUP_PREFIX,
  MAX_DEPTH,
  DEFAULT_RETRY,
  resolveRoute,
  listRoutes,
  capabilitiesOf,
  assertCapability,
  normalizeRetry,
  routeConfigOf,
};
