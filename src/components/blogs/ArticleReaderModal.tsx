import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Share2 } from 'lucide-react';
import type { BlogArticle } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl, rewriteHtmlMediaUrls } from '../../utils/media';

interface ArticleReaderModalProps {
  article: BlogArticle | null;
  relatedArticles: BlogArticle[];
  isBookmarked: boolean;
  onClose: () => void;
  onSelectArticle: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onCopyLink: () => void;
  onOpenLightbox: (url: string, caption: string) => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  relatedArticles,
  isBookmarked,
  onClose,
  onSelectArticle,
  onToggleBookmark,
  onCopyLink,
  onOpenLightbox,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (article && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [article?.slug]);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const handleArticleBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const imgEl = target.closest('img');
    if (imgEl) {
      const src =
        imgEl.getAttribute('data-lightbox-src') ||
        imgEl.getAttribute('src') ||
        '';
      const caption =
        imgEl.getAttribute('data-lightbox-caption') ||
        imgEl.getAttribute('alt') ||
        article.title;
      if (src) {
        onOpenLightbox(src, caption);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-charcoal/70 backdrop-blur-md transition-opacity duration-300"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div className="min-h-screen px-3 sm:px-6 py-6 sm:py-10 flex items-center justify-center">
        <div
          className="relative w-full max-w-4xl bg-cream rounded-3xl overflow-hidden shadow-2xl border border-white/80 my-auto trust-detail-animate"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Top Action Bar */}
          <div className="sticky top-0 z-30 px-5 sm:px-8 py-3.5 bg-white/90 backdrop-blur-md border-b border-charcoal/10 flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden mr-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${article.category_badge_class}`}
              >
                {article.category_icon} {article.category_name}
              </span>
              <span className="text-xs text-plumGray font-medium hidden sm:inline shrink-0">
                ⏱️ {article.reading_time_min} phút đọc
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleBookmark(article.slug)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  isBookmarked ? 'bg-rose-50' : 'bg-stone-100 hover:bg-stone-200'
                }`}
                title="Lưu bài viết"
                aria-label="Lưu bài viết"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isBookmarked ? 'text-roseQuartz fill-roseQuartz' : 'text-plumGray'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={onCopyLink}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-charcoal flex items-center justify-center transition-colors"
                title="Sao chép liên kết"
                aria-label="Sao chép liên kết bài viết"
              >
                <Share2 className="w-4 h-4 text-plumGray" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-stone-200 hover:bg-stone-300 text-charcoal flex items-center justify-center transition-colors font-bold text-sm ml-1"
                title="Đóng bài viết (Esc)"
                aria-label="Đóng bài viết"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Modal Body Container */}
          <div
            ref={scrollContainerRef}
            className="p-6 sm:p-10 lg:p-12 space-y-8 max-h-[85vh] overflow-y-auto custom-scrollbar"
          >
            {/* Cover Photo Banner */}
            <div
              onClick={() => onOpenLightbox(article.featured_image, article.title)}
              className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden shadow-lg bg-stone-200 cursor-zoom-in group"
            >
              <img
                src={mediaUrl(article.featured_image)}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                onError={(e) => handleImageFallback(e, article.title)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white text-xs font-medium flex items-center justify-between gap-2">
                <span className="italic opacity-90 truncate max-w-md">{article.title}</span>
                <span className="text-[10px] uppercase tracking-widest bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-xs shrink-0">
                  Flower Box Gallery
                </span>
              </div>
            </div>

            {/* Article Headline & Meta */}
            <div className="space-y-4 border-b border-charcoal/10 pb-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-plumGray">
                <span className="font-semibold text-forest uppercase tracking-wider">
                  Flower Box Editorial
                </span>
                <span>•</span>
                <span>{article.published_date || 'Lưu trữ Flower Box Archives'}</span>
                <span>•</span>
                <span>📸 {article.image_count} hình ảnh minh họa</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal leading-[1.18] tracking-tight">
                {article.title}
              </h2>

              <div className="p-5 rounded-2xl bg-white/70 border-l-4 border-gold text-charcoal/90 text-sm sm:text-base leading-relaxed italic">
                “{article.excerpt}”
              </div>
            </div>

            {/* Main Article Body Content (with React Lightbox click delegation) */}
            <div
              id="modal-article-body"
              onClick={handleArticleBodyClick}
              className="prose max-w-none text-charcoal/90 leading-relaxed font-sans"
              dangerouslySetInnerHTML={{ __html: rewriteHtmlMediaUrls(article.content_html) }}
            />

            {/* Shop The Flowers (Commercial Bridge to /products) */}
            {article.related_products && article.related_products.length > 0 && (
              <div className="p-6 rounded-2xl glass-card bg-gradient-to-br from-white to-forest/5 border border-forest/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💐</span>
                    <h4 className="font-serif text-xl sm:text-2xl font-bold text-forest">
                      Gợi Ý Mẫu Hoa Cùng Phong Cách
                    </h4>
                  </div>
                  <Link
                    to="/products"
                    onClick={onClose}
                    className="text-xs text-gold font-semibold hover:underline"
                  >
                    Xem tất cả 679 mẫu →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {article.related_products.map((p) => (
                    <div
                      key={p.slug + p.name}
                      className="glass-card !p-3.5 rounded-2xl flex items-center gap-3.5 border border-forest/10 hover:border-gold transition-colors"
                    >
                      <img
                        src={mediaUrl(p.img)}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-porcelain"
                        onError={(e) => handleImageFallback(e, p.name)}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/15 text-charcoal font-semibold">
                          {p.badge}
                        </span>
                        <h5 className="font-serif text-sm font-bold text-charcoal truncate mt-0.5">
                          {p.name}
                        </h5>
                        <p className="text-[11px] text-plumGray truncate">{p.tagline}</p>
                        <Link
                          to={p.link || `/products#${p.slug}`}
                          onClick={onClose}
                          className="text-xs font-semibold text-forest hover:text-gold transition-colors inline-flex items-center gap-1 mt-1"
                        >
                          <span>Khám phá bộ sưu tập</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags Footer */}
            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-charcoal/10">
              <span className="text-xs font-semibold text-charcoal">Thẻ bài viết:</span>
              {(article.tags || []).map((t) => (
                <span
                  key={t}
                  className="text-xs px-3 py-1 rounded-full bg-stone-100 text-plumGray font-medium"
                >
                  #{t}
                </span>
              ))}
            </div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <div className="pt-6 space-y-4">
                <h4 className="font-serif text-2xl font-bold text-charcoal">
                  Bài Viết Cùng Chuyên Mục
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedArticles.map((rel) => (
                    <div
                      key={rel.slug}
                      onClick={() => onSelectArticle(rel.slug)}
                      className="glass-card !p-3 rounded-2xl cursor-pointer group hover:border-gold transition-all"
                    >
                      <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-stone-100 mb-2">
                        <img
                          src={mediaUrl(rel.featured_image)}
                          alt={rel.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => handleImageFallback(e, rel.title)}
                        />
                      </div>
                      <h5 className="font-serif text-sm font-bold text-charcoal group-hover:text-forest transition-colors line-clamp-2 leading-snug">
                        {rel.title}
                      </h5>
                      <span className="text-[11px] text-forest font-semibold mt-1 block">
                        Đọc ngay →
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Bottom Bar */}
          <div className="px-6 py-4 bg-stone-100/80 border-t border-charcoal/10 flex items-center justify-between text-xs text-plumGray">
            <span>Flower Box • Say it with flowers</span>
            <button
              type="button"
              onClick={onClose}
              className="btn-dream-glass !py-1.5 !px-4 !rounded-full text-xs font-medium"
            >
              Đóng Bài Viết
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
