"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { alphaEvents, collect, readLines } = require("../lib/streams");
const { streamResponse } = require("./helpers");

async function take(iterable) {
  const out = [];
  for await (const item of iterable) out.push(item);
  return out;
}

test("readLines 能跨块拼行", async () => {
  const body = streamResponse("a\nb\nc", { chunkSize: 1 }).body;
  assert.deepEqual(await take(readLines(body)), ["a", "b", "c"]);
});

test("alphaEvents 解析 NDJSON 并处理 error", async () => {
  const ok = await take(
    alphaEvents(
      streamResponse(
        '{"type":"start-step"}\n' +
          '{"type":"reasoning-delta","text":"想"}\n' +
          '{"type":"text-delta","text":"hi"}\n' +
          '{"type":"finish","finishReason":"tool-calls"}\n',
      ).body,
    ),
  );
  assert.deepEqual(ok.filter((e) => e.type === "delta").map((e) => e.text), ["hi"]);
  assert.deepEqual(ok.filter((e) => e.type === "reasoning").map((e) => e.text), ["想"]);
  assert.ok(ok.some((e) => e.type === "finish" && e.finishReason === "tool-calls"));

  const bad = await take(alphaEvents(streamResponse('{"type":"error","message":"boom"}\n').body));
  assert.equal(bad.at(-1).type, "error");
});

test("collect 把流事件收成文本与 usage", async () => {
  const result = await collect(
    alphaEvents(
      streamResponse(
        '{"type":"text-delta","text":"a"}\n{"type":"text-delta","text":"b"}\n{"type":"finish","finishReason":"stop","usage":{"total_tokens":2}}\n',
      ).body,
    ),
  );
  assert.equal(result.content, "ab");
  assert.equal(result.finishReason, "stop");
  assert.deepEqual(result.usage, { total_tokens: 2 });
});
