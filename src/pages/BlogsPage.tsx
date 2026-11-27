import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Grid, Heart, List, Search, X } from 'lucide-react';
import blogsDataRaw from '../data/blogs.json';
import type { BlogsCatalogData } from '../types';
import { useApp } from '../context/AppContext';
import { SpotlightCard } from '../components/blogs/SpotlightCard';
import { ArticleCard } from '../components/blogs/ArticleCard';
import { ArticleReaderModal } from '../components/blogs/ArticleReaderModal';
import { LightboxModal } from '../components/blogs/LightboxModal';
import { BookmarksDrawer } from '../components/blogs/BookmarksDrawer';

const blogsData = blogsDataRaw as BlogsCatalogData;
const ITEMS_PER_PAGE = 12;

type BlogSortOption = 'default' | 'quick-read' | 'deep-read' | 'photos' | 'alpha';

export const BlogsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { savedSlugs, isBookmarked, toggleBookmark, openBookmarks, showToast } = useApp();

  const allArticles = blogsData.articles;
  const blogCategories = blogsData.categories;

  const [currentCategory, setCurrentCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentTag, setCurrentTag] = useState<string>('all');
  const [currentSort, setCurrentSort] = useState<BlogSortOption>('default');
  const [showOnlySaved, setShowOnlySaved] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const journalFeedRef = useRef<HTMLElement | null>(null);

  // Open modal automatically when URL hash matches an article slug or open drawer for #saved
  useEffect(() => {
    if (!location.hash) {
      setActiveSlug(null);
      return;
    }
    const slug = location.hash.slice(1);
    if (slug === 'saved') {
      openBookmarks();
      return;
    }
    if (allArticles.some((b) => b.slug === slug)) {
      setActiveSlug(slug);
    }
  }, [location.hash, allArticles, openBookmarks]);

  const spotlightArticle = useMemo(
    () => allArticles.find((b) => b.slug === 'allium-qua-cau-uoc-mo') || allArticles[0],
    [allArticles]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allArticles.forEach((a) => {
      counts[a.category] = (counts[a.category] || 0) + 1;
    });
    return counts;
  }, [allArticles]);

  const sortedTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    allArticles.forEach((b) => {
      (b.tags || []).forEach((t) => {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      });
    });
    return Object.keys(tagCounts)
      .sort((a, b) => tagCounts[b] - tagCounts[a])
      .map((tag) => ({ tag, count: tagCounts[tag] }));
  }, [allArticles]);

  const filteredBlogs = useMemo(() => {
    let list = allArticles.slice();

    if (currentCategory !== 'all') {
      list = list.filter((b) => b.category === currentCategory);
    }

    if (currentTag !== 'all') {
      list = list.filter((b) => (b.tags || []).includes(currentTag));
    }

    if (showOnlySaved) {
      list = list.filter((b) => savedSlugs.includes(b.slug));
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((b) => {
        const str = `${b.title} ${b.excerpt} ${b.category_name} ${(b.tags || []).join(' ')}`.toLowerCase();
        return str.includes(q);
      });
    }

    if (currentSort === 'quick-read') {
      list.sort((a, b) => a.reading_time_min - b.reading_time_min);
    } else if (currentSort === 'deep-read') {
      list.sort((a, b) => b.reading_time_min - a.reading_time_min);
    } else if (currentSort === 'photos') {
      list.sort((a, b) => b.image_count - a.image_count);
    } else if (currentSort === 'alpha') {
      list.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    }

    return list;
  }, [allArticles, currentCategory, currentTag, showOnlySaved, savedSlugs, searchQuery, currentSort]);

  const visibleItems = filteredBlogs.slice(0, currentPage * ITEMS_PER_PAGE);
  const remainingCount = filteredBlogs.length - visibleItems.length;
  const hasActiveFilters =
    currentCategory !== 'all' ||
    currentTag !== 'all' ||
    searchQuery.trim() !== '' ||
    showOnlySaved;

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (currentCategory !== 'all') {
      parts.push(blogCategories[currentCategory]?.short || currentCategory);
    }
    if (currentTag !== 'all') parts.push(`#${currentTag}`);
    if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
    if (showOnlySaved) parts.push('Đã lưu');
    return parts.join(' • ');
  }, [currentCategory, currentTag, searchQuery, showOnlySaved, blogCategories]);

  const activeModalArticle = useMemo(
    () => (activeSlug ? allArticles.find((b) => b.slug === activeSlug) || null : null),
    [allArticles, activeSlug]
  );

  const relatedModalArticles = useMemo(() => {
    if (!activeModalArticle) return [];
    return allArticles
      .filter((b) => b.category === activeModalArticle.category && b.slug !== activeModalArticle.slug)
      .slice(0, 3);
  }, [allArticles, activeModalArticle]);

  const openArticleModal = (slug: string) => {
    setActiveSlug(slug);
    navigate(`/blogs#${slug}`, { replace: true });
  };

  const closeArticleModal = () => {
    setActiveSlug(null);
    if (location.hash) {
      navigate('/blogs', { replace: true });
    }
  };

  const resetAllFilters = () => {
    setCurrentCategory('all');
    setSearchQuery('');
    setCurrentTag('all');
    setCurrentSort('default');
    setShowOnlySaved(false);
    setCurrentPage(1);
  };

  const handleCopyArticleLink = () => {
    if (!activeSlug) return;
    const fullUrl = `${window.location.origin}/blogs#${activeSlug}`;
    navigator.clipboard
      .writeText(fullUrl)
      .then(() => showToast('Đã sao chép liên kết bài viết vào bộ nhớ tạm'))
      .catch(() => showToast('Đã sao chép liên kết'));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Cảm ơn bạn đã đăng ký nhận bản tin Flower Box!');
    setNewsletterEmail('');
  };

  return (
    <>
      <main className="w-full max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-plumGray mb-4 font-medium">
          <Link to="/" className="hover:text-forest transition-colors">
            Trang Chủ
          </Link>
          <span>/</span>
          <span className="text-forest font-semibold">Tri Thức Hoa &amp; Góc Nhìn Nghệ Thuật</span>
        </div>

        {/* SECTION 1: EDITORIAL HERO MAGAZINE & SPOTLIGHT PICK */}
        <section className="mb-12">
          <div className="glass-panel !rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            <div className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-gradient-to-tr from-peach/30 via-lavender/25 to-mint/30 blur-3xl pointer-events-none spotlight-glow" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest/8 text-forest text-xs font-semibold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-gold" />
                  <span>Flower Box Botanical Journal</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-bold text-charcoal leading-[1.15] tracking-tight">
                  Tri Thức Hoa &amp; Nghệ Thuật Cắm Hoa Đương Đại
                </h1>
                <p className="text-plumGray text-sm sm:text-base leading-relaxed font-light">
                  Nơi lưu giữ trọn vẹn <strong>77 câu chuyện cảm xúc</strong>, bí quyết chăm sóc
                  từng nhành hoa tinh tuyển, ngôn ngữ biểu tượng bất tận của thiên nhiên và những
                  dấu ấn nghệ thuật hoa từ Flower Box.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="glass-card !p-3 rounded-2xl text-center">
                    <span className="font-serif text-2xl font-bold text-forest block leading-none">
                      {allArticles.length}
                    </span>
                    <span className="text-[11px] text-plumGray font-medium mt-1 block">
                      Bài Viết Sâu
                    </span>
                  </div>
                  <div className="glass-card !p-3 rounded-2xl text-center">
                    <span className="font-serif text-2xl font-bold text-gold block leading-none">
                      {Object.keys(blogCategories).length}
                    </span>
                    <span className="text-[11px] text-plumGray font-medium mt-1 block">
                      Chuyên Đề Tuyển
                    </span>
                  </div>
                  <div className="glass-card !p-3 rounded-2xl text-center">
                    <span className="font-serif text-2xl font-bold text-roseQuartz block leading-none">
                      250+
                    </span>
                    <span className="text-[11px] text-plumGray font-medium mt-1 block">
                      Hình Ảnh Master
                    </span>
                  </div>
                  <div className="glass-card !p-3 rounded-2xl text-center">
                    <span className="font-serif text-2xl font-bold text-forest block leading-none">
                      100%
                    </span>
                    <span className="text-[11px] text-plumGray font-medium mt-1 block">
                      Độc Quyền
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => journalFeedRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    className="btn-dream-primary !py-2.5 !px-5 text-xs sm:text-sm !rounded-full"
                  >
                    <span>Khám Phá 77 Bài Viết</span>
                    <span>↓</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentCategory('kien-thuc-hoa');
                      setCurrentPage(1);
                      journalFeedRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="btn-dream-glass !py-2.5 !px-5 text-xs sm:text-sm !rounded-full"
                  >
                    <span>🌿 Cẩm Nang Chăm Sóc Hoa</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                {spotlightArticle && (
                  <SpotlightCard
                    article={spotlightArticle}
                    isBookmarked={isBookmarked(spotlightArticle.slug)}
                    onOpen={openArticleModal}
                    onToggleBookmark={(slug, e) => {
                      e.stopPropagation();
                      toggleBookmark(slug);
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: SEARCH, CATEGORIES & FILTER TOOLBAR */}
        <section ref={journalFeedRef} id="journal-feed" className="scroll-mt-24 mb-8">
          <div className="glass-panel !rounded-3xl p-5 sm:p-7 space-y-5">
            {/* Category Tabs */}
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  setCurrentCategory('all');
                  setCurrentPage(1);
                }}
                className={`cat-pill px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 ${
                  currentCategory === 'all' ? 'active' : ''
                }`}
              >
                <span>✨ Tất Cả</span>
                <span className="cat-badge px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {allArticles.length}
                </span>
              </button>

              {Object.entries(blogCategories).map(([slug, cat]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setCurrentCategory(slug);
                    setCurrentPage(1);
                  }}
                  className={`cat-pill px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 ${
                    currentCategory === slug ? 'active' : ''
                  }`}
                >
                  <span>
                    {cat.icon} {cat.name}
                  </span>
                  <span className="cat-badge px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {categoryCounts[slug] || 0}
                  </span>
                </button>
              ))}
            </div>

            {/* Search & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center pt-2 border-t border-charcoal/5">
              <div className="md:col-span-6 relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Tìm kiếm theo tên hoa, ý nghĩa, cẩm nang chăm sóc..."
                  className="w-full bg-white/90 border border-charcoal/10 rounded-full pl-10 pr-10 py-2.5 text-xs sm:text-sm text-charcoal placeholder-plumGray/70 focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all shadow-inner"
                />
                <Search className="w-4 h-4 text-plumGray absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    aria-label="Xóa từ khóa"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-plumGray hover:text-charcoal text-xs font-bold w-5 h-5 rounded-full bg-charcoal/5 flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <select
                  value={currentSort}
                  onChange={(e) => {
                    setCurrentSort(e.target.value as BlogSortOption);
                    setCurrentPage(1);
                  }}
                  aria-label="Sắp xếp bài viết"
                  className="w-full bg-white/90 border border-charcoal/10 rounded-full px-3.5 py-2.5 text-xs sm:text-sm text-charcoal font-medium focus:outline-none focus:border-forest transition-colors cursor-pointer"
                >
                  <option value="default">Sắp xếp: Mặc định tuyển chọn</option>
                  <option value="quick-read">Thời gian đọc: Dưới 2 phút</option>
                  <option value="deep-read">Thời gian đọc: Chuyên sâu (&gt; 3 phút)</option>
                  <option value="photos">Nhiều hình ảnh nhất</option>
                  <option value="alpha">Tên bài viết: A → Z</option>
                </select>
              </div>

              <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowOnlySaved((prev) => !prev);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    showOnlySaved
                      ? 'bg-forest text-white border-forest'
                      : 'bg-white/70 hover:bg-white text-plumGray border-charcoal/10'
                  }`}
                  title="Lọc các bài viết bạn đã lưu"
                >
                  <Heart className="w-3.5 h-3.5 text-roseQuartz fill-roseQuartz" />
                  <span>Đã Lưu</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-charcoal/10 text-[10px]">
                    {savedSlugs.length}
                  </span>
                </button>

                <div className="flex items-center bg-white/80 border border-charcoal/10 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setLayoutMode('grid')}
                    className={`p-1.5 rounded-full transition-colors ${
                      layoutMode === 'grid'
                        ? 'bg-forest text-white'
                        : 'text-plumGray hover:text-charcoal'
                    }`}
                    title="Chế độ xem lưới"
                    aria-label="Chế độ xem lưới"
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('list')}
                    className={`p-1.5 rounded-full transition-colors ${
                      layoutMode === 'list'
                        ? 'bg-forest text-white'
                        : 'text-plumGray hover:text-charcoal'
                    }`}
                    title="Chế độ xem tạp chí (danh sách)"
                    aria-label="Chế độ xem danh sách"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tag Chips Ribbon */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              <span className="text-xs text-plumGray font-medium mr-1 shrink-0">Thẻ chủ đề:</span>
              <button
                type="button"
                onClick={() => {
                  setCurrentTag('all');
                  setCurrentPage(1);
                }}
                className={`tag-chip px-3 py-1 rounded-full text-xs font-medium shrink-0 ${
                  currentTag === 'all' ? 'active' : ''
                }`}
              >
                Tất cả thẻ
              </button>
              {sortedTags.map(({ tag, count }) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setCurrentTag(tag);
                    setCurrentPage(1);
                  }}
                  className={`tag-chip px-3 py-1 rounded-full text-xs font-medium shrink-0 flex items-center gap-1 ${
                    currentTag === tag ? 'active' : ''
                  }`}
                >
                  <span>#{tag}</span>
                  <span className="text-[10px] opacity-70">({count})</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: RESULTS COUNTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-charcoal">
              Đang hiển thị {visibleItems.length} / {filteredBlogs.length} bài viết
            </span>
            {hasActiveFilters && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-gold/15 text-charcoal font-medium">
                Bộ lọc: {activeFilterSummary}
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs text-roseQuartz hover:underline font-medium"
            >
              Đặt lại toàn bộ bộ lọc ✕
            </button>
          )}
        </div>

        {/* SECTION 4: ARTICLES FEED */}
        {filteredBlogs.length === 0 ? (
          <div className="glass-panel !rounded-3xl p-12 text-center max-w-lg mx-auto my-12">
            <div className="w-16 h-16 rounded-full bg-peach/40 text-forest text-2xl flex items-center justify-center mx-auto mb-4">
              🌸
            </div>
            <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">
              Không tìm thấy bài viết phù hợp
            </h3>
            <p className="text-plumGray text-xs sm:text-sm mb-6 leading-relaxed">
              Rất tiếc, không có bài viết nào khớp với từ khóa hoặc bộ lọc bạn đã chọn. Hãy thử tìm
              từ khóa khác như "Mẫu đơn", "Lan hồ điệp", hoặc đặt lại bộ lọc.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-dream-primary !py-2.5 !px-6 text-xs sm:text-sm !rounded-full"
            >
              Xem Tất Cả {allArticles.length} Bài Viết
            </button>
          </div>
        ) : (
          <>
            <div
              className={
                layoutMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7'
                  : 'space-y-6'
              }
            >
              {visibleItems.map((article) => (
                <ArticleCard
                  key={article.slug}
                  article={article}
                  layoutMode={layoutMode}
                  isBookmarked={isBookmarked(article.slug)}
                  onOpen={openArticleModal}
                  onToggleBookmark={(slug, e) => {
                    e.stopPropagation();
                    toggleBookmark(slug);
                  }}
                />
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="btn-dream-glass !py-3 !px-8 text-xs sm:text-sm font-semibold !rounded-full shadow-xs inline-flex items-center gap-2"
                >
                  <span>Xem Thêm Bài Viết</span>
                  <span className="px-2 py-0.5 rounded-full bg-forest/10 text-forest text-[11px] font-bold">
                    còn {remainingCount} bài
                  </span>
                </button>
              </div>
            )}
          </>
        )}

        {/* SECTION 5: NEWSLETTER INVITATION */}
        <section className="mt-20">
          <div className="glass-panel !rounded-3xl p-8 sm:p-12 relative overflow-hidden bg-gradient-to-r from-forest/5 via-gold/5 to-peach/10">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase font-bold tracking-widest text-gold block">
                FLOWER BOX EDITORIAL INVITATION
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                Nhận Bản Tin Nghệ Thuật &amp; Cẩm Nang Chăm Sóc Hoa Hàng Tuần
              </h2>
              <p className="text-xs sm:text-sm text-plumGray leading-relaxed max-w-xl mx-auto">
                Đăng ký để nhận định kỳ cẩm nang cắm hoa theo mùa, ưu đãi hội viên VIP và thư mời
                tham dự các buổi Floral Art Workshop tại Flower Box Boutique.
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Nhập địa chỉ email của bạn..."
                  className="w-full bg-white border border-charcoal/15 rounded-full px-5 py-3 text-xs sm:text-sm focus:outline-none focus:border-forest shadow-xs"
                />
                <button
                  type="submit"
                  className="btn-dream-primary w-full sm:w-auto px-6 py-3 rounded-full text-xs sm:text-sm font-semibold shrink-0"
                >
                  Đăng Ký Ngay
                </button>
              </form>
              <span className="text-[11px] text-plumGray/70 block">
                Cam kết bảo mật thông tin • Có thể hủy đăng ký bất kỳ lúc nào.
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Modals & Bookmarks Drawer */}
      <ArticleReaderModal
        article={activeModalArticle}
        relatedArticles={relatedModalArticles}
        isBookmarked={activeModalArticle ? isBookmarked(activeModalArticle.slug) : false}
        onClose={closeArticleModal}
        onSelectArticle={openArticleModal}
        onToggleBookmark={toggleBookmark}
        onCopyLink={handleCopyArticleLink}
        onOpenLightbox={(url, caption) => setLightboxImage({ url, caption })}
      />

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />

      <BookmarksDrawer articles={allArticles} onSelectArticle={openArticleModal} />
    </>
  );
};
