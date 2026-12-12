"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createBudget } = require("../lib/budget");

test("剩余时间随注入时钟递减，且保留 5 秒", () => {
  let now = 0;
  const budget = createBudget({ budgetMs: 100000, now: () => now });
  assert.equal(budget.remaining(), 100000);
  now = 60000;
  assert.equal(budget.remaining(), 40000);
  assert.equal(budget.timeoutFor(45000), 35000);
  assert.equal(budget.timeoutFor(10000), 10000);
});

test("预算耗尽后不能再尝试", () => {
  let now = 0;
  const budget = createBudget({ budgetMs: 20000, now: () => now });
  assert.equal(budget.canAttempt(15000), true);
  now = 16000;
  assert.equal(budget.canAttempt(15000), false);
  assert.equal(budget.remaining(), 4000);
});
