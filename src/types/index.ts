export interface ProductCategory {
  slug: string;
  name: string;
  icon: string;
  tagline: string;
  description: string;
  badge: string;
  bgAccent: string;
  borderAccent: string;
  count: number;
}

export interface Product {
  id: number;
  title: string;
  sku: string;
  category_slug: string;
  category_name: string;
  image: string;
  thumb: string;
  price: number;
  formatted_price: string;
  slug: string;
}

export interface ProductsCatalogData {
  categories: ProductCategory[];
  products: Product[];
}

export interface BlogCategory {
  name: string;
  short: string;
  icon: string;
  badgeClass: string;
  accentColor: string;
  tagline: string;
}

export interface BlogGalleryImage {
  url: string;
  alt: string;
}

export interface RelatedProductLink {
  name: string;
  slug: string;
  category: string;
  tagline: string;
  badge: string;
  img: string;
  link: string;
}

export interface BlogArticle {
  id: number;
  slug: string;
  title: string;
  category: string;
  category_name: string;
  category_short: string;
  category_icon: string;
  category_badge_class: string;
  accent_color: string;
  excerpt: string;
  featured_image: string;
  image_count: number;
  word_count: number;
  reading_time_min: number;
  tags: string[];
  gallery: BlogGalleryImage[];
  related_products: RelatedProductLink[];
  content_html: string;
  published_date: string;
}

export interface BlogsCatalogData {
  categories: Record<string, BlogCategory>;
  articles: BlogArticle[];
}

export interface CartItem {
  id: number | string;
  title: string;
  sku: string;
  price: number;
  formatted_price: string;
  image: string;
  quantity: number;
}

export interface BoutiqueItem {
  name: string;
  tag: string;
  price: number;
  img: string;
}

export type TrustIconKey = 'freshness' | 'preview' | 'delivery' | 'stationery';

export interface TrustPoint {
  commitmentLabel: string;
  tocTitle: string;
  iconKey: TrustIconKey;
  eyebrow: string;
  heading: string;
  pills: string[];
  quote: string;
  author: string;
  role: string;
}

export interface FlowerCatalogItem {
  name: string;
  botanical: string;
  origin: string;
  price: string;
  numericPrice: number;
  meaning: string;
  occasion: string;
  img: string;
  categoryTags: string[];
}

export interface ServiceBanner {
  id: number;
  tag: string;
  title: string;
  desc: string;
  image: string;
  badges: string[];
  cta: string;
}

export interface AiPreset {
  keywords: string[];
  title: string;
  badge: string;
  price: number;
  reply: string;
  recipe: string;
  imagePrompt: string;
  fallbackImg: string;
}

export interface AiConcept {
  title: string;
  price: number;
  recipe: string;
  badge: string;
  image: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  isTyping?: boolean;
}

export interface HomeArticle {
  id: string;
  tag: string;
  title: string;
  date: string;
  author: string;
  img: string;
  content: string;
  relatedBadge?: string;
}

export interface HomeBlogCard {
  id: string;
  badge: string;
  badgeVariant: 'featured' | 'glass';
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  img: string;
  alt: string;
}

export interface HomeEvent {
  id: string;
  tag: string;
  time: string;
  title: string;
  desc: string;
  location: string;
  img: string;
}
