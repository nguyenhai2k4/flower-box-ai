/**
 * Builds an immediate deterministic baseline enriched index (`server/data/catalog_index.json`)
 * for all 679 real products from `src/data/products.json`.
 *
 * This accurately separates `form_type` from `category_slug`, flags sympathy stands
 * (`Kệ hoa chia buồn`), and tags flowers/colors/occasions known from titles & collections
 * so `search_catalog` works out of the box immediately — and is progressively upgraded
 * when `scripts/enrich_catalog.mjs` (Gemini Vision + Multimodal Embeddings) is run.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function stripDiacritics(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function inferFormType(product) {
  const norm = stripDiacritics(`${product.title} ${product.slug}`);
  const cat = product.category_slug;

  if (cat === 'hoa-cuoi' || /\bhoa cuoi\b|\bco dau\b|\bfbwd\b/.test(norm)) return 'bridal';
  if (cat === 'lan-ho-diep' || /\blan ho diep\b|\bchau lan\b|\bfbor\b/.test(norm)) return 'orchid_pot';
  if (cat === 'chau-hoa' || /\bchau\b|\bfbfp\b/.test(norm)) return 'orchid_pot';
  if (/\bke hoa\b|\bcfpe\b|\bfbbg\b/.test(norm) || cat === 'ke-hoa') return 'stand';
  if (/\bhop\b|\bfbtb\b/.test(norm) || cat === 'hop-hoa') return 'box';
  if (/\bgio hoa\b|\bfblb\b/.test(norm) || cat === 'gio-hoa') return 'basket';
  if (/\bbinh\b|\bfbva\b|\bfbvt\b/.test(norm) || cat === 'binh-hoa') return 'vase';
  if (/\bbo hoa\b|\bfbbo\b|\bfbqn\b|\bfbpn\b|\bfbvn\b|\bfbve\b/.test(norm) || cat === 'bo-hoa') return 'bouquet';
  if (cat === 'hoa-su-kien' || /\bevent\b|\bsu kien\b|\bhoi nghi\b|\btiec\b/.test(norm)) {
    return 'table_centerpiece';
  }
  if (cat === 'giang-sinh') {
    if (/\bvong\b|\bwreath\b/.test(norm)) return 'table_centerpiece';
    return 'vase';
  }
  if (cat === 'hoa-tet' || cat === 'hoa-thiet-ke-khac') return 'vase';
  return 'bouquet';
}

function inferTonePolarity(product, formType) {
  const norm = stripDiacritics(`${product.title} ${product.slug}`);
  if (/\bchia buon\b|\bvieng\b|\btang le\b|\bdam tang\b|\bcondolence\b/.test(norm)) {
    return 'sympathy';
  }
  if (
    product.category_slug === 'valentine' ||
    product.category_slug === 'hoa-cuoi' ||
    /\bvalentine\b|\bky niem\b|\btinh yeu\b|\bco dau\b/.test(norm)
  ) {
    return 'romantic';
  }
  if (
    formType === 'orchid_pot' ||
    formType === 'vase' ||
    product.category_slug === 'hoa-su-kien' ||
    product.price >= 2800000
  ) {
    return 'elegant';
  }
  return 'celebration';
}

function inferFlowers(product, formType) {
  const norm = stripDiacritics(`${product.title} ${product.slug}`);
  const cat = product.category_slug;
  const flowers = new Set();

  const rules = [
    ['phalaenopsis_orchid', /\blan ho diep\b|\bchau lan\b|\blan tet\b|\bfbor\b/],
    ['protea', /\bprotea\b/],
    ['begonia', /\bmai hai duong\b|\bhai duong\b/],
    ['peony', /\bmau don\b|\bpeony\b/],
    ['tulip', /\btulip\b/],
    ['sunflower', /\bhuong duong\b|\bsunflower\b/],
    ['rose', /\bhoa hong\b|\bhong do\b|\bhong phan\b|\brose\b/],
    ['hydrangea', /\bcam tu cau\b|\btu cau\b|\bhydrangea\b/],
    ['tana_daisy', /\bcuc tana\b|\btana\b/],
    ['baby_breath', /\bbaby\b|\bhoa bi\b/],
    ['lily', /\bhoa ly\b|\blyly\b|\bbach hop\b/],
    ['calla_lily', /\bcalla\b|\bhoa rum\b/],
    ['carnation', /\bcam chuong\b/],
    ['delphinium', /\bphi yen\b/],
    ['ranunculus', /\bmao luong\b/],
    ['lavender', /\boai huong\b|\blavender\b/],
    ['iris', /\bdien vi\b|\biris\b/],
    ['gerbera', /\bdong tien\b/],
    ['winterberry', /\bdao dong\b/],
    ['cherry_blossom', /\banh dao\b|\bhoa dao\b|\bsakura\b/],
    ['apricot_blossom', /\bhoa mai\b|\bmai vang\b|\bmai my\b/],
    ['poinsettia', /\btrang nguyen\b/],
    ['pine', /\bthong\b|\bchristmas\b|\bgiang sinh\b|\bwreath\b|\bnoel\b/],
    ['lotus', /\bhoa sen\b|\bsen\b/],
  ];

  for (const [slug, regex] of rules) {
    if (regex.test(norm)) flowers.add(slug);
  }

  // Category-level conservative priors (only for highly reliable single-theme collections)
  if (cat === 'lan-ho-diep' || formType === 'orchid_pot') {
    if (flowers.size === 0) flowers.add('phalaenopsis_orchid');
  }
  if (cat === 'giang-sinh' && flowers.size === 0) {
    flowers.add('pine');
  }
  if (cat === 'valentine' && flowers.size === 0) {
    flowers.add('rose');
  }

  return Array.from(flowers);
}

function inferColors(product, tonePolarity) {
  const norm = stripDiacritics(`${product.title} ${product.slug}`);
  const colors = new Set();

  const colorRules = [
    ['white', /\btrang\b|\bwhite\b/],
    ['red', /\bdo\b|\bred\b|\bvalentine\b|\bhoa tet\b|\btet\b/],
    ['pastel_pink', /\bhong\b|\bpink\b|\bpastel\b/],
    ['yellow', /\bvang\b|\byellow\b|\bgold\b|\bhuong duong\b/],
    ['purple', /\btim\b|\bpurple\b|\blavender\b/],
    ['orange', /\bcam\b|\borange\b|\bcoral\b/],
    ['blue', /\bxanh duong\b|\bblue\b/],
    ['green', /\bxanh\b|\bgreen\b|\bthong\b/],
  ];

  for (const [slug, regex] of colorRules) {
    if (regex.test(norm)) colors.add(slug);
  }

  if (colors.size === 0) {
    if (tonePolarity === 'sympathy') colors.add('white');
    else if (product.category_slug === 'hoa-tet') colors.add('red');
    else if (product.category_slug === 'giang-sinh') {
      colors.add('green');
      colors.add('red');
    } else if (product.category_slug === 'hoa-cuoi') {
      colors.add('white');
      colors.add('cream');
    } else if (product.category_slug === 'ngay-be-giang') {
      colors.add('yellow');
    } else if (product.category_slug === 'valentine') {
      colors.add('red');
      colors.add('pastel_pink');
    } else {
      colors.add('mixed_pastel');
    }
  }

  return Array.from(colors);
}

function inferOccasions(product, formType, tonePolarity) {
  const norm = stripDiacritics(`${product.title} ${product.slug}`);
  const cat = product.category_slug;
  const occasions = new Set();

  if (tonePolarity === 'sympathy') {
    return ['sympathy'];
  }

  const catMap = {
    'dip-le-8-3': ['womens_day_8_3', 'birthday_spouse', 'birthday_general'],
    'dip-le-20-10': ['vn_womens_day_20_10', 'birthday_spouse', 'mothers_day'],
    valentine: ['valentine', 'anniversary', 'birthday_spouse', 'apology_or_love'],
    'ngay-cua-me': ['mothers_day', 'birthday_general'],
    'ngay-nha-giao-20-11': ['teachers_day_20_11', 'birthday_general'],
    'ngay-be-giang': ['graduation', 'birthday_general'],
    'hoa-cuoi': ['wedding'],
    'hoa-tet': ['tet', 'grand_opening'],
    'giang-sinh': ['christmas'],
    'hoa-su-kien': ['corporate_event'],
    'ke-hoa': ['grand_opening', 'corporate_event'],
    'lan-ho-diep': ['grand_opening', 'tet', 'corporate_event', 'mothers_day'],
    'bo-hoa': ['birthday_spouse', 'birthday_general', 'birthday_child', 'graduation', 'anniversary', 'apology_or_love'],
    'hop-hoa': ['birthday_spouse', 'birthday_general', 'anniversary', 'womens_day_8_3', 'vn_womens_day_20_10'],
    'binh-hoa': ['grand_opening', 'birthday_general', 'mothers_day', 'self_gift'],
    'gio-hoa': ['birthday_general', 'mothers_day', 'teachers_day_20_11', 'grand_opening'],
    'chau-hoa': ['self_gift', 'grand_opening', 'birthday_general'],
    'hoa-thiet-ke-khac': ['birthday_general', 'grand_opening', 'anniversary'],
  };

  for (const occ of catMap[cat] || []) {
    occasions.add(occ);
  }

  if (/\bsinh nhat\b/.test(norm)) {
    occasions.add('birthday_general');
    occasions.add('birthday_spouse');
  }
  if (/\bky niem\b/.test(norm)) occasions.add('anniversary');
  if (/\bkhai truong\b|\bchuc mung\b/.test(norm)) occasions.add('grand_opening');
  if (/\btet\b/.test(norm)) occasions.add('tet');
  if (formType === 'bouquet' && product.price <= 1500000) {
    occasions.add('birthday_child');
    occasions.add('graduation');
  }

  return Array.from(occasions);
}

function inferStyles(product, formType, tonePolarity) {
  const styles = new Set();
  if (tonePolarity === 'romantic') styles.add('lãng mạn');
  if (tonePolarity === 'elegant') styles.add('sang trọng');
  if (formType === 'bouquet' || formType === 'box') styles.add('hiện đại');
  if (formType === 'stand' || formType === 'orchid_pot') styles.add('trang trọng');
  if (product.price <= 1500000) styles.add('trẻ trung');
  if (product.price >= 3000000) styles.add('cao cấp');
  return Array.from(styles);
}

function main() {
  const productsPath = path.join(ROOT, 'src', 'data', 'products.json');
  const outPath = path.join(ROOT, 'server', 'data', 'catalog_index.json');

  const raw = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  const products = raw.products || [];

  // Preserve any existing vision-enriched entries if catalog_index.json already exists
  const existingMap = new Map();
  if (fs.existsSync(outPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      for (const item of existing.products || []) {
        if (item.enrichment_source === 'vision') {
          existingMap.set(item.id, item);
        }
      }
    } catch {
      // ignore corrupted previous file
    }
  }

  let visionCount = 0;
  let sympathyCount = 0;
  const formCounts = {};

  const enrichedProducts = products.map((p) => {
    const existingVision = existingMap.get(p.id);
    if (existingVision) {
      visionCount++;
      formCounts[existingVision.form_type] = (formCounts[existingVision.form_type] || 0) + 1;
      if (existingVision.tone_polarity === 'sympathy') sympathyCount++;
      return {
        ...existingVision,
        original_title: existingVision.original_title || p.title,
        title: existingVision.title || p.title,
        sku: p.sku,
        price: p.price,
        formatted_price: p.formatted_price,
        image: p.image,
      };
    }

    const form_type = inferFormType(p);
    const tone_polarity = inferTonePolarity(p, form_type);
    const flower_tags = inferFlowers(p, form_type);
    const color_tags = inferColors(p, tone_polarity);
    const occasion_tags = inferOccasions(p, form_type, tone_polarity);
    const style_tags = inferStyles(p, form_type, tone_polarity);
    const pollen_safe = !flower_tags.includes('lily');

    formCounts[form_type] = (formCounts[form_type] || 0) + 1;
    if (tone_polarity === 'sympathy') sympathyCount++;

    const visual_description = `${p.title} thuộc bộ sưu tập ${p.category_name}, giá ${p.formatted_price}. Kiểu dáng: ${form_type}. Tông màu: ${color_tags.join(', ')}. ${
      flower_tags.length > 0 ? `Hoa nổi bật: ${flower_tags.join(', ')}. ` : ''
    }Phù hợp dịp: ${occasion_tags.join(', ')}.`;

    return {
      ...p,
      in_stock: true,
      form_type,
      tone_polarity,
      pollen_safe,
      flower_tags,
      color_tags,
      occasion_tags,
      style_tags,
      visual_description,
      enrichment_source: 'baseline',
    };
  });

  const payload = {
    version: 1,
    generated_at: new Date().toISOString(),
    embedding_model: visionCount > 0 ? 'gemini-embedding-2' : null,
    embedding_dimensions: visionCount > 0 ? 768 : null,
    vision_enriched_count: visionCount,
    total_products: enrichedProducts.length,
    products: enrichedProducts,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');

  console.log(`Built baseline catalog index: ${enrichedProducts.length} products -> server/data/catalog_index.json`);
  console.log(`Vision-enriched preserved: ${visionCount}, Sympathy stands flagged: ${sympathyCount}`);
  console.log('Form type distribution:', formCounts);
}

main();
