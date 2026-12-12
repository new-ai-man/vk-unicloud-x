"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { collectModels, clearModelCache } = require("../lib/models");
const { health } = require("../lib/health");
const { createConfig } = require("../lib/config");
const { jsonResponse, fetchHandler } = require("./helpers");

const ENV = {
  AI_GATEWAY_KEY: "gw",
  OPENCODE_API_KEY: "sk-opencode",
  COMMANDCODE_API_KEY: "user_cc",
  DEEPSEEK_API_KEY: "{{SECRET_gl7b3xq9}}",
  SILICONFLOW_API_KEY: "sk-siliconflow",
};

function ctx(fetchImpl) {
  return { config: createConfig(ENV, { fileEnv: {}, routeConfig: require("./registry") }), fetchImpl, now: () => 0 };
}

const CATALOG = {
  "opencode.ai": { data: [{ id: "glm-5.3" }] },
  "commandcode.ai": { data: [{ id: "deepseek/deepseek-v4-flash" }] },
  "api.deepseek.com": { data: [{ id: "deepseek-chat" }] },
  "api.siliconflow.cn": { data: [{ id: "Qwen/Qwen3-32B" }] },
};

function catalogFetch(overrides = {}) {
  return fetchHandler((url) => {
    for (const [host, body] of Object.entries({ ...CATALOG, ...overrides })) {
      if (url.includes(host)) return body instanceof Error ? Promise.reject(body) : jsonResponse(body);
    }
    throw new Error(`未预期的模型地址：${url}`);
  });
}

test("聚合四家模型并加 provider 前缀", async () => {
  clearModelCache();
  const res = await collectModels(ctx(catalogFetch()));
  assert.equal(res.errors.length, 0);
  assert.equal(res.models.length, 4);
  assert.deepEqual(
    res.models.map((m) => m.id).sort(),
    ["commandcode/deepseek/deepseek-v4-flash", "deepseek/deepseek-chat", "opencode/glm-5.3", "siliconflow/Qwen/Qwen3-32B"].sort(),
  );
  assert.ok(res.models.find((m) => m.provider === "siliconflow").capabilities.includes("rerank"));
});

test("模型列表进程内缓存，第二次不再请求", async () => {
  clearModelCache();
  const fetchImpl = catalogFetch();
  const context = ctx(fetchImpl);
  await collectModels(context);
  const first = fetchImpl.calls.length;
  await collectModels(context);
  assert.equal(fetchImpl.calls.length, first);
  await collectModels(context, { force: true });
  assert.equal(fetchImpl.calls.length, first + 4);
});

test("单家失败不影响其他家，错误逐家返回", async () => {
  clearModelCache();
  const res2 = await collectModels(
    ctx(
      fetchHandler((url) => {
        if (url.includes("api.deepseek.com")) return jsonResponse({ error: { message: "down" } }, { status: 500 });
        for (const [host, body] of Object.entries(CATALOG)) if (url.includes(host)) return jsonResponse(body);
        throw new Error(url);
      }),
    ),
  );
  assert.equal(res2.errors.length, 1);
  assert.equal(res2.errors[0].provider, "deepseek");
  assert.equal(res2.models.length, 3);
});

test("未配置 key 的 provider 标为 unconfigured 且不请求", async () => {
  clearModelCache();
  const fetchImpl = catalogFetch();
  const env = { ...ENV, DEEPSEEK_API_KEY: "" };
  const res = await collectModels({ config: createConfig(env, { fileEnv: {} }), fetchImpl, now: () => 0 });
  const deepseek = res.providers.find((p) => p.provider === "deepseek");
  assert.equal(deepseek.configured, false);
  assert.equal(deepseek.ok, false);
  assert.ok(!fetchImpl.calls.some((c) => c.url.includes("api.deepseek.com")));
});

test("health 汇总为 ok / degraded / down", async () => {
  clearModelCache();
  const ok = await health(ctx(catalogFetch()));
  assert.equal(ok.status, "ok");

  clearModelCache();
  const degraded = await health(
    ctx(
      fetchHandler((url) => {
        if (url.includes("api.deepseek.com")) return jsonResponse({ error: { message: "down" } }, { status: 500 });
        for (const [host, body] of Object.entries(CATALOG)) if (url.includes(host)) return jsonResponse(body);
        throw new Error(url);
      }),
    ),
  );
  assert.equal(degraded.status, "degraded");

  clearModelCache();
  const down = await health(
    ctx(
      fetchHandler((url) => {
        throw new Error(`network ${url}`);
      }),
    ),
  );
  assert.equal(down.status, "down");
});
