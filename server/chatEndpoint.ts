import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  createAgentUIStreamResponse,
  createUIMessageStream,
  createUIMessageStreamResponse,
  pipeAgentUIStreamToResponse,
  pipeUIMessageStreamToResponse,
  type UIMessage,
} from 'ai';
import { createFloristAgent, DEFAULT_CHAT_MODEL } from './floristAgent';
import { searchCatalog } from './catalogSearch';
import { searchFloralKnowledge } from './knowledgeSearch';
import {
  FLOWER_TAXONOMY,
  stripVietnameseDiacritics,
  type FormType,
} from '../shared/floralTaxonomy';
import type { SearchCatalogFilters } from '../shared/chatTypes';

const loadedEnvMtimes = new Map<string, number>();

function syncLocalEnv(rootDir: string): void {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.resolve(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const mtimeMs = fs.statSync(filePath).mtimeMs;
      if (loadedEnvMtimes.get(filePath) === mtimeMs) continue;
      loadedEnvMtimes.set(filePath, mtimeMs);

      const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
      const lines = raw.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        if (key && val) {
          process.env[key] = val;
        }
      }
    } catch {
      // ignore unreadable env files
    }
  }
}

function getApiKey(rootDir: string): string | undefined {
  syncLocalEnv(rootDir);
  const key =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim();
  return key || undefined;
}

function extractLatestUserText(messages: unknown[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i] as Partial<UIMessage> & { content?: string };
    if (msg?.role !== 'user') continue;
    if (Array.isArray(msg.parts)) {
      const text = msg.parts
        .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
        .map((p) => p.text)
        .join(' ')
        .trim();
      if (text) return text;
    }
    if (typeof msg.content === 'string' && msg.content.trim()) {
      return msg.content.trim();
    }
  }
  return '';
}

/**
 * Lightweight heuristic filter parser used ONLY when no Gemini API key is configured,
 * so developers can preview the end-to-end chat UI and 3-tier pre-filtering locally.
 */
function parseFallbackFilters(text: string): SearchCatalogFilters {
  const norm = stripVietnameseDiacritics(text);
  const filters: SearchCatalogFilters = { query: text, limit: 4 };

  // Extract budget hints like "duoi 1.5 trieu", "1tr5", "800k", "2 cu"
  const milMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*(?:trieu|tr|cu|m)\b/);
  const trHalfMatch = norm.match(/(\d+)\s*(?:tr|trieu)\s*(\d)/);
  const kMatch = norm.match(/(\d{3,4})\s*k\b/);

  let parsedBudget: number | undefined;
  if (trHalfMatch) {
    parsedBudget = Number(trHalfMatch[1]) * 1_000_000 + Number(trHalfMatch[2]) * 100_000;
  } else if (milMatch) {
    parsedBudget = Math.round(Number(milMatch[1].replace(',', '.')) * 1_000_000);
  } else if (kMatch) {
    parsedBudget = Number(kMatch[1]) * 1_000;
  }

  if (parsedBudget) {
    if (/\b(duoi|toi da|khong qua|under|max|<=)\b/.test(norm)) {
      filters.price_max = parsedBudget;
    } else if (/\b(tren|tu|min|>=)\b/.test(norm)) {
      filters.price_min = parsedBudget;
    } else {
      filters.price_min = Math.round(parsedBudget * 0.8);
      filters.price_max = Math.round(parsedBudget * 1.2);
    }
  }

  const formHints: Array<[FormType, RegExp]> = [
    ['bridal', /\b(hoa cuoi|co dau)\b/],
    ['orchid_pot', /\b(lan ho diep|chau lan|ho diep)\b/],
    ['stand', /\b(ke hoa|ke khai truong|ke chuc mung|ke chia buon)\b/],
    ['box', /\b(hop hoa|hop qua|hop da)\b/],
    ['vase', /\b(binh hoa|lo hoa)\b/],
    ['basket', /\b(gio hoa)\b/],
    ['bouquet', /\b(bo hoa|bo )\b/],
  ];
  for (const [formType, regex] of formHints) {
    if (regex.test(norm)) {
      filters.form_type = formType;
      break;
    }
  }

  if (/\b(di ung|phan hoa|mui nong)\b/.test(norm)) {
    filters.pollen_safe_only = true;
    filters.exclude_flowers = ['lily'];
  }
  if (/\b(chia buon|vieng|dam tang|tang le)\b/.test(norm)) {
    filters.is_sympathy_context = true;
  }

  // Extract explicit flower requests in local fallback mode too
  const matchedFlowers: string[] = [];
  for (const [slug, aliases] of Object.entries(FLOWER_TAXONOMY)) {
    const isExcluded = filters.exclude_flowers?.includes(slug);
    if (isExcluded) continue;
    if (
      aliases.some((alias) => {
        const normAlias = stripVietnameseDiacritics(alias);
        return normAlias.length >= 4 && norm.includes(normAlias);
      })
    ) {
      matchedFlowers.push(slug);
    }
  }
  if (matchedFlowers.length > 0) {
    filters.must_have_flowers = Array.from(new Set(matchedFlowers));
  }

  return filters;
}

function createLocalPreviewStream(messages: unknown[], rootDir: string) {
  const userText = extractLatestUserText(messages);
  const norm = stripVietnameseDiacritics(userText);
  const isKnowledgeOnly =
    /\b(showroom|dia chi|hotline|giao hang|cham soc|bao quan|y nghia|vat)\b/.test(norm) &&
    !/\b(mua|tim|bo hoa|hop hoa|binh hoa|ke hoa|sinh nhat|tot nghiep|khai truong|valentine|trieu|tr|k)\b/.test(norm);

  return createUIMessageStream({
    execute: async ({ writer }) => {
      const textId = `txt-${Date.now()}`;
      if (isKnowledgeOnly) {
        const callId = `call-kb-${Date.now()}`;
        const input = { query: userText, limit: 3 };
        writer.write({
          type: 'tool-input-available',
          toolCallId: callId,
          toolName: 'search_floral_knowledge',
          input,
        });
        const output = searchFloralKnowledge(userText, { limit: 3, rootDir });
        writer.write({
          type: 'tool-output-available',
          toolCallId: callId,
          output,
        });

        const reply = [
          'Đây là thông tin liên quan từ cẩm nang Tri Thức Hoa & hệ thống showroom Flower Box (74E Hai Bà Trưng & 88 Đinh Tiên Hoàng, Q.1 — Hotline: 028 666 00 707).',
          '',
          '💡 *Đang chạy ở chế độ tìm kiếm cục bộ (chưa cấu hình `GOOGLE_GENERATIVE_AI_API_KEY` trong `.env`). Thêm API key để bật tư vấn hội thoại đầy đủ bằng Gemini 4 Hydrogen.*',
        ].join('\n');

        writer.write({ type: 'text-start', id: textId });
        writer.write({ type: 'text-delta', id: textId, delta: reply });
        writer.write({ type: 'text-end', id: textId });
        return;
      }

      const callId = `call-cat-${Date.now()}`;
      const filters = parseFallbackFilters(userText || 'hoa tươi đẹp');
      writer.write({
        type: 'tool-input-available',
        toolCallId: callId,
        toolName: 'search_catalog',
        input: filters,
      });

      const result = await searchCatalog(filters, { rootDir });
      writer.write({
        type: 'tool-output-available',
        toolCallId: callId,
        output: result,
      });

      let reply: string;
      if (result.below_catalog_min_price) {
        reply = `Hiện các mẫu hoa thiết kế sẵn của Flower Box có mức giá từ **${result.below_catalog_min_price.toLocaleString('vi-VN')} ₫** trở lên. Bạn có thể tham khảo các mẫu từ mức này hoặc nhắn Zalo OA (028 666 00 707) để florist phối bó mini theo ngân sách riêng nhé!`;
      } else if (result.products.length > 0) {
        reply = `Mình đã lọc trong **679 mẫu hoa Flower Box** và tìm thấy **${result.products.length} gợi ý phù hợp nhất** cho yêu cầu *"${userText}"* (tổng ${result.total_candidates_after_filter} mẫu đạt điều kiện lọc cứng). Bạn có thể bấm **+ Giỏ hoa** ngay trên từng thẻ sản phẩm nhé!`;
      } else {
        reply = `Hiện chưa có mẫu có sẵn khớp chính xác 100% mô tả *"${userText}"*. Bạn có thể bấm nút **Đặt Thiết Kế Riêng Qua Zalo OA** bên trên để florist thiết kế độc bản theo đúng yêu cầu nhé!`;
      }

      reply +=
        '\n\n💡 *Đang chạy ở chế độ tìm kiếm cục bộ vì chưa cấu hình `GOOGLE_GENERATIVE_AI_API_KEY` trong `.env`. Hãy thêm API key để kích hoạt tư vấn AI hội thoại đầy đủ bằng Gemini 4 Hydrogen.*';

      writer.write({ type: 'text-start', id: textId });
      writer.write({ type: 'text-delta', id: textId, delta: reply });
      writer.write({ type: 'text-end', id: textId });
    },
  });
}

/**
 * Web-standard Fetch handler (for Cloudflare Workers, Vercel Functions, Edge runtimes).
 */
export async function handleChatRequest(
  request: Request,
  options?: { rootDir?: string; apiKey?: string; modelId?: string }
): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { messages?: unknown[] };
  try {
    body = (await request.json()) as { messages?: unknown[] };
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Missing messages array' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const rootDir = options?.rootDir ?? process.cwd();
  const apiKey = options?.apiKey ?? getApiKey(rootDir);

  if (!apiKey) {
    return createUIMessageStreamResponse({
      stream: createLocalPreviewStream(messages, rootDir),
    });
  }

  const clientKey =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'web-client';

  const agent = createFloristAgent({
    apiKey,
    modelId: options?.modelId || process.env.FLORIST_AI_MODEL || DEFAULT_CHAT_MODEL,
    rootDir,
    clientKey,
  });

  return createAgentUIStreamResponse({
    agent,
    uiMessages: messages,
    abortSignal: request.signal,
  });
}

function readNodeRequestBody(req: IncomingMessage, maxBytes = 1_048_576): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/**
 * Node.js HTTP / Vite middleware handler for `/api/chat`.
 */
export async function handleNodeChatRequest(
  req: IncomingMessage,
  res: ServerResponse,
  options?: { rootDir?: string }
): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const rootDir = options?.rootDir ?? process.cwd();
  let messages: unknown[] = [];

  try {
    const raw = await readNodeRequestBody(req);
    const parsed = JSON.parse(raw) as { messages?: unknown[] };
    messages = Array.isArray(parsed.messages) ? parsed.messages : [];
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid JSON request body' }));
    return;
  }

  if (messages.length === 0) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Missing messages array' }));
    return;
  }

  const abortController = new AbortController();
  req.on('close', () => {
    if (!res.writableEnded) abortController.abort();
  });

  const apiKey = getApiKey(rootDir);

  try {
    if (!apiKey) {
      pipeUIMessageStreamToResponse({
        response: res,
        stream: createLocalPreviewStream(messages, rootDir),
      });
      return;
    }

    const forwarded = req.headers['x-forwarded-for'];
    const clientKey =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'local-client';

    const agent = createFloristAgent({
      apiKey,
      modelId: process.env.FLORIST_AI_MODEL || DEFAULT_CHAT_MODEL,
      rootDir,
      clientKey,
    });

    await pipeAgentUIStreamToResponse({
      response: res,
      agent,
      uiMessages: messages,
      abortSignal: abortController.signal,
    });
  } catch (err) {
    console.error('[api/chat] Stream error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: 'Không thể kết nối tới AI Florist lúc này. Vui lòng thử lại sau giây lát.',
        })
      );
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}
