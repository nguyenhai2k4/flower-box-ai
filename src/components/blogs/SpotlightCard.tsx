import React from 'react';
import { Heart } from 'lucide-react';
import type { BlogArticle } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface SpotlightCardProps {
  article: BlogArticle;
  isBookmarked: boolean;
  onOpen: (slug: string) => void;
  onToggleBookmark: (slug: string, e: React.MouseEvent) => void;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  article,
  isBookmarked,
  onOpen,
  onToggleBookmark,
}) => {
  return (
    <div className="glass-card !p-5 sm:!p-7 !rounded-3xl border border-white/95 relative overflow-hidden group">
      <div
        onClick={() => onOpen(article.slug)}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden mb-5 cursor-pointer"
      >
        <img
          src={mediaUrl(article.featured_image)}
          alt={article.title}
          className="w-full h-full object-cover blog-img-zoom"
          onError={(e) => handleImageFallback(e, article.title)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-forest text-gold text-[11px] font-bold uppercase tracking-wider shadow-sm">
          ★ Bài Viết Nổi Bật Tuần Này
        </span>
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs font-medium">
          <span>⏱️ {article.reading_time_min} phút đọc</span>
          <span>📸 {article.image_count} hình ảnh minh họa</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full ${article.category_badge_class} font-semibold`}
          >
            {article.category_icon} {article.category_short}
          </span>
          <span className="text-xs text-plumGray">•</span>
          <span className="text-xs text-plumGray">Flower Box Master Florist</span>
        </div>

        <h3
          onClick={() => onOpen(article.slug)}
          className="font-serif text-xl sm:text-2xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug cursor-pointer"
        >
          {article.title}
        </h3>

        <p className="text-plumGray text-xs sm:text-sm line-clamp-3 leading-relaxed">
          {article.excerpt}
        </p>

        <div className="pt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onOpen(article.slug)}
            className="btn-dream-primary !py-2.5 !px-5 text-xs sm:text-sm !rounded-full flex items-center gap-2"
          >
            <span>Đọc Bài Viết Này</span>
            <span>→</span>
          </button>
          <button
            type="button"
            onClick={(e) => onToggleBookmark(article.slug, e)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              isBookmarked ? 'bg-rose-50 shadow-xs' : 'bg-stone-100 hover:bg-stone-200'
            }`}
            title="Lưu bài viết"
            aria-label="Lưu bài viết nổi bật"
          >
            <Heart
              className={`w-4 h-4 ${
                isBookmarked ? 'text-roseQuartz fill-roseQuartz' : 'text-plumGray'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};
