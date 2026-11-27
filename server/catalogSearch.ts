import fs from 'node:fs';
import path from 'node:path';
import { cosineSimilarity, embed } from 'ai';
import { createGoogle } from '@ai-sdk/google';
import {
  COLOR_TAXONOMY,
  FLOWER_TAXONOMY,
  FORM_TYPE_LABELS_VI,
  OCCASION_TAXONOMY,
  sanitizeTag,
  stripVietnameseDiacritics,
} from '../shared/floralTaxonomy';
import type {
  CatalogIndexFile,
  CatalogMatchLevel,
  CatalogProductMatch,
  EnrichedProduct,
  SearchCatalogFilters,
  SearchCatalogOutput,
} from '../shared/chatTypes';

interface PreFilterResult {
  candidates: EnrichedProduct[];
  exactSkuMatch: boolean;
  relaxedFields: Array<'price' | 'form_type'>;
  belowCatalogMinPrice?: number;
  missingRequiredFlowers?: string[];
}

let cachedIndex: { mtimeMs: number; data: CatalogIndexFile } | null = null;

export function loadCatalogIndex(rootDir = process.cwd()): CatalogIndexFile {
  const indexPath = path.resolve(rootDir, 'server', 'data', 'catalog_index.json');
  const stats = fs.statSync(indexPath);
  if (cachedIndex && cachedIndex.mtimeMs === stats.mtimeMs) {
    return cachedIndex.data;
  }
  const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as CatalogIndexFile;
  cachedIndex = { mtimeMs: stats.mtimeMs, data: parsed };
  return parsed;
}

function sanitizeTagList(list?: string[]): string[] {
  if (!list || list.length === 0) return [];
  return Array.from(new Set(list.map(sanitizeTag).filter(Boolean)));
}

function normalizePrice(value?: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return undefined;
  // Guard against unit slip like 1500 meaning 1,500,000 VND
  if (value >= 100 && value < 20000) {
    return Math.round(value * 1000);
  }
  return Math.round(value);
}

/**
 * 3-Tier Deterministic Structured Pre-Filtering:
 * - Shortcut: Exact SKU lookup
 * - Tier 1 (Strict Hard Filters): stock, sympathy safety, pollen allergy, excluded flowers/colors
 * - Tier 2A (Required Flowers): never silently dropped — signals bespoke AI generation if missing
 * - Tier 2B (Progressive Relaxation): strict form+price -> price +/-15% -> relaxed form + price +/-15%
 */
export function preFilterCatalog(
  catalog: EnrichedProduct[],
  rawFilters: SearchCatalogFilters
): PreFilterResult {
  const mustHaveFlowers = sanitizeTagList(rawFilters.must_have_flowers);
  const excludeFlowers = sanitizeTagList(rawFilters.exclude_flowers);
  const excludeColors = sanitizeTagList(rawFilters.exclude_colors);

  let priceMin = normalizePrice(rawFilters.price_min);
  let priceMax = normalizePrice(rawFilters.price_max);
  if (priceMin && priceMax && priceMin > priceMax) {
    [priceMin, priceMax] = [priceMax, priceMin];
  }

  // 0. Exact SKU shortcut (explicit parameter or detected inside query)
  const skuCandidate =
    rawFilters.sku ||
    rawFilters.query.match(/\b(?:FB|CF)[A-Z]{2}[-\s]?\d{2,4}\b/i)?.[0];

  if (skuCandidate) {
    const target = skuCandidate.replace(/[\s-]/g, '').toLowerCase();
    const exact = catalog.filter(
      (p) => p.sku.replace(/[\s-]/g, '').toLowerCase() === target
    );
    if (exact.length > 0) {
      return { candidates: exact, exactSkuMatch: true, relaxedFields: [] };
    }
  }

  // 1. Tier 1: Strict Hard Filters (NEVER relaxed)
  const safePool = catalog.filter((p) => {
    if (p.in_stock === false) return false;
    if (!rawFilters.is_sympathy_context && p.tone_polarity === 'sympathy') return false;
    if (rawFilters.is_sympathy_context && p.tone_polarity !== 'sympathy') return false;
    if (rawFilters.pollen_safe_only && !p.pollen_safe) return false;

    if (excludeFlowers.length > 0 && excludeFlowers.some((f) => p.flower_tags.includes(f))) {
      return false;
    }
    if (excludeColors.length > 0 && excludeColors.some((c) => p.color_tags.includes(c))) {
      return false;
    }
    return true;
  });

  if (safePool.length === 0) {
    return { candidates: [], exactSkuMatch: false, relaxedFields: [] };
  }

  // Detect budget strictly below shop's real floor price (e.g. < 700,000 VND)
  const catalogMinPrice = Math.min(...safePool.map((p) => p.price));
  if (priceMax && priceMax < catalogMinPrice) {
    return {
      candidates: [],
      exactSkuMatch: false,
      relaxedFields: [],
      belowCatalogMinPrice: catalogMinPrice,
    };
  }

  // 2. Tier 2A: Required flowers (never silently relaxed -> enables bespoke AI fallback)
  let flowerPool = safePool;
  if (mustHaveFlowers.length > 0) {
    flowerPool = safePool.filter((p) =>
      mustHaveFlowers.every((req) => p.flower_tags.includes(req))
    );
    if (flowerPool.length === 0) {
      return {
        candidates: [],
        exactSkuMatch: false,
        relaxedFields: [],
        missingRequiredFlowers: mustHaveFlowers,
      };
    }
  }

  // 3. Tier 2B: Form type & price with progressive relaxation
  const applyFormAndPrice = (
    pool: EnrichedProduct[],
    strictForm: boolean,
    priceTolerance: number
  ) =>
    pool.filter((p) => {
      if (strictForm && rawFilters.form_type && p.form_type !== rawFilters.form_type) {
        return false;
      }
      if (priceMin && p.price < priceMin * (1 - priceTolerance)) {
        return false;
      }
      if (priceMax && p.price > priceMax * (1 + priceTolerance)) {
        return false;
      }
      return true;
    });

  // Pass 1: Strict match (0% tolerance)
  let candidates = applyFormAndPrice(flowerPool, true, 0);
  if (candidates.length >= 3 || (!priceMin && !priceMax && !rawFilters.form_type)) {
    return { candidates, exactSkuMatch: false, relaxedFields: [] };
  }

  // Pass 2: Relax price by +/-15%, keep form_type strict
  if (priceMin || priceMax) {
    const relaxedPrice = applyFormAndPrice(flowerPool, true, 0.15);
    if (relaxedPrice.length >= Math.max(1, candidates.length)) {
      if (relaxedPrice.length > candidates.length) {
        candidates = relaxedPrice;
        if (candidates.length >= 2) {
          return { candidates, exactSkuMatch: false, relaxedFields: ['price'] };
        }
      }
    }
  }

  if (candidates.length >= 1) {
    return { candidates, exactSkuMatch: false, relaxedFields: [] };
  }

  // Pass 3: Relax form_type (with +/-15% price tolerance)
  const relaxedBoth = applyFormAndPrice(flowerPool, false, 0.15);
  const relaxedFields: Array<'price' | 'form_type'> = [];
  if (priceMin || priceMax) relaxedFields.push('price');
  if (rawFilters.form_type) relaxedFields.push('form_type');

  return {
    candidates: relaxedBoth,
    exactSkuMatch: false,
    relaxedFields,
  };
}

function tokenizeQuery(text: string): string[] {
  const stopWords = new Set([
    'hoa', 'bo', 'hop', 'binh', 'ke', 'gio', 'chau', 'cho', 'tang', 'mot', 'cac', 'nhung',
    'cua', 'voi', 'va', 'co', 'khong', 'duoi', 'tren', 'tam', 'khoang', 'gia', 'trieu', 'ngan',
    'minh', 'toi', 'muon', 'tim', 'mau', 'dep', 'the', 'for', 'with', 'and', 'flower', 'bouquet',
  ]);
  return stripVietnameseDiacritics(text)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));
}

function inferSoftTagsFromQuery(query: string): {
  flowers: string[];
  colors: string[];
  occasions: string[];
} {
  const norm = stripVietnameseDiacritics(query);
  const matchMap = (dict: Record<string, readonly string[]>) => {
    const hits: string[] = [];
    for (const [slug, aliases] of Object.entries(dict)) {
      const normalizedSlug = slug.replace(/_/g, ' ');
      if (
        norm.includes(normalizedSlug) ||
        aliases.some((alias) => norm.includes(stripVietnameseDiacritics(alias)))
      ) {
        hits.push(slug);
      }
    }
    return hits;
  };
  return {
    flowers: matchMap(FLOWER_TAXONOMY),
    colors: matchMap(COLOR_TAXONOMY),
    occasions: matchMap(OCCASION_TAXONOMY),
  };
}

function computeAttributeScore(
  product: EnrichedProduct,
  filters: SearchCatalogFilters,
  inferred: { flowers: string[]; colors: string[]; occasions: string[] }
): { score: number; reasons: string[] } {
  let points = 0;
  let maxPoints = 0;
  const reasons: string[] = [];

  const targetFlowers = Array.from(
    new Set([...sanitizeTagList(filters.must_have_flowers), ...inferred.flowers])
  );
  if (targetFlowers.length > 0) {
    maxPoints += 0.45;
    const matched = targetFlowers.filter((f) => product.flower_tags.includes(f));
    if (matched.length > 0) {
      points += 0.45 * (matched.length / targetFlowers.length);
      reasons.push(`Có hoa: ${matched.join(', ')}`);
    }
  }

  const targetColors = Array.from(
    new Set([...sanitizeTagList(filters.preferred_colors), ...inferred.colors])
  );
  if (targetColors.length > 0) {
    maxPoints += 0.25;
    const matched = targetColors.filter((c) => product.color_tags.includes(c));
    if (matched.length > 0) {
      points += 0.25 * (matched.length / targetColors.length);
      reasons.push(`Đúng tông màu`);
    }
  }

  const targetOccasions = Array.from(
    new Set([
      ...(filters.occasion ? [sanitizeTag(filters.occasion)] : []),
      ...inferred.occasions,
    ].filter(Boolean))
  );
  if (targetOccasions.length > 0) {
    maxPoints += 0.2;
    const matched = targetOccasions.filter((o) => product.occasion_tags.includes(o));
    if (matched.length > 0) {
      points += 0.2 * (matched.length / targetOccasions.length);
      reasons.push(`Phù hợp dịp tặng`);
    }
  }

  if (filters.form_type) {
    maxPoints += 0.1;
    if (product.form_type === filters.form_type) {
      points += 0.1;
      reasons.push(FORM_TYPE_LABELS_VI[product.form_type]);
    }
  }

  if (maxPoints === 0) {
    return { score: 0.55, reasons };
  }
  return { score: Math.min(1, points / maxPoints), reasons };
}

function computeLexicalScore(product: EnrichedProduct, tokens: string[]): number {
  if (tokens.length === 0) return 0.4;
  const haystack = stripVietnameseDiacritics(
    `${product.title} ${product.sku} ${product.category_name} ${product.visual_description} ${product.flower_tags.join(' ')} ${product.color_tags.join(' ')} ${product.occasion_tags.join(' ')} ${product.style_tags.join(' ')}`
  );
  let hits = 0;
  for (const tok of tokens) {
    if (haystack.includes(tok)) hits++;
  }
  return hits / tokens.length;
}

export async function searchCatalog(
  filters: SearchCatalogFilters,
  options?: { apiKey?: string; rootDir?: string }
): Promise<SearchCatalogOutput> {
  const index = loadCatalogIndex(options?.rootDir);
  const limit = Math.min(Math.max(filters.limit ?? 4, 1), 8);

  const pre = preFilterCatalog(index.products, filters);

  if (pre.belowCatalogMinPrice) {
    return {
      found: false,
      match_level: 'none',
      suggest_bespoke_generation: false,
      search_mode: 'structured_lexical',
      total_candidates_after_filter: 0,
      relaxed_fields: [],
      below_catalog_min_price: pre.belowCatalogMinPrice,
      products: [],
      note: `Ngân sách yêu cầu thấp hơn mức giá thấp nhất hiện có của Flower Box (${pre.belowCatalogMinPrice.toLocaleString('vi-VN')} ₫). Hãy gợi ý khách tham khảo các mẫu từ ${pre.belowCatalogMinPrice.toLocaleString('vi-VN')} ₫ hoặc liên hệ Zalo để florist tư vấn bó mini theo ngân sách.`,
    };
  }

  if (pre.missingRequiredFlowers && pre.missingRequiredFlowers.length > 0) {
    return {
      found: false,
      match_level: 'none',
      suggest_bespoke_generation: true,
      search_mode: 'structured_lexical',
      total_candidates_after_filter: 0,
      relaxed_fields: [],
      missing_required_flowers: pre.missingRequiredFlowers,
      products: [],
      note: `Không tìm thấy sản phẩm có sẵn chứa loài hoa yêu cầu (${pre.missingRequiredFlowers.join(', ')}). Phù hợp để tư vấn thiết kế riêng (bespoke) theo mô tả của khách.`,
    };
  }

  if (pre.candidates.length === 0) {
    return {
      found: false,
      match_level: 'none',
      suggest_bespoke_generation: true,
      search_mode: 'structured_lexical',
      total_candidates_after_filter: 0,
      relaxed_fields: pre.relaxedFields,
      products: [],
      note: 'Không có mẫu hoa có sẵn nào khớp đầy đủ ràng buộc hiện tại. Đề xuất khách điều chỉnh nhẹ bộ lọc hoặc thiết kế mẫu riêng.',
    };
  }

  // Determine whether vector search is active (candidates have embeddings + API key present)
  const embeddedCount = pre.candidates.filter(
    (p) => Array.isArray(p.embedding) && p.embedding.length > 0
  ).length;
  let queryEmbedding: number[] | null = null;
  let searchMode: 'hybrid_vector' | 'structured_lexical' = 'structured_lexical';

  if (embeddedCount > 0 && options?.apiKey && !pre.exactSkuMatch) {
    try {
      const google = createGoogle({ apiKey: options.apiKey });
      const { embedding } = await embed({
        model: google.embedding('gemini-embedding-2'),
        value: filters.query,
        providerOptions: {
          google: {
            outputDimensionality: 768,
            taskType: 'RETRIEVAL_QUERY',
          },
        },
      });
      if (Array.isArray(embedding) && embedding.length > 0) {
        queryEmbedding = embedding;
        searchMode = 'hybrid_vector';
      }
    } catch {
      // Gracefully fall back to structured + lexical scoring if embedding API fails
      searchMode = 'structured_lexical';
    }
  }

  const tokens = tokenizeQuery(filters.query);
  const inferred = inferSoftTagsFromQuery(filters.query);

  const scored = pre.candidates.map((product) => {
    const attr = computeAttributeScore(product, filters, inferred);
    const lex = computeLexicalScore(product, tokens);

    let finalScore: number;
    if (pre.exactSkuMatch) {
      finalScore = 1;
    } else if (
      searchMode === 'hybrid_vector' &&
      queryEmbedding &&
      product.embedding &&
      product.embedding.length === queryEmbedding.length
    ) {
      const vec = Math.max(0, cosineSimilarity(queryEmbedding, product.embedding));
      finalScore = 0.6 * vec + 0.3 * attr.score + 0.1 * lex;
    } else {
      // Baseline mode (before Vision embeddings are generated)
      finalScore = 0.68 * attr.score + 0.32 * lex;
      if (product.enrichment_source === 'vision') {
        finalScore = Math.min(1, finalScore + 0.05);
      }
    }

    const matchReasons = [...attr.reasons];
    if (filters.price_max && product.price <= filters.price_max) {
      matchReasons.push('Trong ngân sách');
    } else if (pre.relaxedFields.includes('price')) {
      matchReasons.push('Gần sát ngân sách');
    }

    return {
      product,
      score: Number(finalScore.toFixed(3)),
      matchReasons: Array.from(new Set(matchReasons)).slice(0, 3),
    };
  });

  scored.sort((a, b) => b.score - a.score || a.product.price - b.product.price);

  const topItems: CatalogProductMatch[] = scored.slice(0, limit).map(({ product, score, matchReasons }) => ({
    id: product.id,
    title: product.title,
    sku: product.sku,
    category_slug: product.category_slug,
    category_name: product.category_name,
    image: product.image,
    price: product.price,
    formatted_price: product.formatted_price,
    form_type: product.form_type,
    flower_tags: product.flower_tags,
    color_tags: product.color_tags,
    occasion_tags: product.occasion_tags,
    visual_description: product.visual_description,
    score,
    match_reasons: matchReasons,
  }));

  const topScore = topItems[0]?.score ?? 0;
  let matchLevel: CatalogMatchLevel;
  if (pre.exactSkuMatch) {
    matchLevel = 'strong';
  } else if (searchMode === 'hybrid_vector') {
    matchLevel = topScore >= 0.72 ? 'strong' : topScore >= 0.55 ? 'partial' : 'none';
  } else {
    matchLevel = topScore >= 0.5 ? 'strong' : topScore >= 0.32 ? 'partial' : 'none';
  }

  const suggestBespoke = matchLevel !== 'strong' || pre.relaxedFields.length > 0;
  const noteParts: string[] = [];
  if (pre.relaxedFields.includes('price')) {
    noteParts.push('Đã mở rộng biên ngân sách thêm ~15% để có lựa chọn phù hợp nhất.');
  }
  if (pre.relaxedFields.includes('form_type')) {
    noteParts.push('Đã mở rộng sang kiểu cắm tương tự vì chưa có mẫu khớp hoàn toàn kiểu yêu cầu.');
  }
  if (matchLevel === 'partial') {
    noteParts.push('Các mẫu dưới đây gần giống nhất; có thể gợi ý khách đặt thiết kế riêng nếu muốn đúng 100% mô tả.');
  }

  return {
    found: topItems.length > 0 && matchLevel !== 'none',
    match_level: matchLevel,
    suggest_bespoke_generation: suggestBespoke,
    search_mode: searchMode,
    total_candidates_after_filter: pre.candidates.length,
    relaxed_fields: pre.relaxedFields,
    products: topItems,
    note:
      noteParts.join(' ') ||
      `Tìm thấy ${pre.candidates.length} mẫu phù hợp trong catalog Flower Box (hiển thị top ${topItems.length}).`,
  };
}
