"use strict";
/** 请求级时间预算：支付宝云非定时触发 180 秒硬上限；默认 100 秒，给 workflow-run 单步 115 秒留余量 */

const DEFAULT_BUDGET_MS = 100000;
const DEFAULT_RESERVE_MS = 5000;

function createBudget(options = {}) {
  const now = options.now || Date.now;
  const start = now();
  const budgetMs = Number(options.budgetMs) > 0 ? Number(options.budgetMs) : DEFAULT_BUDGET_MS;
  const reserveMs = Number.isFinite(options.reserveMs) ? Number(options.reserveMs) : DEFAULT_RESERVE_MS;

  function remaining() {
    return Math.max(0, start + budgetMs - now());
  }

  function timeoutFor(perAttempt) {
    const usable = Math.max(0, remaining() - reserveMs);
    const cap = Number(perAttempt) > 0 ? Number(perAttempt) : usable;
    return Math.max(0, Math.min(cap, usable));
  }

  function canAttempt(minAttemptMs) {
    return timeoutFor(minAttemptMs) >= Number(minAttemptMs || 0);
  }

  return { remaining, timeoutFor, canAttempt, elapsed: () => now() - start, budgetMs, reserveMs };
}

module.exports = { createBudget, DEFAULT_BUDGET_MS, DEFAULT_RESERVE_MS };
