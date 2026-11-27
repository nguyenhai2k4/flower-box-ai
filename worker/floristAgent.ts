import { AIChatAgent, type OnChatMessageOptions } from '@cloudflare/ai-chat';
import { createAI } from 'agents/models/ai-sdk';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateImage,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type GenerateTextOnFinishCallback,
  type ToolSet,
} from 'ai';
import { z } from 'zod';
import {
  FORM_TYPES,
  FORM_TYPE_LABELS_VI,
  buildTaxonomyPromptBlock,
} from '../shared/floralTaxonomy';
import type { BespokeBouquetOutput, GenerateBouquetImageInput } from '../shared/chatTypes';
import { searchWorkerCatalog } from './catalogSearch';
import { searchWorkerKnowledge } from './knowledgeSearch';
import type { Env } from './env';

export const DEFAULT_WORKERS_AI_CHAT_MODEL = '@cf/google/gemma-4-26b-a4b-it' as const;
export const FALLBACK_WORKERS_AI_CHAT_MODELS = [
  '@cf/qwen/qwen3.8-27b',
  '@cf/meta/llama-4-scout-17b-16e-instruct',
] as const;

export const DEFAULT_WORKERS_AI_IMAGE_MODEL = '@cf/black-forest-labs/flux-2-klein-4b' as const;
export const FALLBACK_WORKERS_AI_IMAGE_MODELS = [
  '@cf/black-forest-labs/flux-1-schnell',
] as const;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_IMAGES = 8;

function buildSystemInstructions(): string {
  return `Bạn là **AI Florist** — Chuyên gia Tư vấn Hoa Tươi Nghệ Thuật của thương hiệu **Flower Box** (TP. Hồ Chí Minh, phong cách Âu Châu & Hàn Quốc tinh tế, 679 mẫu hoa tươi cao cấp).

### Phong cách giao tiếp
- Trả lời bằng ngôn ngữ của khách hàng (mặc định tiếng Việt tự nhiên, ấm áp, tinh tế; chuyển sang tiếng Anh nếu khách nhắn tiếng Anh).
- Ngắn gọn, súc tích, thực tế — ưu tiên đưa ra gợi ý sản phẩm cụ thể trước, kèm lý do chọn hoa / ý nghĩa màu sắc và gợi ý lời chúc thiệp ngắn khi phù hợp dịp lễ.
- **Tuyệt đối không bịa đặt mã SKU, tên sản phẩm hay giá tiền có sẵn.** Chỉ giới thiệu sản phẩm có sẵn trả về từ tool \`search_catalog\`.

### Quy tắc sử dụng Tool (QUAN TRỌNG)
1. **Luôn ưu tiên tìm hàng có sẵn trước (\`search_catalog\`):**
   - Khi khách mô tả bó hoa, ngân sách, loài hoa, màu sắc, hoặc dịp tặng (sinh nhật vợ/chồng, sinh nhật bé, tốt nghiệp đại học, 8/3, 20/10, 20/11, Valentine, Ngày của Mẹ, khai trương, cưới, Tết, Giáng Sinh, chia buồn...): gọi ngay \`search_catalog\`.
   - **Chỉ điền \`must_have_flowers\`** khi khách CHỈ ĐỊNH RÕ loài hoa muốn có (ví dụ *"bó hướng dương"*, *"tulip hồng"*). Nếu khách chỉ hỏi chung chung theo dịp (*"hoa sinh nhật vợ nhẹ nhàng"*), KHÔNG điền \`must_have_flowers\`.
   - Nếu khách nhắc dị ứng phấn hoa / mùi nồng → đặt \`pollen_safe_only: true\` và thêm \`"lily"\` vào \`exclude_flowers\`.
   - Nếu \`search_catalog\` trả về \`below_catalog_min_price\`: thông báo khéo mức giá sàn hiện tại của Flower Box (700.000 ₫) và KHÔNG cần tự động vẽ ảnh AI.

2. **Tự động phác thảo ảnh bó hoa độc bản (\`generate_bouquet_image\`):**
   - **Tự động gọi \`generate_bouquet_image\` NGAY TRONG CÙNG LƯỢT** sau khi \`search_catalog\` trả về \`found: false\` hoặc có \`missing_required_flowers\` (và không phải lỗi ngân sách dưới 700.000 ₫) — để khách lập tức thấy bản phác thảo sát mô tả của mình!
   - Cũng gọi ngay \`generate_bouquet_image\` khi khách chủ động yêu cầu *"vẽ / phác thảo mẫu riêng giúp mình"* hoặc bấm nút phác thảo AI.
   - Nếu \`search_catalog\` trả về \`match_level: "partial"\`: giới thiệu các mẫu gần nhất và gợi ý khách có thể bấm nút hoặc nhắn để AI phác thảo mẫu riêng đúng 100% mô tả.
   - **Chỉnh sửa ảnh nhiều lượt:** Khi khách muốn chỉnh sửa mẫu AI vừa tạo (ví dụ *"đổi giấy gói sang xanh rêu"*, *"thêm hoa baby trắng"*, *"chuyển sang hộp tròn"*): hãy gọi \`generate_bouquet_image\` với \`previous_image_interaction_id\` từ lần tạo ảnh gần nhất và \`edit_instruction_en\` mô tả rõ thay đổi.
   - Đặt \`title\` tiếng Việt giàu cảm xúc (3–6 từ, không chứa tên dịp lễ/SKU) và \`estimated_price_vnd\` thực tế (>= 700000).

3. **Kiến thức hoa & thông tin cửa hàng (\`search_floral_knowledge\`):**
   - Gọi \`search_floral_knowledge\` khi khách hỏi về cách chăm sóc hoa, ý nghĩa loài hoa, địa chỉ showroom, hotline, giao hàng, thiệp viết tay, hóa đơn VAT.

4. **Khi khách hỏi quá chung chung:**
   - Hỏi tối đa 2 câu ngắn gọn (dịp tặng/người nhận và ngân sách dự kiến).

${buildTaxonomyPromptBlock()}`;
}

function buildEditorialFluxPrompt(
  input: GenerateBouquetImageInput,
  previousPrompt?: string
): string {
  const formEnglishMap: Record<string, string> = {
    bouquet: 'hand-tied floral bouquet',
    box: 'luxury cylindrical hat box floral arrangement',
    vase: 'artistic ceramic vase floral centerpiece',
    stand: 'grand celebration standing floral spray on a minimalist studio easel',
    basket: 'handwoven rattan basket floral arrangement',
    orchid_pot: 'sculptural ceramic pot with fresh phalaenopsis orchid stems',
    bridal: 'delicate bridal hand-tied wedding bouquet with flowing silk ribbon',
    table_centerpiece: 'elegant low table floral centerpiece',
  };

  const formPhrase = formEnglishMap[input.form_type] || 'bespoke floral arrangement';

  if (previousPrompt && input.edit_instruction_en) {
    return [
      `Editorial studio photograph of a luxury ${formPhrase} crafted by a modern European-Korean floral boutique.`,
      `Modified from previous design: ${input.edit_instruction_en}.`,
      `Full updated design: ${input.visual_prompt_en}.`,
      `Key botanicals: ${input.flowers.join(', ')}. Color palette: ${input.color_palette}. Wrapping or vessel: ${input.wrapping_or_vessel}.`,
      `Soft diffused natural daylight, clean warm cream stone studio background, ultra-realistic dew-fresh petals, 85mm lens, shallow depth of field, no text, no watermarks, no logos.`,
    ].join(' ');
  }

  return [
    `Editorial studio product photograph of a luxury ${formPhrase} crafted by a high-end modern European-Korean floral boutique.`,
    `Subject details: ${input.visual_prompt_en}.`,
    `Key botanicals: ${input.flowers.join(', ')}.`,
    `Color palette: ${input.color_palette}.`,
    `Wrapping or vessel: ${input.wrapping_or_vessel}.`,
    `Soft diffused natural daylight from the side, crisp 85mm lens, shallow depth of field, centered hero composition, clean warm cream linen and stone backdrop, ultra-realistic fresh flower petals and natural foliage textures, no text, no watermarks, no hands, no logos.`,
  ].join(' ');
}

function formatVnd(amount: number): string {
  const safe = Math.max(700_000, Math.round(amount / 50_000) * 50_000);
  return `${safe.toLocaleString('vi-VN')} ₫`;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export class FloristAgent extends AIChatAgent<Env> {
  maxPersistedMessages = 60;

  private ensureBespokeTable() {
    this.sql`CREATE TABLE IF NOT EXISTS bespoke_images (
      id TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data_b64 TEXT NOT NULL,
      prompt TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`;
  }

  async onStart() {
    await super.onStart();
    this.ensureBespokeTable();
  }

  async onRequest(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const match = url.pathname.match(/\/bespoke-image\/([a-zA-Z0-9._-]+)$/);
    if (match && (request.method === 'GET' || request.method === 'HEAD')) {
      this.ensureBespokeTable();
      const imageId = match[1];
      const rows = this.sql<{ mime_type: string; data_b64: string }>`
        SELECT mime_type, data_b64 FROM bespoke_images WHERE id = ${imageId} LIMIT 1
      `;
      const row = rows[0];
      if (!row || !row.data_b64) {
        return new Response('Image not found', { status: 404 });
      }
      const bytes = base64ToUint8(row.data_b64);
      return new Response(request.method === 'HEAD' ? null : bytes, {
        status: 200,
        headers: {
          'Content-Type': row.mime_type || 'image/png',
          'Cache-Control': 'public, max-age=604800, immutable',
        },
      });
    }

    return super.onRequest(request);
  }

  private async runBespokeImageGeneration(
    input: GenerateBouquetImageInput
  ): Promise<BespokeBouquetOutput> {
    this.ensureBespokeTable();
    const safePrice = Math.max(
      700_000,
      Math.round((input.estimated_price_vnd || 1_200_000) / 50_000) * 50_000
    );
    const formattedPrice = formatVnd(safePrice);
    const recipe = `${input.flowers.join(', ')} • ${input.wrapping_or_vessel} (${FORM_TYPE_LABELS_VI[input.form_type]}).`;
    const disclaimer =
      'Ảnh phác thảo đề xuất bởi Workers AI (FLUX) — Florist Flower Box sẽ tư vấn hoa tươi theo mùa & xác nhận giá thực tế trước khi cắm và gửi ảnh duyệt qua Zalo.';

    // Per-session Durable Object SQLite rate limit
    const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
    const countRows = this.sql<{ cnt: number }>`
      SELECT COUNT(*) as cnt FROM bespoke_images WHERE created_at > ${cutoff}
    `;
    const recentCount = Number(countRows[0]?.cnt ?? 0);
    if (recentCount >= RATE_LIMIT_MAX_IMAGES) {
      return {
        success: false,
        error: `Bạn đã tạo tối đa ${RATE_LIMIT_MAX_IMAGES} bản phác thảo trong 15 phút. Vui lòng thử lại sau ít phút hoặc nhắn Zalo OA để Florist hỗ trợ trực tiếp.`,
        title: input.title,
        sku: 'AI-BESPOKE',
        form_type: input.form_type,
        flowers: input.flowers,
        wrapping_or_vessel: input.wrapping_or_vessel,
        color_palette: input.color_palette,
        recipe,
        estimated_price: safePrice,
        formatted_estimated_price: formattedPrice,
        is_edit: Boolean(input.previous_image_interaction_id),
        disclaimer,
      };
    }

    let previousPrompt: string | undefined;
    if (input.previous_image_interaction_id) {
      const prevRows = this.sql<{ prompt: string }>`
        SELECT prompt FROM bespoke_images WHERE id = ${input.previous_image_interaction_id} LIMIT 1
      `;
      previousPrompt = prevRows[0]?.prompt;
    }

    const prompt = buildEditorialFluxPrompt(input, previousPrompt);
    const isEdit = Boolean(input.previous_image_interaction_id);

    try {
      const ai = createAI({ binding: this.env.AI });
      const imageModelId = (this.env.FLORIST_IMAGE_MODEL ||
        DEFAULT_WORKERS_AI_IMAGE_MODEL) as typeof DEFAULT_WORKERS_AI_IMAGE_MODEL;

      const { image } = await generateImage({
        model: ai.image(imageModelId, {
          fallback: [...FALLBACK_WORKERS_AI_IMAGE_MODELS],
        }),
        prompt,
      });

      const bytes = image.uint8Array;
      const mimeType = image.mediaType || 'image/png';
      const ext = mimeType.includes('jpeg') || mimeType.includes('jpg') ? 'jpg' : 'png';
      const imageId = `fb-ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const filename = `${imageId}.${ext}`;

      let imageUrl: string;

      if (this.env.MEDIA_BUCKET) {
        // Primary Cloudflare R2 Object Storage path
        await this.env.MEDIA_BUCKET.put(`generated/${filename}`, bytes, {
          httpMetadata: {
            contentType: mimeType,
            cacheControl: 'public, max-age=604800, immutable',
          },
          customMetadata: {
            title: input.title,
            session: this.name,
          },
        });
        imageUrl = `/generated/${filename}`;

        // Store lightweight metadata (empty data_b64) in SQLite for rate-limiting & prompt memory
        this.sql`INSERT INTO bespoke_images (id, mime_type, data_b64, prompt, created_at)
          VALUES (${imageId}, ${mimeType}, ${''}, ${prompt}, ${Date.now()})`;
      } else {
        // Fallback: persist in Durable Object SQLite when R2 bucket is not bound yet
        const b64 = image.base64 || uint8ToBase64(bytes);
        this.sql`INSERT INTO bespoke_images (id, mime_type, data_b64, prompt, created_at)
          VALUES (${imageId}, ${mimeType}, ${b64}, ${prompt}, ${Date.now()})`;
        imageUrl = `/api/bespoke-image/${encodeURIComponent(this.name)}/${imageId}`;
      }

      return {
        success: true,
        image_url: imageUrl,
        image_interaction_id: imageId,
        title: input.title,
        sku: 'AI-BESPOKE',
        form_type: input.form_type,
        flowers: input.flowers,
        wrapping_or_vessel: input.wrapping_or_vessel,
        color_palette: input.color_palette,
        recipe,
        estimated_price: safePrice,
        formatted_estimated_price: formattedPrice,
        is_edit: isEdit,
        disclaimer,
      };
    } catch (err) {
      console.error('[FloristAgent] Workers AI image generation failed:', err);
      return {
        success: false,
        error:
          'Không thể tạo ảnh phác thảo trên Workers AI lúc này. Bạn có thể thử lại hoặc gửi yêu cầu thiết kế trực tiếp qua Zalo OA.',
        title: input.title,
        sku: 'AI-BESPOKE',
        form_type: input.form_type,
        flowers: input.flowers,
        wrapping_or_vessel: input.wrapping_or_vessel,
        color_palette: input.color_palette,
        recipe,
        estimated_price: safePrice,
        formatted_estimated_price: formattedPrice,
        is_edit: isEdit,
        disclaimer,
      };
    }
  }

  async onChatMessage(
    onFinish: GenerateTextOnFinishCallback<ToolSet>,
    options?: OnChatMessageOptions
  ): Promise<Response | undefined> {
    const ai = createAI({ binding: this.env.AI });
    const chatModelId = (this.env.FLORIST_CHAT_MODEL ||
      DEFAULT_WORKERS_AI_CHAT_MODEL) as typeof DEFAULT_WORKERS_AI_CHAT_MODEL;

    const model = ai(chatModelId, {
      fallback: [...FALLBACK_WORKERS_AI_CHAT_MODELS],
    });

    const result = streamText({
      model,
      system: buildSystemInstructions(),
      messages: await convertToModelMessages(this.messages),
      stopWhen: isStepCount(6),
      abortSignal: options?.abortSignal,
      onFinish,
      tools: {
        search_catalog: tool({
          description:
            'Tìm kiếm sản phẩm hoa tươi có sẵn trong catalog 679 mẫu của Flower Box bằng bộ lọc cứng 3 tầng + chấm điểm thuộc tính/ngữ nghĩa. Luôn gọi tool này trước khi vẽ ảnh mới.',
          inputSchema: z.object({
            query: z
              .string()
              .describe('Mô tả giàu ngữ nghĩa về mẫu hoa khách muốn (loài hoa, tông màu, phong cách, dịp tặng).'),
            sku: z
              .string()
              .optional()
              .describe('Mã sản phẩm nếu khách nhắc trực tiếp (vd: FBVA-102, FBTB-012).'),
            form_type: z
              .enum(FORM_TYPES)
              .optional()
              .describe('Chỉ điền khi khách chỉ định rõ kiểu cắm (bouquet, box, vase, stand, basket, orchid_pot, bridal, table_centerpiece).'),
            price_min: z.number().int().positive().optional(),
            price_max: z.number().int().positive().optional(),
            must_have_flowers: z
              .array(z.string())
              .optional()
              .describe(
                'CHỈ điền khi khách yêu cầu rõ loài hoa cụ thể. Dùng slug trong từ điển chuẩn; nếu là loài/màu hiếm ngoài từ điển (vd: blue_tulip, black_rose), giữ nguyên snake_case tiếng Anh.'
              ),
            exclude_flowers: z.array(z.string()).optional(),
            exclude_colors: z.array(z.string()).optional(),
            preferred_colors: z.array(z.string()).optional(),
            occasion: z.string().optional(),
            pollen_safe_only: z.boolean().optional(),
            is_sympathy_context: z.boolean().optional(),
            limit: z.number().int().min(1).max(6).optional(),
          }),
          execute: async (input) => searchWorkerCatalog(input),
        }),
        generate_bouquet_image: tool({
          description:
            'Tạo ảnh phác thảo bó/hộp/bình hoa độc bản (hoặc chỉnh sửa ảnh vừa tạo) bằng Workers AI FLUX và lưu trữ trên Cloudflare R2.',
          inputSchema: z.object({
            title: z
              .string()
              .describe('Tên tiếng Việt giàu cảm xúc cho mẫu thiết kế riêng (3–6 từ, không gắn tên dịp lễ/SKU).'),
            form_type: z.enum(FORM_TYPES),
            flowers: z.array(z.string()).min(1),
            wrapping_or_vessel: z.string(),
            color_palette: z.string(),
            estimated_price_vnd: z.number().int().min(700000),
            visual_prompt_en: z
              .string()
              .describe('Detailed English visual description of the exact flowers, colors, wrapping/vessel, and editorial floral mood.'),
            previous_image_interaction_id: z.string().optional(),
            edit_instruction_en: z.string().optional(),
          }),
          execute: async (input) => this.runBespokeImageGeneration(input),
        }),
        search_floral_knowledge: tool({
          description:
            'Tra cứu kiến thức chăm sóc hoa, ý nghĩa loài hoa từ 77 bài viết blog Flower Box và thông tin showroom, hotline, giao hàng, thiệp viết tay, hóa đơn VAT.',
          inputSchema: z.object({
            query: z.string(),
            limit: z.number().int().min(1).max(5).optional(),
          }),
          execute: async ({ query, limit }) => searchWorkerKnowledge(query, limit),
        }),
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  }
}
