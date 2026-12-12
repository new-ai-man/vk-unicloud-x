"use strict";
/**
 * DeepSeek 工具 API：网页搜索 / 网页抓取 / OCR / 语音合成 / 语音识别
 *
 * 与 chat 不同，工具不走模型别名：端点固定为 {provider.baseUrl}/tools/*，
 * 因此按 provider 直连（默认 deepseek）。provider 需要在配置里声明
 * capabilities 含 "tools"，或用 tools: true 单独开启。
 *
 * 上游文档：
 *   https://api-docs.deepseek.com/zh-cn/guides/search
 *   https://api-docs.deepseek.com/zh-cn/guides/ocr
 *   https://api-docs.deepseek.com/zh-cn/guides/tts
 *   https://api-docs.deepseek.com/zh-cn/guides/asr
 */

const crypto = require("node:crypto");
const { GatewayError, upstreamError, upstreamMessage } = require("./errors");
const { request, readPayload, fetchJson, fetchStream } = require("./http");
const { capabilitiesOf } = require("./route");

const TOOL_PREFIX = "tool.";
const TOOL_ACTIONS = ["tool.search", "tool.fetch", "tool.ocr", "tool.tts", "tool.asr"];
const TOOL_NAMES = ["search", "fetch", "ocr", "tts", "asr"];
const DEFAULT_TOOL_PROVIDER = "deepseek";
const DEFAULT_TOOL_PATHS = {
  search: "/tools/search",
  fetch: "/tools/fetch",
  ocr: "/tools/ocr",
  tts: "/tools/tts",
  asr: "/tools/asr",
};

const OCR_PURPOSES = ["text_recognition", "rich_layout_recognition"];
const TTS_VOICES = ["stella", "tide"];
const TTS_FORMATS = ["wav", "pcm"];
const TTS_MIME = { wav: "audio/wav", pcm: "audio/pcm" };
const TTS_MAX_CHARS = 10000;
/** 默认只放行约 1500 汉字：wav 24kHz/16bit 单声道 ≈ 48KB/s，再大容易撞 URL 化 32MB 响应上限 */
const TTS_DEFAULT_CHARS = 3000;

/** 上游限制 8MiB；base64 进函数后还会再膨胀 33% */
const ASR_MAX_BYTES = 8 * 1024 * 1024;
/** 上游限制 100MiB，但 URL 化请求体上限 32MB：20MiB 文件 base64 后约 26.7MiB，留出 JSON 包装余量 */
const OCR_MAX_BYTES = 20 * 1024 * 1024;

const MIME_BY_EXT = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
  tif: "image/tiff",
  tiff: "image/tiff",
  wav: "audio/wav",
  ogg: "audio/ogg",
  opus: "audio/ogg",
};

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

function codePoints(text) {
  return Array.from(String(text)).length;
}

function billingChars(text) {
  let total = 0;
  for (const ch of String(text)) total += CJK_RE.test(ch) ? 2 : 1;
  return total;
}

function intInRange(value, min, max, fallback, name) {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new GatewayError(4001, `${name} 必须是数字`);
  const parsed = Math.trunc(n);
  if (parsed < min || parsed > max) throw new GatewayError(4001, `${name} 必须在 ${min}–${max} 之间`);
  return parsed;
}

function requireString(value, name) {
  if (typeof value !== "string" || !value.trim()) throw new GatewayError(4001, `缺少 ${name}`);
  return value;
}

function optionalBoolean(value) {
  if (value === undefined || value === null) return undefined;
  return value === true || value === "true" || value === 1 || value === "1";
}

function providerOf(event, ctx) {
  const id = String(event.provider || DEFAULT_TOOL_PROVIDER);
  const provider = ctx.config.providers[id];
  if (!provider) throw new GatewayError(4002, `未知 provider：${id}`);
  if (!provider.apiKey) throw new GatewayError(5003, `缺少环境变量 ${provider.apiKeyEnv || "API_KEY"}`);
  return provider;
}

/** 显式 tools:true / false 优先；否则看 capabilities；老配置里的 deepseek 没有 capabilities 也放行 */
function toolCapable(provider) {
  if (!provider) return false;
  if (provider.tools === false) return false;
  if (provider.tools === true) return true;
  if (capabilitiesOf(provider).includes("tools")) return true;
  return !Array.isArray(provider.capabilities) && provider.id === DEFAULT_TOOL_PROVIDER;
}

function assertToolCapable(provider) {
  if (toolCapable(provider)) return provider;
  throw new GatewayError(
    4006,
    `${provider.label || provider.id} 未开启工具能力：给该 provider 加 capabilities 里的 "tools"，或设 tools: true`
  );
}

function toolUrl(provider, name) {
  const base = String(provider.baseUrl || "").replace(/\/+$/, "");
  const paths = { ...DEFAULT_TOOL_PATHS, ...(provider.toolPaths || {}) };
  const path = String(paths[name] || DEFAULT_TOOL_PATHS[name]);
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

function toolHeaders(provider, extra) {
  return {
    Authorization: `Bearer ${provider.apiKey}`,
    ...(provider.headers || {}),
    ...(extra || {}),
  };
}

function timeoutOf(provider, ctx, minMs) {
  const wanted = Math.max(Number(provider.timeoutMs) || 0, Number(minMs) || 0);
  return ctx.budget.timeoutFor(wanted);
}

function parseBase64(value, name) {
  const text = String(value || "").trim();
  if (!text) throw new GatewayError(4001, `${name} 为空`);
  const dataUri = /^data:[^,]*;base64,(.*)$/is.exec(text);
  const raw = (dataUri ? dataUri[1] : text).replace(/\s+/g, "");
  if (!raw || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
    throw new GatewayError(4001, `${name} 不是合法 base64（可带 data:<mime>;base64, 前缀）`);
  }
  const bytes = Buffer.from(raw, "base64");
  if (!bytes.length) throw new GatewayError(4001, `${name} 解码后为空`);
  return bytes;
}

function assertHttpUrl(value, name) {
  const text = String(value || "").trim();
  if (!text) throw new GatewayError(4001, `缺少 ${name}`);
  if (text.length > 8192) throw new GatewayError(4001, `${name} 超过 8192 字符`);
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new GatewayError(4001, `${name} 不是合法 URL`);
  }
  if (!/^https?:$/.test(url.protocol)) throw new GatewayError(4001, `${name} 只支持 http/https`);
  if (url.username || url.password) throw new GatewayError(4001, `${name} 不能携带用户名或密码`);
  return url.toString();
}

function isPrivateHost(hostname) {
  const host = String(hostname || "").replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const [a, b] = host.split(".").map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (host === "::1" || host === "::") return true;
  if (/^f[cd][0-9a-f]{2}:/.test(host)) return true;
  if (/^fe80:/.test(host)) return true;
  return false;
}

async function readBytes(res) {
  if (typeof res.arrayBuffer === "function") return Buffer.from(await res.arrayBuffer());
  if (typeof res.buffer === "function") return Buffer.from(await res.buffer());
  const text = await res.text();
  return Buffer.from(text, "binary");
}

function headerOf(res, name) {
  const headers = res && res.headers;
  if (!headers) return "";
  if (typeof headers.get === "function") return headers.get(name) || "";
  return headers[name] || headers[name.toLowerCase()] || "";
}

function safeFilename(value, fallback) {
  const name = String(value || fallback || "file").replace(/["\\\r\n]/g, "_").trim();
  return (name || "file").slice(0, 120);
}

function mimeOf(filename) {
  const ext = String(filename || "").split(".").pop().toLowerCase();
  return MIME_BY_EXT[ext] || "application/octet-stream";
}

/** 文件输入：file_base64（可带 data URI）或文件链接（file_url / 别名 url）；两者只能给一个 */
async function loadFile(event, ctx, limits) {
  const maxBytes = limits.maxBytes;
  const base64 = event.file_base64 !== undefined ? event.file_base64 : event.fileBase64;
  const fileUrl = event.file_url !== undefined ? event.file_url : event.fileUrl !== undefined ? event.fileUrl : event.url;
  const hasBase64 = base64 !== undefined && base64 !== null && String(base64).trim() !== "";
  const hasUrl = fileUrl !== undefined && fileUrl !== null && String(fileUrl).trim() !== "";
  if (hasBase64 && hasUrl) throw new GatewayError(4001, "file_base64 与文件链接只能给一个");
  if (!hasBase64 && !hasUrl) throw new GatewayError(4001, "缺少文件：传 file_base64，或文件链接 file_url（别名 url）");

  let bytes;
  if (hasBase64) {
    bytes = parseBase64(base64, "file_base64");
  } else {
    const url = assertHttpUrl(fileUrl, "file_url");
    // file_url 由网关自己发起请求，默认拒绝内网地址，避免网关侧 SSRF
    if (isPrivateHost(new URL(url).hostname)) {
      throw new GatewayError(4001, "file_url 不能指向内网或本机地址；需要内网文件请先转成 file_base64");
    }
    const res = await request({ url, method: "GET", timeoutMs: timeoutOf({ timeoutMs: limits.timeoutMs }, ctx), fetchImpl: ctx.fetchImpl });
    if (!res.ok) {
      const payload = await readPayload(res);
      throw upstreamError(res.status, payload, { url });
    }
    const declared = Number(headerOf(res, "content-length"));
    if (declared > maxBytes) {
      throw new GatewayError(4001, `文件 Content-Length ${declared} 字节，超过本网关上限 ${maxBytes} 字节（${limits.label}）`);
    }
    bytes = await readBytes(res);
  }

  if (!bytes.length) throw new GatewayError(4001, "文件内容为空");
  if (bytes.length > maxBytes) {
    throw new GatewayError(4001, `文件 ${bytes.length} 字节，超过本网关上限 ${maxBytes} 字节（${limits.label}）`);
  }
  const filename = safeFilename(event.file_name || event.fileName || event.filename, limits.fallbackName);
  return { bytes, filename, mime: mimeOf(filename) };
}

function buildMultipart(fields, file) {
  const boundary = `----aiGateway${crypto.randomBytes(8).toString("hex")}`;
  const chunks = [];
  for (const [name, value] of Object.entries(fields || {})) {
    chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`, "utf8"));
  }
  chunks.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.filename}"\r\nContent-Type: ${file.mime}\r\n\r\n`,
      "utf8"
    )
  );
  chunks.push(file.bytes);
  chunks.push(Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"));
  return { body: Buffer.concat(chunks), contentType: `multipart/form-data; boundary=${boundary}` };
}

async function postMultipart(provider, name, fields, file, ctx, minMs) {
  const form = buildMultipart(fields, file);
  const url = toolUrl(provider, name);
  const res = await request({
    url,
    method: "POST",
    headers: toolHeaders(provider, { "Content-Type": form.contentType }),
    body: form.body,
    timeoutMs: timeoutOf(provider, ctx, minMs),
    fetchImpl: ctx.fetchImpl,
  });
  const payload = await readPayload(res);
  if (!res.ok) throw upstreamError(res.status, payload, { url });
  return payload;
}

async function runSearch(event, ctx) {
  const provider = assertToolCapable(providerOf(event, ctx));
  const query = requireString(event.query, "query");
  const length = codePoints(query);
  if (length > 128) throw new GatewayError(4001, "query 最多 128 个字符");

  const body = { query };
  if (event.count !== undefined) body.count = intInRange(event.count, 1, 50, 10, "count");
  if (event.need_content !== undefined) body.need_content = Boolean(optionalBoolean(event.need_content));
  if (event.ori_question !== undefined) {
    const question = requireString(event.ori_question, "ori_question");
    if (codePoints(question) > 128) throw new GatewayError(4001, "ori_question 最多 128 个字符");
    body.ori_question = question;
  }
  if (event.localization !== undefined) body.localization = String(event.localization);

  const native = await fetchJson({
    url: toolUrl(provider, "search"),
    headers: toolHeaders(provider, { "Content-Type": "application/json" }),
    body,
    timeoutMs: timeoutOf(provider, ctx),
    fetchImpl: ctx.fetchImpl,
  });
  return { provider, tool: "search", native };
}

async function runFetch(event, ctx) {
  const provider = assertToolCapable(providerOf(event, ctx));
  const url = assertHttpUrl(event.url, "url");
  const native = await fetchJson({
    url: toolUrl(provider, "fetch"),
    headers: toolHeaders(provider, { "Content-Type": "application/json" }),
    body: { url },
    timeoutMs: timeoutOf(provider, ctx),
    fetchImpl: ctx.fetchImpl,
  });
  return { provider, tool: "fetch", native };
}

async function runOcr(event, ctx) {
  const provider = assertToolCapable(providerOf(event, ctx));
  const purpose = event.purpose === undefined ? "text_recognition" : String(event.purpose);
  if (!OCR_PURPOSES.includes(purpose)) throw new GatewayError(4001, `purpose 只能是 ${OCR_PURPOSES.join(" / ")}`);

  const file = await loadFile(event, ctx, {
    maxBytes: OCR_MAX_BYTES,
    label: "OCR 文件",
    fallbackName: "document.pdf",
    timeoutMs: 90000,
  });
  const payload = await postMultipart(provider, "ocr", { purpose }, file, ctx, 90000);

  // 识别开始后上游仍返回 HTTP 200，但 body 可能是错误对象
  if (payload && payload.error) {
    const upstreamCode = String((payload.error && payload.error.code) || "");
    const code = /timeout/i.test(upstreamCode) ? 4024 : 5002;
    throw new GatewayError(code, upstreamMessage(payload) || "OCR 失败", {
      upstreamStatus: 200,
      upstreamCode,
    });
  }
  return { provider, tool: "ocr", native: payload };
}

async function runTts(event, ctx) {
  const provider = assertToolCapable(providerOf(event, ctx));
  const text = requireString(event.text, "text");
  const voiceId = event.voice_id === undefined ? "stella" : String(event.voice_id);
  if (!TTS_VOICES.includes(voiceId)) throw new GatewayError(4001, `voice_id 只能是 ${TTS_VOICES.join(" / ")}`);
  const format = event.format === undefined ? "wav" : String(event.format);
  if (!TTS_FORMATS.includes(format)) throw new GatewayError(4001, `format 只能是 ${TTS_FORMATS.join(" / ")}`);

  const chars = billingChars(text);
  const maxChars = intInRange(event.max_chars, 1, TTS_MAX_CHARS, TTS_DEFAULT_CHARS, "max_chars");
  if (chars > maxChars) {
    throw new GatewayError(
      4001,
      `文本 ${chars} 个计费字符，超过上限 ${maxChars}（汉字算 2）。长文本请分段合成，或显式传 max_chars（最大 ${TTS_MAX_CHARS}）`
    );
  }

  const body = { text, voice_id: voiceId, format };
  if (event.filter_markdown !== undefined) body.filter_markdown = Boolean(optionalBoolean(event.filter_markdown));
  if (Buffer.byteLength(JSON.stringify(body), "utf8") > 64 * 1024) {
    throw new GatewayError(4001, "TTS 请求体超过 64 KiB");
  }

  const url = toolUrl(provider, "tts");
  const res = await fetchStream({
    url,
    headers: toolHeaders(provider, { "Content-Type": "application/json" }),
    body,
    timeoutMs: timeoutOf(provider, ctx, 90000),
    fetchImpl: ctx.fetchImpl,
  });
  const buffer = await readBytes(res);
  if (!buffer.length) throw new GatewayError(5002, "TTS 返回空音频", { upstreamStatus: res.status });

  return {
    provider,
    tool: "tts",
    binary: {
      buffer,
      mime: headerOf(res, "content-type") || TTS_MIME[format],
      format,
      chars,
      filename: `speech.${format}`,
    },
  };
}

async function runAsr(event, ctx) {
  const provider = assertToolCapable(providerOf(event, ctx));
  const file = await loadFile(event, ctx, {
    maxBytes: ASR_MAX_BYTES,
    label: "ASR 音频（最大 8MiB / 120 秒）",
    fallbackName: "audio.wav",
    timeoutMs: 60000,
  });
  const native = await postMultipart(provider, "asr", {}, file, ctx, 60000);
  return { provider, tool: "asr", native };
}

const HANDLERS = { search: runSearch, fetch: runFetch, ocr: runOcr, tts: runTts, asr: runAsr };

async function runTool(name, event, ctx) {
  const handler = HANDLERS[name];
  if (!handler) throw new GatewayError(4001, `未知工具：${name}`);
  return handler(event, ctx);
}

module.exports = {
  TOOL_PREFIX,
  TOOL_ACTIONS,
  TOOL_NAMES,
  DEFAULT_TOOL_PROVIDER,
  DEFAULT_TOOL_PATHS,
  OCR_PURPOSES,
  TTS_VOICES,
  TTS_FORMATS,
  TTS_MAX_CHARS,
  TTS_DEFAULT_CHARS,
  ASR_MAX_BYTES,
  OCR_MAX_BYTES,
  billingChars,
  toolCapable,
  toolUrl,
  runTool,
  buildMultipart,
  parseBase64,
};
