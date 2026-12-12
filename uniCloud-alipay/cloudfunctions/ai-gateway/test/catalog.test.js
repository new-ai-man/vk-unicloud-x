"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { chatProtocol } = require("../lib/catalog");

test("opencode 协议按模型族选择", () => {
  const opencode = { preset: "opencode", protocol: "openai", messagesModels: [] };
  assert.equal(chatProtocol(opencode, "glm-5.3"), "chat");
  assert.equal(chatProtocol(opencode, "claude-opus-4-6"), "messages");
  assert.equal(chatProtocol(opencode, "qwen3.7-max"), "messages");
});

test("messagesModels 可覆盖模型族，其他 provider 只看 protocol", () => {
  assert.equal(chatProtocol({ preset: "opencode", messagesModels: ["glm-5.3"] }, "glm-5.3"), "messages");
  assert.equal(chatProtocol({ protocol: "anthropic" }, "claude-sonnet-4-5"), "messages");
  assert.equal(chatProtocol({ protocol: "openai" }, "deepseek-chat"), "chat");
});
