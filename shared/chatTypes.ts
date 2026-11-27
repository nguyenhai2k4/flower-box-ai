import type { UIDataTypes, UIMessage } from 'ai';
import type { FormType, TonePolarity } from './floralTaxonomy';

export interface EnrichedProduct {
  id: number;
  title: string;
  original_title?: string;
  sku: string;
  category_slug: string;
  category_name: string;
  image: string;
  thumb: string;
  price: number;
  formatted_price: string;
  slug: string;
  in_stock: boolean;
  form_type: FormType;
  tone_polarity: TonePolarity;
  pollen_safe: boolean;
  flower_tags: string[];
  color_tags: string[];
  occasion_tags: string[];
  style_tags: string[];
  visual_description: string;
  enrichment_source: 'baseline' | 'vision';
  embedding?: number[];
}

export interface CatalogIndexFile {
  version: number;
  generated_at: string;
  embedding_model: string | null;
  embedding_dimensions: number | null;
  vision_enriched_count: number;
  total_products: number;
  products: EnrichedProduct[];
}

export interface SearchCatalogFilters {
  query: string;
  sku?: string;
  form_type?: FormType;
  price_min?: number;
  price_max?: number;
  must_have_flowers?: string[];
  exclude_flowers?: string[];
  exclude_colors?: string[];
  preferred_colors?: string[];
  occasion?: string;
  pollen_safe_only?: boolean;
  is_sympathy_context?: boolean;
  limit?: number;
}

export interface CatalogProductMatch {
  id: number;
  title: string;
  sku: string;
  category_slug: string;
  category_name: string;
  image: string;
  price: number;
  formatted_price: string;
  form_type: FormType;
  flower_tags: string[];
  color_tags: string[];
  occasion_tags: string[];
  visual_description: string;
  score: number;
  match_reasons: string[];
}

export type CatalogMatchLevel = 'strong' | 'partial' | 'none';

export interface SearchCatalogOutput {
  found: boolean;
  match_level: CatalogMatchLevel;
  suggest_bespoke_generation: boolean;
  search_mode: 'hybrid_vector' | 'structured_lexical';
  total_candidates_after_filter: number;
  relaxed_fields: Array<'price' | 'form_type'>;
  below_catalog_min_price?: number;
  missing_required_flowers?: string[];
  products: CatalogProductMatch[];
  note: string;
}

export interface FloralKnowledgeArticleHit {
  slug: string;
  title: string;
  category_name: string;
  excerpt: string;
  tags: string[];
  featured_image: string;
  url: string;
}

export interface FloralKnowledgeOutput {
  store_info?: {
    brand_name: string;
    tagline: string;
    hotline: string;
    email: string;
    showrooms: Array<{ name: string; address: string; phone: string }>;
    delivery_policy: string;
  };
  articles: FloralKnowledgeArticleHit[];
}

export interface GenerateBouquetImageInput {
  title: string;
  form_type: FormType;
  flowers: string[];
  wrapping_or_vessel: string;
  color_palette: string;
  estimated_price_vnd: number;
  visual_prompt_en: string;
  previous_image_interaction_id?: string;
  edit_instruction_en?: string;
}

export interface BespokeBouquetOutput {
  success: boolean;
  error?: string;
  image_url?: string;
  image_interaction_id?: string;
  title: string;
  sku: string;
  form_type: FormType;
  flowers: string[];
  wrapping_or_vessel: string;
  color_palette: string;
  recipe: string;
  estimated_price: number;
  formatted_estimated_price: string;
  is_edit: boolean;
  disclaimer: string;
}

export type FloristUITools = {
  search_catalog: {
    input: SearchCatalogFilters;
    output: SearchCatalogOutput;
  };
  generate_bouquet_image: {
    input: GenerateBouquetImageInput;
    output: BespokeBouquetOutput;
  };
  search_floral_knowledge: {
    input: { query: string; limit?: number };
    output: FloralKnowledgeOutput;
  };
};

export type FloristUIMessage = UIMessage<unknown, UIDataTypes, FloristUITools>;
