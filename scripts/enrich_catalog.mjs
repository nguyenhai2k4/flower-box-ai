/**
 * Offline Catalog Vision Enrichment & Multimodal Embedding Pipeline.
 *
 * Inspects real product photos in `backup/products/` using:
 * 1. `gemini-4-hydrogen` (structured JSON visual tagging + unique emotional boutique titles)
 * 2. `gemini-embedding-2` (768-dim multimodal image + text embeddings)
 *
 * Usage:
 *   node scripts/enrich_catalog.mjs --limit=36 --stratified --concurrency=4
 *   node scripts/enrich_catalog.mjs --concurrency=6 --sync-products
 *   node scripts/enrich_catalog.mjs --fix-duplicates --sync-products
 *   node scripts/enrich_catalog.mjs --force
 *
 * Resumable: saves checkpoint every 10 items and retries transient API errors automatically.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function loadDotEnv() {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.join(ROOT, filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key && val && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function parseArgs(argv) {
  const opts = {
    limit: Infinity,
    concurrency: 5,
    force: false,
    skipEmbeddings: false,
    syncProducts: false,
    stratified: false,
    fixDuplicates: false,
  };
  for (const arg of argv) {
    if (arg.startsWith('--limit=')) opts.limit = Number(arg.slice('--limit='.length)) || Infinity;
    else if (arg.startsWith('--concurrency=')) opts.concurrency = Math.max(1, Number(arg.slice('--concurrency='.length)) || 5);
    else if (arg === '--force') opts.force = true;
    else if (arg === '--skip-embeddings') opts.skipEmbeddings = true;
    else if (arg === '--sync-products') opts.syncProducts = true;
    else if (arg === '--stratified') opts.stratified = true;
    else if (arg === '--fix-duplicates') opts.fixDuplicates = true;
  }
  return opts;
}

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const SLUG_ALIAS_FIXES = {
  spirea: 'spiraea',
  stock_flower: 'stock',
  ornamental_cabbage: 'ornamental_kale',
  babys_breath: 'baby_breath',
  gypsophila: 'baby_breath',
  chamomile: 'tana_daisy',
  statice: 'limonium',
};

function normalizeFlowerTags(tags) {
  if (!Array.isArray(tags)) return [];
  const cleaned = tags
    .map((t) =>
      String(t)
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, '_')
        .replace(/[^a-z0-9_]/g, '')
    )
    .filter(Boolean)
    .map((t) => SLUG_ALIAS_FIXES[t] || t);
  return Array.from(new Set(cleaned));
}

const VISION_SYSTEM_PROMPT = `Bạn là Giám đốc Sáng tạo của tiệm hoa cao cấp Flower Box (phong cách Âu Châu & Hàn Quốc tinh tế).
Hãy quan sát THẬT KỸ ảnh sản phẩm hoa tươi và trả về DUY NHẤT một JSON hợp lệ (không bọc markdown) với các trường:
{
  "emotional_title": string,
  "form_type": "bouquet" | "box" | "vase" | "stand" | "basket" | "orchid_pot" | "bridal" | "table_centerpiece",
  "tone_polarity": "celebration" | "romantic" | "elegant" | "sympathy",
  "pollen_safe": boolean,
  "flower_tags": string[],
  "color_tags": string[],
  "occasion_tags": string[],
  "style_tags": string[],
  "visual_description": string
}

Quy tắc bắt buộc:
- emotional_title: Đặt 1 cái tên tiếng Việt GIÀU CẢM XÚC, độc bản, sang trọng (3–7 từ, ví dụ "Bó Hoa Nắng Sớm Ban Mai", "Hộp Hoa Sương Hồng Lụa", "Bình Hoa Khúc Ca Bình Minh", "Chậu Lan Ngọc Trai Thanh Nhã").
  + TUYỆT ĐỐI KHÔNG đưa tên dịp lễ/sự kiện (không ghi 8/3, 20/10, 20/11, Tết, Valentine, Bế giảng, Ngày của Mẹ, Khai trương, Chúc mừng, Giáng sinh, Noel) và KHÔNG đưa mã SKU vào emotional_title.
  + KHÔNG dùng tên của một loài hoa khác làm từ ẩn dụ (vd không ghi "Cát Tường", "Mẫu Đơn", "Lan", "Hồng" nếu ảnh không thật sự có loài hoa đó).
  + Ngoại lệ duy nhất: nếu là kệ hoa chia buồn thì dùng tên trang trọng, thanh tịnh như "Kệ Hoa Tĩnh Lặng Tiễn Biệt".
  + Sáng tạo từ vựng phong phú (ánh sáng, thiên nhiên, âm nhạc, mùa, chất liệu lụa/ngọc/sương...) để KHÔNG TRÙNG với các tên đã dùng được liệt kê trong tin nhắn.
- flower_tags: LIỆT KÊ ĐẦY ĐỦ các loài hoa NHÌN THẤY THẬT SỰ trong ảnh. Ưu tiên dùng đúng slug snake_case chuẩn: rose, ecuador_rose, tulip, peony, sunflower, phalaenopsis_orchid, cymbidium_orchid, mokara_orchid, oncidium_orchid, dendrobium_orchid, hydrangea, tana_daisy, chrysanthemum, daisy, baby_breath, lily, calla_lily, carnation, delphinium, stock, snapdragon, ranunculus, lavender, iris, cosmos, protea, allium, gerbera, lisianthus, anthurium, bird_of_paradise, heliconia, red_ginger, craspedia, eryngium, spiraea, limonium, astilbe, cotton_flower, lotus, winterberry, pussy_willow, forsythia, cherry_blossom, apricot_blossom, poinsettia, pine, eucalyptus, ruscus, waxflower, agapanthus, begonia. Nếu có loài hoa thật ngoài danh sách, tự đặt slug tiếng Anh snake_case chính xác.
- color_tags dùng slug chuẩn: pastel_pink, hot_pink, red, white, cream, yellow, orange, purple, blue, green, mixed_pastel, mixed_bright.
- occasion_tags: chọn TẤT CẢ các dịp phù hợp với thẩm mỹ & kiểu dáng từ: birthday_spouse, birthday_child, birthday_general, graduation, grand_opening, anniversary, valentine, womens_day_8_3, vn_womens_day_20_10, mothers_day, teachers_day_20_11, wedding, tet, christmas, corporate_event, sympathy, apology_or_love, self_gift.
- pollen_safe = false nếu ảnh có hoa ly (lily) rõ rệt, ngược lại true.
- visual_description: 2 câu tiếng Việt giàu chi tiết mô tả loài hoa nhìn thấy trong ảnh, bảng màu, chất liệu giấy gói/bình/hộp và cảm giác tổng thể.`;

function resolveProductImageFile(imageUrlPath) {
  if (!imageUrlPath || !imageUrlPath.startsWith('/products/')) return null;
  const rel = imageUrlPath.slice('/products/'.length);
  const abs = path.resolve(ROOT, 'backup', 'products', rel);
  return fs.existsSync(abs) ? abs : null;
}

function normalizeTitleKey(title) {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

const DISAMBIGUATION_SUFFIXES = [
  'Thanh Tao',
  'Tinh Khôi',
  'Dịu Êm',
  'Ngát Hương',
  'Sắc Son',
  'An Nhiên',
  'Kiêu Sa',
  'Rạng Rỡ',
  'Mộng Mơ',
  'Êm Ái',
  'Thuần Khiết',
  'Thơ Mộng',
  'Tỏa Sáng',
  'Hài Hòa',
  'Vương Vấn',
  'Ngọt Lành',
];

function ensureUniqueTitle(candidate, usedTitlesSet, productId) {
  const clean = candidate.trim().replace(/\s+/g, ' ');
  const key = normalizeTitleKey(clean);
  if (!usedTitlesSet.has(key)) {
    usedTitlesSet.add(key);
    return clean;
  }

  for (let offset = 0; offset < DISAMBIGUATION_SUFFIXES.length; offset++) {
    const suffix = DISAMBIGUATION_SUFFIXES[(productId + offset) % DISAMBIGUATION_SUFFIXES.length];
    if (normalizeTitleKey(clean).includes(normalizeTitleKey(suffix))) continue;
    const alt = `${clean} • ${suffix}`;
    const altKey = normalizeTitleKey(alt);
    if (!usedTitlesSet.has(altKey)) {
      usedTitlesSet.add(altKey);
      return alt;
    }
  }

  const fallback = `${clean} (Bản ${productId})`;
  usedTitlesSet.add(normalizeTitleKey(fallback));
  return fallback;
}

async function withRetry(fn, retries = 3) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      const delayMs = 1500 * Math.pow(2, attempt) + Math.floor(Math.random() * 500);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

function extractJsonObject(rawText) {
  const stripped = rawText.trim().replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
  try {
    return JSON.parse(stripped);
  } catch {
    const firstBrace = stripped.indexOf('{');
    const lastBrace = stripped.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(stripped.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse JSON from Vision response');
  }
}

async function enrichSingleProduct(ai, item, opts, usedTitlesByForm, globalUsedTitles) {
  const imgFile = resolveProductImageFile(item.image);
  if (!imgFile) {
    console.warn(`  [skip] Missing local image for ${item.sku}: ${item.image}`);
    return item;
  }

  const ext = path.extname(imgFile).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] || 'image/jpeg';
  const base64 = fs.readFileSync(imgFile).toString('base64');

  const recentFormTitles = (usedTitlesByForm.get(item.form_type) || []).slice(-35);
  const avoidBlock =
    recentFormTitles.length > 0
      ? `\nCác tên đã dùng trong nhóm này (TUYỆT ĐỐI KHÔNG đặt trùng): ${recentFormTitles.join(' | ')}`
      : '';

  // 1. Vision Tagging + Emotional Naming via Interactions API v1 (`gemini-4-hydrogen`)
  const parsed = await withRetry(async () => {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      system_instruction: VISION_SYSTEM_PROMPT,
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: `Sản phẩm gốc: "${item.original_title || item.title}" | Mã: ${item.sku} | Danh mục: ${item.category_name} | Giá: ${item.formatted_price}.${avoidBlock}\nHãy phân tích ảnh sản phẩm này và đặt emotional_title thật sáng tạo, khác biệt.`,
            },
            {
              type: 'image',
              data: base64,
              mime_type: mimeType,
            },
          ],
        },
      ],
    });
    return extractJsonObject(interaction.output_text || '');
  });

  const rawEmotionalTitle =
    typeof parsed.emotional_title === 'string' && parsed.emotional_title.trim().length >= 4
      ? parsed.emotional_title.trim()
      : item.title;

  const uniqueTitle = ensureUniqueTitle(rawEmotionalTitle, globalUsedTitles, item.id);
  const nextFormType = parsed.form_type || item.form_type;
  if (!usedTitlesByForm.has(nextFormType)) usedTitlesByForm.set(nextFormType, []);
  usedTitlesByForm.get(nextFormType).push(uniqueTitle);

  const normalizedFlowers = normalizeFlowerTags(parsed.flower_tags);

  const updated = {
    ...item,
    original_title: item.original_title || item.title,
    title: uniqueTitle,
    form_type: nextFormType,
    tone_polarity: parsed.tone_polarity || item.tone_polarity,
    pollen_safe:
      typeof parsed.pollen_safe === 'boolean'
        ? parsed.pollen_safe && !normalizedFlowers.includes('lily')
        : !normalizedFlowers.includes('lily'),
    flower_tags: normalizedFlowers.length > 0 ? normalizedFlowers : item.flower_tags,
    color_tags: Array.isArray(parsed.color_tags) ? parsed.color_tags : item.color_tags,
    occasion_tags: Array.isArray(parsed.occasion_tags) ? parsed.occasion_tags : item.occasion_tags,
    style_tags: Array.isArray(parsed.style_tags) ? parsed.style_tags : item.style_tags,
    visual_description: parsed.visual_description || item.visual_description,
    enrichment_source: 'vision',
  };

  // 2. Multimodal Image + Caption Embedding via `gemini-embedding-2` (768 dims)
  if (!opts.skipEmbeddings) {
    const values = await withRetry(async () => {
      const embedResp = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${updated.title} (${updated.sku}). ${updated.visual_description} Flowers: ${updated.flower_tags.join(', ')}. Colors: ${updated.color_tags.join(', ')}. Occasions: ${updated.occasion_tags.join(', ')}.`,
              },
              {
                inlineData: {
                  mimeType,
                  data: base64,
                },
              },
            ],
          },
        ],
        config: {
          outputDimensionality: 768,
          taskType: 'RETRIEVAL_DOCUMENT',
        },
      });
      return embedResp?.embeddings?.[0]?.values;
    });

    if (Array.isArray(values) && values.length > 0) {
      updated.embedding = values.map((v) => Number(v.toFixed(5)));
    }
  }

  return updated;
}

function syncTitlesToProductsJson(indexData) {
  const productsPath = path.join(ROOT, 'src', 'data', 'products.json');
  const productsFile = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  const titleById = new Map(
    indexData.products
      .filter((p) => p.enrichment_source === 'vision')
      .map((p) => [p.id, p.title])
  );
  let synced = 0;
  productsFile.products = productsFile.products.map((p) => {
    const nextTitle = titleById.get(p.id);
    if (nextTitle && nextTitle !== p.title) {
      synced++;
      return { ...p, title: nextTitle };
    }
    return p;
  });
  fs.writeFileSync(productsPath, JSON.stringify(productsFile, null, 2), 'utf8');
  console.log(`Synced ${synced} emotional boutique titles into src/data/products.json`);
}

async function main() {
  loadDotEnv();
  const opts = parseArgs(process.argv.slice(2));
  const apiKey =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_API_KEY ||
    process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error(
      'Missing API key. Set GOOGLE_GENERATIVE_AI_API_KEY (or GEMINI_API_KEY) in .env before running enrichment.'
    );
    process.exit(1);
  }

  const indexPath = path.join(ROOT, 'server', 'data', 'catalog_index.json');
  if (!fs.existsSync(indexPath)) {
    console.error('catalog_index.json not found. Run `npm run catalog:baseline` first.');
    process.exit(1);
  }

  const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const ai = new GoogleGenAI({ apiKey });

  // Clean existing flower_tags aliases + detect any previously duplicated vision titles
  const seenVisionTitles = new Set();
  const duplicateIds = new Set();
  for (const p of indexData.products) {
    if (Array.isArray(p.flower_tags)) {
      p.flower_tags = normalizeFlowerTags(p.flower_tags);
    }
    if (p.enrichment_source === 'vision') {
      const k = normalizeTitleKey(p.title);
      // Flag prior duplicate OR legacy FBVA-102 metaphorical "Cát Tường" without lisianthus
      const badMetaphor =
        p.sku === 'FBVA-102' && k.includes('cát tường') && !p.flower_tags.includes('lisianthus');
      if (seenVisionTitles.has(k) || badMetaphor) {
        duplicateIds.add(p.id);
      } else {
        seenVisionTitles.add(k);
      }
    }
  }

  const globalUsedTitles = new Set();
  const usedTitlesByForm = new Map();
  for (const p of indexData.products) {
    if (p.enrichment_source === 'vision' && !duplicateIds.has(p.id)) {
      globalUsedTitles.add(normalizeTitleKey(p.title));
      if (!usedTitlesByForm.has(p.form_type)) usedTitlesByForm.set(p.form_type, []);
      usedTitlesByForm.get(p.form_type).push(p.title);
    }
  }

  const eligible = indexData.products
    .map((item, idx) => ({ item, idx }))
    .filter(
      ({ item }) =>
        opts.force ||
        (opts.fixDuplicates && duplicateIds.has(item.id)) ||
        duplicateIds.has(item.id) ||
        item.enrichment_source !== 'vision' ||
        (!opts.skipEmbeddings && !item.embedding)
    );

  let targets;
  if (opts.stratified && Number.isFinite(opts.limit)) {
    const queues = new Map();
    for (const entry of eligible) {
      const cat = entry.item.category_slug || 'other';
      if (!queues.has(cat)) queues.set(cat, []);
      queues.get(cat).push(entry);
    }
    targets = [];
    while (targets.length < opts.limit) {
      let pickedAny = false;
      for (const q of queues.values()) {
        if (q.length > 0 && targets.length < opts.limit) {
          targets.push(q.shift());
          pickedAny = true;
        }
      }
      if (!pickedAny) break;
    }
  } else {
    targets = eligible.slice(0, opts.limit);
  }

  console.log(
    `Found ${targets.length} products to enrich (duplicatesToFix=${duplicateIds.size}, concurrency=${opts.concurrency}, embeddings=${!opts.skipEmbeddings})`
  );

  let completed = 0;
  let failed = 0;
  let processedSinceSave = 0;
  const startedAt = Date.now();

  const saveCheckpoint = () => {
    const visionCount = indexData.products.filter((p) => p.enrichment_source === 'vision').length;
    const hasEmbeddings = indexData.products.some(
      (p) => Array.isArray(p.embedding) && p.embedding.length > 0
    );
    indexData.generated_at = new Date().toISOString();
    indexData.vision_enriched_count = visionCount;
    indexData.embedding_model = hasEmbeddings ? 'gemini-embedding-2' : null;
    indexData.embedding_dimensions = hasEmbeddings ? 768 : null;
    fs.writeFileSync(indexPath, JSON.stringify(indexData, null, 2), 'utf8');
  };

  let nextIndex = 0;
  const workerCount = Math.min(opts.concurrency, targets.length);

  const worker = async () => {
    while (true) {
      const current = nextIndex++;
      if (current >= targets.length) break;
      const { item, idx } = targets[current];
      try {
        const enriched = await enrichSingleProduct(
          ai,
          item,
          opts,
          usedTitlesByForm,
          globalUsedTitles
        );
        indexData.products[idx] = enriched;
        completed++;
        processedSinceSave++;
        const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
        console.log(
          `  [${completed}/${targets.length} | ${elapsedSec}s] ${item.sku} => "${enriched.title}" (${enriched.form_type}) | ${enriched.flower_tags.join(', ')}`
        );
        if (processedSinceSave >= 15) {
          processedSinceSave = 0;
          saveCheckpoint();
        }
      } catch (err) {
        failed++;
        console.error(`  [error] ${item.sku}:`, err?.message || err);
      }
    }
  };

  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  saveCheckpoint();
  console.log(
    `Done! Enriched: ${completed}, Failed: ${failed}, Total vision-enriched: ${indexData.vision_enriched_count}/${indexData.products.length}`
  );

  if (opts.syncProducts) {
    syncTitlesToProductsJson(indexData);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
