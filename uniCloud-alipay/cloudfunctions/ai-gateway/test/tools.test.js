"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { dispatch } = require("../index");
const { jsonResponse, fetchHandler } = require("./helpers");
const REGISTRY = require("./registry");

const KEY = "{{SECRET_8m4k2n1v}}";
const ENV = {
  AI_GATEWAY_KEY: KEY,
  DEEPSEEK_API_KEY: "{{SECRET_gl7b3xq9}}",
  SILICONFLOW_API_KEY: "sk-siliconflow",
};
const AUTH = { "x-api-key": KEY };

function deps(fetchImpl, extra) {
  return {
    env: ENV,
    fileEnv: {},
    fetchImpl,
    routeConfig: REGISTRY,
    now: () => Date.parse("2026-11-22T00:00:00Z"),
    ...(extra || {}),
  };
}

function httpEvent(path, options = {}) {
  return {
    httpMethod: options.method || "POST",
    path,
    headers: options.headers || {},
    queryStringParameters: options.query || {},
    body: options.body === undefined ? "" : JSON.stringify(options.body),
    isBase64Encoded: false,
  };
}

function binaryResponse(buffer, contentType) {
  return {
    ok: true,
    status: 200,
    headers: {
      get(name) {
        return String(name).toLowerCase() === "content-type" ? contentType : null;
      },
    },
    async arrayBuffer() {
      return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    },
  };
}

test("tool.search：callFunction 转发参数并包来源信息", async () => {
  const fetchImpl = fetchHandler(async () =>
    jsonResponse({ results: [{ title: "DeepSeek V4", url: "https://example.com/a", rerank_score: 2.1 }] })
  );
  const res = await dispatch(
    { apiKey: KEY, action: "tool.search", query: "DeepSeek V4 发布", count: 5, need_content: true },
    deps(fetchImpl)
  );

  assert.equal(res.code, 0);
  assert.equal(res.data.provider, "deepseek");
  assert.equal(res.data.tool, "search");
  assert.equal(res.data.results[0].title, "DeepSeek V4");

  const call = fetchImpl.calls[0];
  assert.equal(call.url, "https://api.deepseek.com/v1/tools/search");
  assert.equal(call.headers.Authorization, "Bearer {{SECRET_gl7b3xq9}}");
  assert.deepEqual(call.body, { query: "DeepSeek V4 发布", count: 5, need_content: true });
});

test("tool.search：URL 化返回 DeepSeek 原生结构", async () => {
  const fetchImpl = fetchHandler(async () => jsonResponse({ results: [] }));
  const res = await dispatch(
    httpEvent("/v1/tools/search", { headers: AUTH, body: { query: "合同 违约金" } }),
    deps(fetchImpl)
  );

  assert.equal(res.statusCode, 200);
  assert.deepEqual(JSON.parse(res.body), { results: [] });
});

test("tool.search：query 为空 / count 越界都返回 4001", async () => {
  const empty = await dispatch({ apiKey: KEY, action: "tool.search", query: "   " }, deps(fetchHandler(async () => jsonResponse({}))));
  assert.equal(empty.code, 4001);

  const badCount = await dispatch(
    { apiKey: KEY, action: "tool.search", query: "x", count: 51 },
    deps(fetchHandler(async () => jsonResponse({})))
  );
  assert.equal(badCount.code, 4001);
  assert.match(badCount.message, /count/);
});

test("tool.fetch：只接受 http/https，响应原样透传", async () => {
  const fetchImpl = fetchHandler(async () => jsonResponse({ title: "Example", content: "# Example" }));
  const res = await dispatch(
    { apiKey: KEY, action: "tool.fetch", url: "https://example.com/article" },
    deps(fetchImpl)
  );
  assert.equal(res.code, 0);
  assert.deepEqual(res.data, { title: "Example", content: "# Example", provider: "deepseek", tool: "fetch" });

  const bad = await dispatch(
    { apiKey: KEY, action: "tool.fetch", url: "file:///etc/passwd" },
    deps(fetchHandler(async () => jsonResponse({})))
  );
  assert.equal(bad.code, 4001);
});

test("tool.ocr：base64 文件按 multipart 上传，容忍前导换行", async () => {
  let form;
  let formUrl;
  const fetchImpl = fetchHandler(async (url, init) => {
    formUrl = url;
    form = init;
    return jsonResponse('\n\n{"id":"ocr-1","page_count":1,"pages":[{"index":0,"text":"合同"}]}');
  });
  const file = Buffer.from("%PDF-1.4 fake").toString("base64");
  const res = await dispatch(
    { apiKey: KEY, action: "tool.ocr", file_base64: file, file_name: "合同.pdf", purpose: "text_recognition" },
    deps(fetchImpl)
  );

  assert.equal(res.code, 0);
  assert.equal(res.data.page_count, 1);
  assert.equal(formUrl, "https://api.deepseek.com/v1/tools/ocr");
  assert.ok(Buffer.isBuffer(form.body));
  const text = form.body.toString("utf8");
  assert.match(form.headers["Content-Type"], /^multipart\/form-data; boundary=/);
  assert.match(text, /name="purpose"\r\n\r\ntext_recognition/);
  assert.match(text, /filename="合同.pdf"/);
  assert.match(text, /%PDF-1\.4 fake/);
});

test("tool.ocr：HTTP 200 但带 error 时映射成 4024", async () => {
  const fetchImpl = fetchHandler(async () =>
    jsonResponse({ error: { message: "OCR did not finish in time", code: "gateway_timeout_error" } })
  );
  const res = await dispatch(
    { apiKey: KEY, action: "tool.ocr", file_base64: Buffer.from("x").toString("base64") },
    deps(fetchImpl)
  );
  assert.equal(res.code, 4024);
  assert.match(res.message, /did not finish/);
});

test("tool.tts：callFunction 返回 base64 音频", async () => {
  const audio = Buffer.from("RIFF....WAVE");
  const fetchImpl = fetchHandler(async () => binaryResponse(audio, "audio/wav"));
  const res = await dispatch({ apiKey: KEY, action: "tool.tts", text: "你好，我是 DeepSeek。" }, deps(fetchImpl));

  assert.equal(res.code, 0);
  assert.equal(res.data.mime, "audio/wav");
  assert.equal(res.data.format, "wav");
  assert.equal(res.data.chars, 19);
  assert.equal(res.data.bytes, audio.length);
  assert.equal(res.data.audio_base64, audio.toString("base64"));
  assert.deepEqual(fetchImpl.calls[0].body, { text: "你好，我是 DeepSeek。", voice_id: "stella", format: "wav" });
});

test("tool.tts：URL 化默认直接返回音频字节", async () => {
  const audio = Buffer.from("RIFF....WAVE");
  const res = await dispatch(
    httpEvent("/v1/tools/tts", { headers: AUTH, body: { text: "测试" } }),
    deps(fetchHandler(async () => binaryResponse(audio, "audio/wav")))
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.isBase64Encoded, true);
  assert.equal(res.headers["content-type"], "audio/wav");
  assert.equal(res.body, audio.toString("base64"));
});

test("tool.tts：as=json 时 URL 化也返回结构化 base64", async () => {
  const audio = Buffer.from("abc");
  const res = await dispatch(
    httpEvent("/v1/tools/tts", { headers: AUTH, body: { text: "测试", as: "json" } }),
    deps(fetchHandler(async () => binaryResponse(audio, "audio/wav")))
  );
  assert.equal(res.isBase64Encoded, false);
  assert.equal(JSON.parse(res.body).audio_base64, audio.toString("base64"));
});

test("tool.tts：超长文本在发请求前拦下", async () => {
  const fetchImpl = fetchHandler(async () => binaryResponse(Buffer.from("x"), "audio/wav"));
  const res = await dispatch({ apiKey: KEY, action: "tool.tts", text: "汉".repeat(1600) }, deps(fetchImpl));
  assert.equal(res.code, 4001);
  assert.match(res.message, /计费字符/);
  assert.equal(fetchImpl.calls.length, 0);
});

test("tool.asr：file_url 先下载再 multipart 上传", async () => {
  const audio = Buffer.from("RIFF....WAVE");
  const fetchImpl = fetchHandler(async (url) => {
    if (url === "https://cdn.example.com/a.wav") return binaryResponse(audio, "audio/wav");
    return jsonResponse({ request_id: "r1", text: "上海今天天气怎么样？", duration_ms: 3200 });
  });

  const res = await dispatch(
    { apiKey: KEY, action: "tool.asr", file_url: "https://cdn.example.com/a.wav" },
    deps(fetchImpl)
  );

  assert.equal(res.code, 0);
  assert.equal(res.data.text, "上海今天天气怎么样？");
  assert.equal(fetchImpl.calls[0].method, "GET");
  assert.equal(fetchImpl.calls[1].url, "https://api.deepseek.com/v1/tools/asr");
  assert.ok(Buffer.isBuffer(fetchImpl.calls[1].body));
  assert.match(fetchImpl.calls[1].body.toString("utf8"), /filename="audio.wav"/);
});

test("工具：provider 未开启 tools 能力时返回 4006", async () => {
  const config = JSON.parse(JSON.stringify(REGISTRY));
  config.providers.deepseek.tools = false;
  const res = await dispatch(
    { apiKey: KEY, action: "tool.search", query: "x" },
    deps(fetchHandler(async () => jsonResponse({})), { routeConfig: config })
  );
  assert.equal(res.code, 4006);
  assert.match(res.message, /tools/);
});

test("工具：file_base64 非法直接 4001，不调上游", async () => {
  const fetchImpl = fetchHandler(async () => jsonResponse({}));
  const res = await dispatch(
    { apiKey: KEY, action: "tool.asr", file_base64: "not base64!!" },
    deps(fetchImpl)
  );
  assert.equal(res.code, 4001);
  assert.equal(fetchImpl.calls.length, 0);
});

test("tool.ocr：文件链接支持 url 别名", async () => {
  const pdf = Buffer.from("%PDF-1.4 fake");
  const fetchImpl = fetchHandler(async (url) => {
    if (url === "https://cdn.example.com/a.pdf") return binaryResponse(pdf, "application/pdf");
    return jsonResponse({ id: "ocr-2", page_count: 1, pages: [] });
  });
  const res = await dispatch(
    { apiKey: KEY, action: "tool.ocr", url: "https://cdn.example.com/a.pdf" },
    deps(fetchImpl)
  );
  assert.equal(res.code, 0);
  assert.equal(res.data.page_count, 1);
  assert.equal(fetchImpl.calls[0].method, "GET");
  assert.match(fetchImpl.calls[1].body.toString("utf8"), /filename="document.pdf"/);
});

test("工具：file_url 指向内网时拒绝，不发请求", async () => {
  const fetchImpl = fetchHandler(async () => jsonResponse({}));
  const res = await dispatch(
    { apiKey: KEY, action: "tool.asr", file_url: "http://127.0.0.1:8080/a.wav" },
    deps(fetchImpl)
  );
  assert.equal(res.code, 4001);
  assert.match(res.message, /内网/);
  assert.equal(fetchImpl.calls.length, 0);
});
