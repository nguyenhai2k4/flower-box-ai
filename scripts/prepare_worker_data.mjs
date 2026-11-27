/**
 * Builds compact, zero-fs JSON bundles for Cloudflare Workers:
 * - worker/data/catalog_compact.json (all 679 Vision-enriched products without heavy 9MB embeddings)
 * - worker/data/knowledge_compact.json (77 blog article summaries + brand showroom/policy info)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function main() {
  const outDir = path.join(ROOT, 'worker', 'data');
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Compact catalog (679 Vision-enriched products)
  const catalogRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'server', 'data', 'catalog_index.json'), 'utf8')
  );
  const compactProducts = (catalogRaw.products || []).map((p) => ({
    id: p.id,
    title: p.title,
    original_title: p.original_title,
    sku: p.sku,
    category_slug: p.category_slug,
    category_name: p.category_name,
    image: p.image,
    thumb: p.thumb,
    price: p.price,
    formatted_price: p.formatted_price,
    slug: p.slug,
    in_stock: p.in_stock !== false,
    form_type: p.form_type,
    tone_polarity: p.tone_polarity,
    pollen_safe: p.pollen_safe !== false,
    flower_tags: p.flower_tags || [],
    color_tags: p.color_tags || [],
    occasion_tags: p.occasion_tags || [],
    style_tags: p.style_tags || [],
    visual_description: p.visual_description || '',
    enrichment_source: p.enrichment_source || 'vision',
  }));

  const catalogOutPath = path.join(outDir, 'catalog_compact.json');
  fs.writeFileSync(catalogOutPath, JSON.stringify(compactProducts), 'utf8');

  // 2. Compact knowledge (77 blog summaries + brand identity)
  const blogsRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'blogs.json'), 'utf8')
  );
  const brandRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'backup', 'branding', 'brand_identity.json'), 'utf8')
  );

  const knowledgeCompact = {
    brand: {
      brand_name: brandRaw.brand_name,
      tagline: brandRaw.tagline,
      hotline: brandRaw.contact_info?.hotline || '028 666 00 707',
      email: brandRaw.contact_info?.email || 'contact@flowerbox.com.vn',
      showrooms: brandRaw.contact_info?.showrooms || [],
      delivery_policy:
        'Miễn phí thiệp mỹ thuật viết tay & duyệt ảnh thực tế qua Zalo trước khi giao. Giao hỏa tốc nội thành TP.HCM trong 90 phút, miễn phí giao hàng bán kính 5km. Hỗ trợ xuất hóa đơn VAT điện tử cho doanh nghiệp.',
    },
    articles: (blogsRaw.articles || []).map((a) => ({
      slug: a.slug,
      title: a.title,
      category_name: a.category_name,
      excerpt: a.excerpt || '',
      tags: a.tags || [],
      featured_image: a.featured_image || '',
    })),
  };

  const knowledgeOutPath = path.join(outDir, 'knowledge_compact.json');
  fs.writeFileSync(knowledgeOutPath, JSON.stringify(knowledgeCompact), 'utf8');

  const catKb = (fs.statSync(catalogOutPath).size / 1024).toFixed(1);
  const kbKb = (fs.statSync(knowledgeOutPath).size / 1024).toFixed(1);
  console.log(`Prepared worker/data/catalog_compact.json (${compactProducts.length} products, ${catKb} KB)`);
  console.log(`Prepared worker/data/knowledge_compact.json (${knowledgeCompact.articles.length} articles, ${kbKb} KB)`);
}

main();
