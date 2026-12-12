"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { assertAuthorized, safeEqual } = require("../lib/auth");

test("safeEqual 只接受完全一致的值", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abd"), false);
  assert.equal(safeEqual("abc", "abcd"), false);
  assert.equal(safeEqual("", ""), true);
});

test("未配置网关密钥时 HTTP 一律拒绝（fail closed）", () => {
  assert.throws(() => assertAuthorized({ http: true, headers: {} }, { gatewayKey: "" }), (e) => e.code === 4004);
  assert.doesNotThrow(() => assertAuthorized({ http: false, headers: {} }, { gatewayKey: "" }));
});

test("支持 x-api-key / Bearer / apiKey 三种来源", () => {
  const config = { gatewayKey: "secret" };
  assert.doesNotThrow(() => assertAuthorized({ http: true, headers: { "x-api-key": "secret" } }, config));
  assert.doesNotThrow(() => assertAuthorized({ http: true, headers: { authorization: "Bearer secret" } }, config));
  assert.doesNotThrow(() => assertAuthorized({ http: true, headers: { "X-Api-Key": "secret" } }, config));
  assert.doesNotThrow(() => assertAuthorized({ http: true, headers: { Authorization: "Bearer secret" } }, config));
  assert.doesNotThrow(() => assertAuthorized({ http: false, apiKey: "secret" }, config));
  assert.throws(() => assertAuthorized({ http: true, headers: { "x-api-key": "wrong" } }, config), (e) => e.code === 4004);
});
