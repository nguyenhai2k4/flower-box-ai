import React, { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import type { BlogArticle } from '../../types';
import { useApp } from '../../context/AppContext';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface BookmarksDrawerProps {
  articles: BlogArticle[];
  onSelectArticle: (slug: string) => void;
}

export const BookmarksDrawer: React.FC<BookmarksDrawerProps> = ({
  articles,
  onSelectArticle,
}) => {
  const {
    savedSlugs,
    toggleBookmark,
    clearBookmarks,
    isBookmarksOpen,
    closeBookmarks,
  } = useApp();

  useEffect(() => {
    if (!isBookmarksOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBookmarks();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBookmarksOpen, closeBookmarks]);

  const savedItems = useMemo(
    () => articles.filter((b) => savedSlugs.includes(b.slug)),
    [articles, savedSlugs]
  );

  return (
    <div
      onClick={closeBookmarks}
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity duration-300 ${
        isBookmarksOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isBookmarksOpen}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isBookmarksOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Bài viết đã lưu"
      >
        <div className="p-5 border-b border-charcoal/10 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <span className="text-roseQuartz text-lg">❤️</span>
            <h3 className="font-serif text-xl font-bold text-charcoal">Bài Viết Đã Lưu</h3>
            <span className="px-2 py-0.5 rounded-full bg-roseQuartz/10 text-roseQuartz text-xs font-bold">
              {savedItems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={closeBookmarks}
            aria-label="Đóng danh sách đã lưu"
            className="w-8 h-8 rounded-full bg-stone-200 hover:bg-stone-300 text-charcoal flex items-center justify-center font-bold text-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 p-5 overflow-y-auto space-y-3 custom-scrollbar">
          {savedItems.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-roseQuartz text-xl flex items-center justify-center mx-auto">
                ♡
              </div>
              <h4 className="font-serif text-lg font-bold text-charcoal">
                Chưa có bài viết nào được lưu
              </h4>
              <p className="text-xs text-plumGray leading-relaxed">
                Nhấn vào biểu tượng trái tim trên các bài viết để lưu lại và đọc lại bất cứ lúc
                nào.
              </p>
            </div>
          ) : (
            savedItems.map((item) => (
              <div
                key={item.slug}
                className="glass-card !p-3 rounded-2xl flex items-center gap-3 group relative"
              >
                <img
                  src={mediaUrl(item.featured_image)}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                  onError={(e) => handleImageFallback(e, item.title)}
                />
                <div className="flex-1 min-w-0 pr-6">
                  <span className="text-[10px] font-semibold text-forest block truncate">
                    {item.category_name}
                  </span>
                  <h5
                    onClick={() => {
                      closeBookmarks();
                      onSelectArticle(item.slug);
                    }}
                    className="font-serif text-sm font-bold text-charcoal group-hover:text-forest transition-colors truncate cursor-pointer"
                  >
                    {item.title}
                  </h5>
                  <span className="text-[11px] text-plumGray">
                    ⏱️ {item.reading_time_min} phút đọc
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(item.slug)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-plumGray hover:text-roseQuartz p-1.5"
                  title="Xóa khỏi danh sách lưu"
                  aria-label="Xóa khỏi danh sách lưu"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-charcoal/10 bg-stone-50 flex items-center justify-between">
          <button
            type="button"
            onClick={clearBookmarks}
            className="text-xs text-roseQuartz hover:underline font-medium"
          >
            Xóa toàn bộ đã lưu
          </button>
          <button
            type="button"
            onClick={closeBookmarks}
            className="btn-dream-glass !py-1.5 !px-4 text-xs !rounded-full"
          >
            Đóng
          </button>
        </div>
      </aside>
    </div>
  );
};
