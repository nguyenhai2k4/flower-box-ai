import { ToolLoopAgent, isStepCount, tool, type InferAgentUIMessage } from 'ai';
import { createGoogle } from '@ai-sdk/google';
import { z } from 'zod';
import {
  FORM_TYPES,
  buildTaxonomyPromptBlock,
} from '../shared/floralTaxonomy';
import { searchCatalog } from './catalogSearch';
import { searchFloralKnowledge } from './knowledgeSearch';
import { generateBespokeBouquetImage } from './bespokeImageGenerator';

export const DEFAULT_CHAT_MODEL = 'gemini-4-hydrogen';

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
   - Nếu \`search_catalog\` trả về \`below_catalog_min_price\`: thông báo khéo mức giá sàn hiện tại của Flower Box (700.000 ₫) và KHÔNG cần tự động vẽ ảnh AI (trừ khi khách yêu cầu rõ).

2. **Tự động phác thảo ảnh bó hoa độc bản (\`generate_bouquet_image\`):**
   - **Tự động gọi \`generate_bouquet_image\` NGAY TRONG CÙNG LƯỢT** sau khi \`search_catalog\` trả về \`found: false\` hoặc có \`missing_required_flowers\` (và không phải lỗi ngân sách dưới 700.000 ₫) — để khách lập tức thấy hình ảnh phác thảo sát mô tả của mình!
   - Cũng gọi ngay \`generate_bouquet_image\` khi khách chủ động yêu cầu *"vẽ / phác thảo mẫu riêng giúp mình"* hoặc bấm nút phác thảo AI.
   - Nếu \`search_catalog\` trả về \`match_level: "partial"\` (có mẫu gần giống nhưng chưa khớp 100%): giới thiệu các mẫu gần nhất và gợi ý khách có thể bấm nút hoặc nhắn để AI phác thảo mẫu riêng đúng 100% mô tả.
   - **Chỉnh sửa ảnh nhiều lượt (Conversational Editing):** Khi khách muốn chỉnh sửa mẫu AI vừa tạo (ví dụ *"đổi giấy gói sang màu xanh rêu"*, *"thêm hoa cúc tana"*, *"chuyển thành hộp tròn"*): hãy gọi \`generate_bouquet_image\` và truyền **chính xác \`previous_image_interaction_id\`** từ kết quả \`generate_bouquet_image\` gần nhất cùng \`edit_instruction_en\` mô tả rõ phần thay đổi.
   - Đặt \`title\` tiếng Việt giàu cảm xúc (3–6 từ, không chứa tên dịp lễ/SKU) và \`estimated_price_vnd\` thực tế (từ 700.000 ₫ trở lên, phù hợp loài hoa & kích thước).
   - Sau khi tạo ảnh xong, mô tả ngắn gọn công thức hoa, ý nghĩa tông màu và nhắc nhẹ rằng ảnh là bản phác thảo AI — Florist Flower Box sẽ xác nhận hoa theo mùa & gửi ảnh thật duyệt trước khi giao.

3. **Kiến thức hoa & thông tin cửa hàng (\`search_floral_knowledge\`):**
   - Gọi \`search_floral_knowledge\` khi khách hỏi về cách chăm sóc hoa, ý nghĩa loài hoa, địa chỉ showroom, hotline, giao hàng, thiệp viết tay, hóa đơn VAT.

4. **Khi khách hỏi quá chung chung** (ví dụ chỉ nhắn *"tư vấn giúp mình"*):
   - Hỏi tối đa 2 câu ngắn gọn (dịp tặng/người nhận và ngân sách dự kiến).

${buildTaxonomyPromptBlock()}`;
}

export function createFloristAgent(options: {
  apiKey: string;
  modelId?: string;
  rootDir?: string;
  clientKey?: string;
}) {
  const google = createGoogle({ apiKey: options.apiKey });
  const modelId = options.modelId || DEFAULT_CHAT_MODEL;

  return new ToolLoopAgent({
    model: google(modelId),
    instructions: buildSystemInstructions(),
    stopWhen: isStepCount(6),
    tools: {
      search_catalog: tool({
        description:
          'Tìm kiếm sản phẩm hoa tươi có sẵn trong catalog 679 mẫu của Flower Box bằng bộ lọc cứng 3 tầng + tìm kiếm vector đa phương thức. Luôn gọi tool này trước khi quyết định vẽ ảnh mới.',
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
            .describe('Chỉ điền khi khách chỉ định rõ kiểu cắm (bó, hộp, bình, kệ, giỏ, chậu lan, hoa cưới...).'),
          price_min: z
            .number()
            .int()
            .positive()
            .optional()
            .describe('Ngân sách tối thiểu (VND). Nếu khách nói "tầm 1tr5", đặt khoảng 1250000.'),
          price_max: z
            .number()
            .int()
            .positive()
            .optional()
            .describe('Ngân sách tối đa (VND). Nếu khách nói "dưới 1 triệu", đặt 1000000.'),
          must_have_flowers: z
            .array(z.string())
            .optional()
            .describe(
              'CHỈ điền khi khách yêu cầu rõ phải có loài hoa cụ thể. Dùng slug trong từ điển chuẩn; nếu là loài/màu hiếm ngoài từ điển (vd: blue_tulip, black_rose), giữ nguyên snake_case tiếng Anh.'
            ),
          exclude_flowers: z
            .array(z.string())
            .optional()
            .describe('Các loài hoa khách không thích hoặc dị ứng (vd: ["lily"]).'),
          exclude_colors: z
            .array(z.string())
            .optional()
            .describe('Màu sắc khách yêu cầu tránh (vd: ["white", "red"]).'),
          preferred_colors: z
            .array(z.string())
            .optional()
            .describe('Tông màu ưu tiên (dùng slug trong bảng màu chuẩn).'),
          occasion: z
            .string()
            .optional()
            .describe('Dịp tặng (dùng slug trong bảng dịp tặng chuẩn, vd: birthday_spouse, graduation, mothers_day).'),
          pollen_safe_only: z
            .boolean()
            .optional()
            .describe('true nếu khách bị dị ứng phấn hoa hoặc nhạy cảm mùi nồng.'),
          is_sympathy_context: z
            .boolean()
            .optional()
            .describe('true CHỈ KHI khách tìm hoa chia buồn / đám tang.'),
          limit: z
            .number()
            .int()
            .min(1)
            .max(6)
            .optional()
            .describe('Số sản phẩm tối đa muốn lấy (mặc định 4).'),
        }),
        execute: async (input) => {
          return searchCatalog(input, {
            apiKey: options.apiKey,
            rootDir: options.rootDir,
          });
        },
      }),
      generate_bouquet_image: tool({
        description:
          'Tạo ảnh phác thảo bó/hộp/bình hoa độc bản (hoặc chỉnh sửa ảnh vừa tạo) bằng Nano Banana 2.1 theo đúng mô tả của khách hàng khi kho chưa có mẫu khớp hoặc khách muốn thiết kế riêng.',
        inputSchema: z.object({
          title: z
            .string()
            .describe('Tên tiếng Việt giàu cảm xúc cho mẫu thiết kế riêng (3–6 từ, không gắn tên dịp lễ/SKU, vd: "Bó Hoa Mây Lam Đêm Huyền").'),
          form_type: z
            .enum(FORM_TYPES)
            .describe('Kiểu dáng tác phẩm hoa (bouquet, box, vase, stand, basket, orchid_pot, bridal, table_centerpiece).'),
          flowers: z
            .array(z.string())
            .min(1)
            .describe('Danh sách các loài hoa & lá phụ tiếng Việt để hiển thị công thức (vd: ["Tulip xanh dương", "Hồng nhung đen", "Lá bạc khuynh diệp"]).'),
          wrapping_or_vessel: z
            .string()
            .describe('Chất liệu giấy gói / hộp / bình và ruy băng tiếng Việt (vd: "Giấy lụa mờ 2 lớp tông kem sữa & ruy băng lụa xanh rêu").'),
          color_palette: z
            .string()
            .describe('Mô tả bảng màu chủ đạo (vd: "Xanh dương pastel, trắng kem, điểm bạc dịu nhẹ").'),
          estimated_price_vnd: z
            .number()
            .int()
            .min(700000)
            .describe('Mức giá ước tính hợp lý bằng VND (>= 700000, làm tròn theo 50.000đ).'),
          visual_prompt_en: z
            .string()
            .describe('Detailed English visual description of the exact flowers, arrangement shape, colors, wrapping/vessel, and mood for editorial floral photography.'),
          previous_image_interaction_id: z
            .string()
            .optional()
            .describe('Truyền chính xác image_interaction_id của bản phác thảo trước đó KHI khách yêu cầu chỉnh sửa mẫu vừa tạo.'),
          edit_instruction_en: z
            .string()
            .optional()
            .describe('Clear English edit instruction describing only what to change from the previous generated bouquet image.'),
        }),
        execute: async (input) => {
          return generateBespokeBouquetImage(input, {
            apiKey: options.apiKey,
            rootDir: options.rootDir,
            clientKey: options.clientKey,
          });
        },
      }),
      search_floral_knowledge: tool({
        description:
          'Tra cứu kiến thức chăm sóc hoa, ý nghĩa loài hoa từ 77 bài viết blog Flower Box và thông tin showroom, hotline, chính sách giao hàng, thiệp viết tay, hóa đơn VAT.',
        inputSchema: z.object({
          query: z
            .string()
            .describe('Từ khóa hoặc câu hỏi cần tra cứu về chăm sóc hoa, ý nghĩa hoa, hoặc thông tin cửa hàng.'),
          limit: z.number().int().min(1).max(5).optional(),
        }),
        execute: async ({ query, limit }) => {
          return searchFloralKnowledge(query, {
            limit,
            rootDir: options.rootDir,
          });
        },
      }),
    },
  });
}

export type FloristAgent = ReturnType<typeof createFloristAgent>;
export type FloristAgentUIMessage = InferAgentUIMessage<FloristAgent>;
