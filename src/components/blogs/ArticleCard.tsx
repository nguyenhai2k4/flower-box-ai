import React from 'react';
import { Heart } from 'lucide-react';
import type { BlogArticle } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface ArticleCardProps {
  article: BlogArticle;
  layoutMode: 'grid' | 'list';
  isBookmarked: boolean;
  onOpen: (slug: string) => void;
  onToggleBookmark: (slug: string, e: React.MouseEvent) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  layoutMode,
  isBookmarked,
  onOpen,
  onToggleBookmark,
}) => {
  if (layoutMode === 'list') {
    return (
      <article
        onClick={() => onOpen(article.slug)}
        className="glass-card !p-0 rounded-3xl overflow-hidden group cursor-pointer border border-white/90 grid grid-cols-1 sm:grid-cols-12 items-stretch"
      >
        <div className="sm:col-span-4 relative aspect-[16/10] sm:aspect-auto overflow-hidden bg-stone-100">
          <img
            src={mediaUrl(article.featured_image)}
            alt={article.title}
            loading="lazy"
            className="w-full h-full object-cover blog-img-zoom"
            onError={(e) => handleImageFallback(e, article.title)}
          />
          <span
            className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full ${article.category_badge_class} text-[11px] font-bold shadow-xs`}
          >
            {article.category_icon} {article.category_short}
          </span>
        </div>

        <div className="sm:col-span-8 p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-plumGray">
              <div className="flex items-center gap-2">
                <span>⏱️ {article.reading_time_min} phút đọc</span>
                <span>•</span>
                <span>📸 {article.image_count} hình ảnh</span>
              </div>
              <button
                type="button"
                onClick={(e) => onToggleBookmark(article.slug, e)}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                  isBookmarked ? 'bg-white shadow-xs' : 'bg-stone-100 hover:bg-stone-200'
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
            </div>

            <h3 className="font-serif text-2xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug">
              {article.title}
            </h3>
            <p className="text-xs sm:text-sm text-plumGray line-clamp-3 leading-relaxed font-light">
              {article.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-charcoal/5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(article.tags || []).map((t) => (
                <span
                  key={t}
                  className="text-[10px] px-2.5 py-0.5 rounded-full bg-stone-100 text-plumGray font-medium"
                >
                  #{t}
                </span>
              ))}
            </div>
            <span className="btn-dream-glass !py-1.5 !px-4 text-xs !rounded-full flex items-center gap-1 font-semibold">
              <span>Đọc toàn bộ</span>
              <span>→</span>
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onOpen(article.slug)}
      className="glass-card !p-0 rounded-3xl overflow-hidden group cursor-pointer flex flex-col justify-between border border-white/90"
    >
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-stone-100">
        <img
          src={mediaUrl(article.featured_image)}
          alt={article.title}
          loading="lazy"
          className="w-full h-full object-cover blog-img-zoom"
          onError={(e) => handleImageFallback(e, article.title)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />

        <span
          className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full ${article.category_badge_class} text-[11px] font-bold shadow-xs`}
        >
          {article.category_icon} {article.category_short}
        </span>

        <button
          type="button"
          onClick={(e) => onToggleBookmark(article.slug, e)}
          className={`absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs ${
            isBookmarked ? 'bg-white' : 'bg-white/80 hover:bg-white'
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

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-[11px] font-medium">
          <span>⏱️ {article.reading_time_min} phút đọc</span>
          <span>📸 {article.image_count} ảnh</span>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug line-clamp-2">
            {article.title}
          </h3>
          <p className="text-xs sm:text-sm text-plumGray line-clamp-2 leading-relaxed font-light">
            {article.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-charcoal/5 flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-1.5 overflow-hidden max-h-6">
            {(article.tags || []).slice(0, 2).map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-0.5 rounded-md bg-stone-100 text-plumGray font-medium"
              >
                #{t}
              </span>
            ))}
          </div>
          <span className="text-xs font-semibold text-forest flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
            <span>Đọc ngay</span>
            <span>→</span>
          </span>
        </div>
      </div>
    </article>
  );
};
