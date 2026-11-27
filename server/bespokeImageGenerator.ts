import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import type { BespokeBouquetOutput, GenerateBouquetImageInput } from '../shared/chatTypes';
import { FORM_TYPE_LABELS_VI } from '../shared/floralTaxonomy';

export const DEFAULT_IMAGE_MODEL = 'gemini-nano-banana-2.1';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 8;
const generationHistoryByClient = new Map<string, number[]>();

function checkImageRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const prev = generationHistoryByClient.get(clientKey) || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000);
    generationHistoryByClient.set(clientKey, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  generationHistoryByClient.set(clientKey, recent);
  return { allowed: true };
}

function formatVnd(amount: number): string {
  const safe = Math.max(700_000, Math.round(amount / 50_000) * 50_000);
  return `${safe.toLocaleString('vi-VN')} ₫`;
}

function buildEditorialPrompt(input: GenerateBouquetImageInput): string {
  const formEnglishMap: Record<string, string> = {
    bouquet: 'hand-tied floral bouquet',
    box: 'luxury cylindrical or square hat box floral arrangement',
    vase: 'artistic ceramic or glass vase floral centerpiece',
    stand: 'grand celebration standing floral spray on a minimalist studio easel',
    basket: 'handwoven rattan basket floral arrangement',
    orchid_pot: 'sculptural ceramic pot with fresh phalaenopsis orchid stems',
    bridal: 'delicate bridal hand-tied wedding bouquet with flowing silk ribbon',
    table_centerpiece: 'elegant low table floral centerpiece for an upscale event',
  };

  const formPhrase = formEnglishMap[input.form_type] || 'bespoke floral arrangement';

  if (input.previous_image_interaction_id && input.edit_instruction_en) {
    return [
      `Edit the previous Flower Box floral arrangement image carefully according to this customer request: ${input.edit_instruction_en}.`,
      `Keep the same clean editorial boutique photography style, natural soft studio lighting, realistic fresh petals and foliage, neutral warm cream linen/stone backdrop, no text, no watermarks, no logos.`,
      `Updated composition reference: ${input.visual_prompt_en}.`,
    ].join(' ');
  }

  return [
    `Editorial studio product photograph of a luxury ${formPhrase} crafted by a high-end modern European-Korean floral boutique.`,
    `Subject details: ${input.visual_prompt_en}.`,
    `Key botanicals: ${input.flowers.join(', ')}.`,
    `Color palette: ${input.color_palette}.`,
    `Wrapping or vessel: ${input.wrapping_or_vessel}.`,
    `Photography direction: crisp 85mm lens, soft diffused natural daylight from the side, shallow depth of field, centered hero composition with breathing room around the arrangement, clean warm cream/porcelain stone backdrop, ultra-realistic dew-fresh flower petals and natural foliage textures. No text, no price tags, no watermarks, no hands, no logos.`,
  ].join(' ');
}

function mimeToExt(mimeType?: string): string {
  if (!mimeType) return '.png';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return '.jpg';
  if (mimeType.includes('webp')) return '.webp';
  return '.png';
}

export async function generateBespokeBouquetImage(
  input: GenerateBouquetImageInput,
  options: {
    apiKey: string;
    rootDir?: string;
    clientKey?: string;
    imageModelId?: string;
  }
): Promise<BespokeBouquetOutput> {
  const safePrice = Math.max(700_000, Math.round((input.estimated_price_vnd || 1_200_000) / 50_000) * 50_000);
  const formattedPrice = formatVnd(safePrice);
  const recipe = `${input.flowers.join(', ')} • ${input.wrapping_or_vessel} (${FORM_TYPE_LABELS_VI[input.form_type]}).`;
  const disclaimer =
    'Ảnh phác thảo đề xuất bởi AI — Florist Flower Box sẽ tư vấn hoa tươi theo mùa & xác nhận giá thực tế trước khi cắm và gửi ảnh duyệt qua Zalo.';

  const clientKey = options.clientKey || 'default';
  const rate = checkImageRateLimit(clientKey);
  if (!rate.allowed) {
    return {
      success: false,
      error: `Bạn đã tạo tối đa ${RATE_LIMIT_MAX_REQUESTS} bản phác thảo trong 15 phút. Vui lòng thử lại sau khoảng ${Math.ceil((rate.retryAfterSec ?? 60) / 60)} phút hoặc nhắn Zalo OA để Florist hỗ trợ trực tiếp.`,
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

  const ai = new GoogleGenAI({ apiKey: options.apiKey, apiVersion: 'v1beta' });
  const modelId = options.imageModelId || process.env.FLORIST_IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
  const prompt = buildEditorialPrompt(input);
  const isEdit = Boolean(input.previous_image_interaction_id);

  try {
    const interaction = await ai.interactions.create({
      model: modelId,
      input: prompt,
      ...(input.previous_image_interaction_id
        ? { previous_interaction_id: input.previous_image_interaction_id }
        : {}),
      response_modalities: ['image'],
      generation_config: {
        image_config: {
          aspect_ratio: '3:4',
          image_size: '1K',
        },
      },
    });

    const outImage = interaction.output_image;
    if (!outImage?.data) {
      return {
        success: false,
        error: 'Hệ thống phác thảo ảnh chưa trả về hình ảnh hợp lệ. Bạn có thể thử mô tả lại hoặc đặt thiết kế trực tiếp qua Zalo OA.',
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

    const rootDir = options.rootDir ?? process.cwd();
    const outDir = path.resolve(rootDir, 'server', 'data', 'generated');
    fs.mkdirSync(outDir, { recursive: true });

    const ext = mimeToExt(outImage.mime_type);
    const filename = `fb-ai-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
    const filePath = path.join(outDir, filename);
    fs.writeFileSync(filePath, Buffer.from(outImage.data, 'base64'));

    const publicBase = (process.env.GENERATED_MEDIA_BASE_URL || '').trim().replace(/\/+$/, '');
    const imageUrl = publicBase ? `${publicBase}/generated/${filename}` : `/generated/${filename}`;

    return {
      success: true,
      image_url: imageUrl,
      image_interaction_id: interaction.id,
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
    console.error('[bespokeImageGenerator] Generation failed:', err);
    return {
      success: false,
      error: 'Không thể tạo ảnh phác thảo lúc này. Bạn có thể thử lại sau giây lát hoặc gửi mô tả trực tiếp qua Zalo OA.',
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
