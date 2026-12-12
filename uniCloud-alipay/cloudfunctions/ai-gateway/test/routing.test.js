"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { orderMembers } = require("../lib/routing");

const A = { id: "a" };
const B = { id: "b" };
const C = { id: "c" };

test("order 保持原顺序", () => {
  assert.deepEqual(orderMembers({ routing: "order", members: [A, B] }, 0).map((m) => m.id), ["a", "b"]);
});

test("rotate 按分钟时间桶轮转", () => {
  const route = { routing: "rotate", members: [A, B, C] };
  assert.deepEqual(orderMembers(route, 0).map((m) => m.id), ["a", "b", "c"]);
  assert.deepEqual(orderMembers(route, 61000).map((m) => m.id), ["b", "c", "a"]);
  assert.deepEqual(orderMembers(route, 121000).map((m) => m.id), ["c", "a", "b"]);
});

test("weight 展开槽位，权重高的排前面且去重", () => {
  const route = { routing: "weight", members: [A, B], weights: { a: 3 } };
  assert.deepEqual(orderMembers(route, 0).map((m) => m.id), ["a", "b"]);
  assert.deepEqual(orderMembers(route, 1000).map((m) => m.id), ["a", "b"]);
  assert.deepEqual(orderMembers(route, 3000).map((m) => m.id), ["b", "a"]);
});
