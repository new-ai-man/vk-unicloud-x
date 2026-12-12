"use strict";
/** 成员排序：无状态云函数下，rotate/weight 都用时间桶实现，跨实例结果一致 */

const MAX_SLOTS = 100;
const ROTATE_BUCKET_MS = 60 * 1000;
const WEIGHT_BUCKET_MS = 1000;

function clampWeight(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.floor(n), 1000);
}

function weightSlots(members, weights) {
  const slots = [];
  for (const member of members) {
    const weight = clampWeight((weights || {})[member.id]);
    for (let i = 0; i < weight && slots.length < MAX_SLOTS; i += 1) slots.push(member);
  }
  return slots.length ? slots : members.slice();
}

function dedupe(sequence) {
  const seen = new Set();
  const out = [];
  for (const member of sequence) {
    if (seen.has(member.id)) continue;
    seen.add(member.id);
    out.push(member);
  }
  return out;
}

function orderMembers(route, now = Date.now()) {
  const members = (route && route.members ? route.members : []).slice();
  if (members.length < 2) return members;

  if (route.routing === "rotate") {
    const offset = Math.floor(now / ROTATE_BUCKET_MS) % members.length;
    return members.slice(offset).concat(members.slice(0, offset));
  }

  if (route.routing === "weight") {
    const slots = weightSlots(members, route.weights);
    const offset = Math.floor(now / WEIGHT_BUCKET_MS) % slots.length;
    return dedupe(slots.slice(offset).concat(slots.slice(0, offset)));
  }

  return members;
}

module.exports = { orderMembers, MAX_SLOTS };
