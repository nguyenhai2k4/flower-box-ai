import fs from 'node:fs';
import path from 'node:path';
import { stripVietnameseDiacritics } from '../shared/floralTaxonomy';
import type { FloralKnowledgeArticleHit, FloralKnowledgeOutput } from '../shared/chatTypes';

interface RawBlogArticle {
  slug: string;
  title: string;
  category_name: string;
  excerpt: string;
  tags: string[];
  featured_image: string;
}

interface BrandIdentity {
  brand_name: string;
  tagline: string;
  contact_info: {
    hotline: string;
    email: string;
    showrooms: Array<{ name: string; address: string; phone: string }>;
  };
}

let cachedBlogs: RawBlogArticle[] | null = null;
let cachedBrand: BrandIdentity | null = null;

function loadKnowledgeData(rootDir = process.cwd()) {
  if (!cachedBlogs) {
    const blogsPath = path.resolve(rootDir, 'src', 'data', 'blogs.json');
    const parsed = JSON.parse(fs.readFileSync(blogsPath, 'utf8')) as {
      articles?: RawBlogArticle[];
    };
    cachedBlogs = parsed.articles || [];
  }
  if (!cachedBrand) {
    const brandPath = path.resolve(rootDir, 'backup', 'branding', 'brand_identity.json');
    cachedBrand = JSON.parse(fs.readFileSync(brandPath, 'utf8')) as BrandIdentity;
  }
  return { blogs: cachedBlogs, brand: cachedBrand };
}

export function searchFloralKnowledge(
  query: string,
  options?: { limit?: number; rootDir?: string }
): FloralKnowledgeOutput {
  const { blogs, brand } = loadKnowledgeData(options?.rootDir);
  const normQuery = stripVietnameseDiacritics(query);
  const tokens = normQuery.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const limit = Math.min(Math.max(options?.limit ?? 3, 1), 5);

  const isStoreInfoQuery =
    /\b(showroom|dia chi|cua hang|hotline|lien he|so dien thoai|zalo|giao hang|ship|mien phi|thiep|duyet anh|vat|hoa don|workshop|hai ba trung|dinh tien hoang|quan 1)\b/.test(
      normQuery
    );

  const scored = blogs
    .map((article) => {
      const titleNorm = stripVietnameseDiacritics(article.title);
      const tagsNorm = stripVietnameseDiacritics((article.tags || []).join(' '));
      const excerptNorm = stripVietnameseDiacritics(article.excerpt || '');
      let score = 0;

      for (const tok of tokens) {
        if (titleNorm.includes(tok)) score += 3;
        if (tagsNorm.includes(tok)) score += 2.5;
        if (excerptNorm.includes(tok)) score += 1;
      }

      return { article, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const articles: FloralKnowledgeArticleHit[] = scored.map(({ article }) => ({
    slug: article.slug,
    title: article.title,
    category_name: article.category_name,
    excerpt: article.excerpt,
    tags: article.tags || [],
    featured_image: article.featured_image,
    url: `/blogs#${article.slug}`,
  }));

  const output: FloralKnowledgeOutput = { articles };

  if (isStoreInfoQuery || articles.length === 0) {
    output.store_info = {
      brand_name: brand.brand_name,
      tagline: brand.tagline,
      hotline: brand.contact_info.hotline,
      email: brand.contact_info.email,
      showrooms: brand.contact_info.showrooms,
      delivery_policy:
        'Miễn phí thiệp mỹ thuật viết tay & duyệt ảnh thực tế qua Zalo trước khi giao. Giao hỏa tốc nội thành TP.HCM trong 90 phút, miễn phí giao hàng bán kính 5km. Hỗ trợ xuất hóa đơn VAT điện tử cho doanh nghiệp.',
    };
  }

  return output;
}
