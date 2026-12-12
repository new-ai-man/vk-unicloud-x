"use strict";
/** chat 请求归一化与执行（路由组失败切换） */

const { GatewayError, normalizeError } = require("./errors");
const { resolveRoute, assertCapability } = require("./route");
const { getProvider } = require("./providers");
const { normalizeAssistant } = require("./messages");
const { orderMembers } = require("./routing");
const PARAM_FIELDS = require("./params");

function normalizeChatRequest(event) {
  if (!Array.isArray(event.messages) || event.messages.length === 0) {
    throw new GatewayError(4001, "messages 必须是非空数组");
  }
  const body = { messages: event.messages };
  for (const field of PARAM_FIELDS) {
    if (event[field] !== undefined) body[field] = event[field];
  }
  return body;
}

function mergeParams(member, body) {
  const out = { ...(member.params || {}) };
  for (const field of PARAM_FIELDS) {
    if (body[field] === undefined) continue;
    if ((member.locked || []).includes(field)) continue;
    out[field] = body[field];
  }
  return out;
}

function isRetryable(err, retry) {
  if (err.code === 4001) return false;
  if (err.code === 4008) return false;
  if (err.code === 4009) return false;
  if (err.code === 4024) return Boolean(retry.onTimeout);
  return true;
}

function withAttempts(error, attempts) {
  const err = normalizeError(error);
  err.attempts = attempts;
  return err;
}

async function executeRoute(event, ctx) {
  const route = resolveRoute(event.model, ctx.config);
  const members = orderMembers(route, ctx.now());
  const retry = route.retry;
  const attempts = [];
  let lastError = null;

  for (let index = 0; index < members.length && index < retry.maxAttempts; index += 1) {
    const member = members[index];
    if (index > 0 && !ctx.budget.canAttempt(retry.minAttemptMs)) {
      throw new GatewayError(5041, "时间预算耗尽", { attempts, cause: lastError ? lastError.message : "" });
    }

    const provider = ctx.config.providers[member.provider];
    assertCapability(provider, "chat", provider.label);
    const adapter = getProvider(provider, ctx);
    const baseBody = normalizeChatRequest(event);
    const body = { ...baseBody, ...mergeParams(member, baseBody), model: member.model };
    const started = ctx.now();

    try {
      const json = await adapter.chat(body, { ...ctx, timeoutMs: ctx.budget.timeoutFor(member.timeoutMs) });
      attempts.push({ provider: member.provider, model: member.model, ms: ctx.now() - started, ok: true });
      return { target: member, route, attempts, json };
    } catch (error) {
      const err = normalizeError(error);
      attempts.push({ provider: member.provider, model: member.model, ms: ctx.now() - started, code: err.code, message: err.message });
      lastError = err;
      if (!isRetryable(err, retry) || index + 1 >= members.length || index + 1 >= retry.maxAttempts) {
        throw withAttempts(err, attempts);
      }
    }
  }

  throw withAttempts(lastError || new GatewayError(5000, "没有可用的模型"), attempts);
}

function normalizeChatResult(json, target, extra = {}) {
  const parsed = normalizeAssistant(json);
  return {
    id: parsed.id,
    provider: target.provider,
    model: target.model,
    content: parsed.content,
    reasoning: parsed.reasoning,
    toolCalls: parsed.toolCalls,
    finishReason: parsed.finishReason,
    usage: parsed.usage,
    ...extra,
  };
}

module.exports = { normalizeChatRequest, executeRoute, normalizeChatResult, mergeParams, isRetryable, PARAM_FIELDS };
