"use strict";
/** 测试替身：不联网的 fetch / Response / SSE 流 */

function jsonResponse(body, options = {}) {
  const status = options.status || 200;
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    async text() {
      return text;
    },
  };
}

/** 把 SSE / NDJSON 文本拆成若干块，顺便验证跨块缓冲 */
function streamResponse(text, options = {}) {
  const status = options.status || 200;
  const chunkSize = options.chunkSize || 7;
  const bytes = Buffer.from(text, "utf8");
  const chunks = [];
  for (let at = 0; at < bytes.length; at += chunkSize) chunks.push(bytes.subarray(at, at + chunkSize));
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    body: {
      getReader() {
        let index = 0;
        return {
          async read() {
            if (index >= chunks.length) return { done: true, value: undefined };
            return { done: false, value: chunks[index++] };
          },
          releaseLock() {},
        };
      },
    },
  };
}

function fetchQueue(responses) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({
      url,
      method: init.method || "GET",
      headers: init.headers || {},
      body: typeof init.body === "string" ? JSON.parse(init.body) : init.body,
    });
    if (!responses.length) throw new Error(`fetch 调用超出预期：${url}`);
    const next = responses.shift();
    return typeof next === "function" ? next(url, init) : next;
  };
  fn.calls = calls;
  return fn;
}

function fetchHandler(handler) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({
      url,
      method: init.method || "GET",
      headers: init.headers || {},
      body: typeof init.body === "string" ? JSON.parse(init.body) : init.body,
    });
    return handler(url, init);
  };
  fn.calls = calls;
  return fn;
}

function fakeDb(options = {}) {
  const state = { doc: options.doc || null, error: options.error || null, sets: [] };
  const db = {
    collection(name) {
      return {
        doc(id) {
          return {
            async get() {
              if (state.error) throw new Error(state.error);
              return { data: state.doc ? [{ ...state.doc, _id: id }] : [] };
            },
            async set(doc) {
              if (state.error) throw new Error(state.error);
              state.doc = { ...doc, _id: id };
              state.sets.push(state.doc);
              return { updated: 1 };
            },
          };
        },
      };
    },
  };
  return { db, state };
}

module.exports = { jsonResponse, streamResponse, fetchQueue, fetchHandler, fakeDb };
