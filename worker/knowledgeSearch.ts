import knowledgeData from './data/knowledge_compact.json';
import { stripVietnameseDiacritics } from '../shared/floralTaxonomy';
import type { FloralKnowledgeArticleHit, FloralKnowledgeOutput } from '../shared/chatTypes';

interface CompactKnowledge {
  brand: NonNullable<FloralKnowledgeOutput['store_info']>;
  articles: Array<{
    slug: string;
    title: string;
    category_name: string;
    excerpt: string;
    tags: string[];
    featured_image: string;
  }>;
}

const KNOWLEDGE = knowledgeData as CompactKnowledge;

export function searchWorkerKnowledge(query: string, limit = 3): FloralKnowledgeOutput {
  const normQuery = stripVietnameseDiacritics(query);
  const tokens = normQuery.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const safeLimit = Math.min(Math.max(limit, 1), 5);

  const isStoreInfoQuery =
    /\b(showroom|dia chi|cua hang|hotline|lien he|so dien thoai|zalo|giao hang|ship|mien phi|thiep|duyet anh|vat|hoa don|workshop|hai ba trung|dinh tien hoang|quan 1)\b/.test(
      normQuery
    );

  const scored = KNOWLEDGE.articles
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
    .slice(0, safeLimit);

  const articles: FloralKnowledgeArticleHit[] = scored.map(({ article }) => ({
    slug: article.slug,
    title: article.title,
    category_name: article.category_name,
    excerpt: article.excerpt,
    tags: article.tags,
    featured_image: article.featured_image,
    url: `/blogs#${article.slug}`,
  }));

  const output: FloralKnowledgeOutput = { articles };
  if (isStoreInfoQuery || articles.length === 0) {
    output.store_info = KNOWLEDGE.brand;
  }
  return output;
}
