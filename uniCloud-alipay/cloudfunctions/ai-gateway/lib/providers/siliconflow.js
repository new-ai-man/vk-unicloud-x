"use strict";
/** 硅基流动：OpenAI 兼容 chat/models + embeddings / rerank / images */

const { fetchJson } = require("../http");
const { authHeaders } = require("./openai-compatible");
const { createOpenAICompatible } = require("./openai-compatible");

function createSiliconFlow(provider) {
  const base = String(provider.baseUrl || "").replace(/\/+$/, "");
  const compatible = createOpenAICompatible({ provider });
  const timeoutOf = (ctx) => ctx.timeoutMs || provider.timeoutMs || ctx.config.timeoutMs;

  async function embeddings(body, ctx) {
    return fetchJson({
      url: `${base}/embeddings`,
      headers: authHeaders(provider),
      body: {
        model: body.model,
        input: body.input,
        ...(body.encoding_format ? { encoding_format: body.encoding_format } : {}),
        ...(body.dimensions ? { dimensions: body.dimensions } : {}),
      },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  async function rerank(body, ctx) {
    return fetchJson({
      url: `${base}/rerank`,
      headers: authHeaders(provider),
      body: {
        model: body.model,
        query: body.query,
        documents: body.documents,
        ...(body.top_n !== undefined ? { top_n: body.top_n } : {}),
        return_documents: body.return_documents !== false,
      },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  async function image(body, ctx) {
    return fetchJson({
      url: `${base}/images/generations`,
      headers: authHeaders(provider),
      body: {
        model: body.model,
        prompt: body.prompt,
        ...(body.image_size ? { image_size: body.image_size } : {}),
        ...(body.batch_size !== undefined ? { batch_size: body.batch_size } : body.n !== undefined ? { batch_size: body.n } : {}),
        ...(body.seed !== undefined ? { seed: body.seed } : {}),
        ...(body.num_inference_steps !== undefined ? { num_inference_steps: body.num_inference_steps } : {}),
        ...(body.guidance_scale !== undefined ? { guidance_scale: body.guidance_scale } : {}),
      },
      timeoutMs: timeoutOf(ctx),
      fetchImpl: ctx.fetchImpl,
    });
  }

  return { ...compatible, id: provider.id, embeddings, rerank, image };
}

module.exports = { createSiliconFlow };
