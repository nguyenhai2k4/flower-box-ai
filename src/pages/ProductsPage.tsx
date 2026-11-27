import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, ChevronDown, Grid, List, Search, X } from 'lucide-react';
import productsDataRaw from '../data/products.json';
import type { Product, ProductsCatalogData } from '../types';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/products/ProductCard';
import { ProductDetailModal } from '../components/products/ProductDetailModal';

const catalogData = productsDataRaw as ProductsCatalogData;
const PAGE_SIZE = 36;

type PriceFilter = 'all' | 'under-1m' | '1m-2m' | '2m-4m' | 'above-4m';
type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc' | 'sku-asc';
type ViewMode = 'categories' | 'grid';

const PRICE_LABELS: Record<PriceFilter, string> = {
  all: 'Khoảng giá: Tất Cả',
  'under-1m': 'Dưới 1.000.000 ₫',
  '1m-2m': '1.000.000 ₫ - 2.000.000 ₫',
  '2m-4m': '2.000.000 ₫ - 4.000.000 ₫',
  'above-4m': 'Trên 4.000.000 ₫',
};

export const ProductsPage: React.FC = () => {
  const location = useLocation();
  const { addToCart, showToast } = useApp();

  const allCategories = catalogData.categories;
  const allProducts = catalogData.products;

  const [currentCategory, setCurrentCategory] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [currentSort, setCurrentSort] = useState<SortOption>('default');
  const [viewMode, setViewMode] = useState<ViewMode>('categories');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Debounce search query and switch to unified grid mode when user searches
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const normalized = searchInput.trim().toLowerCase();
      setDebouncedSearch(normalized);
      setCurrentPage(1);
      if (normalized) {
        setViewMode('grid');
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Support URL hash category deep links (e.g., /products#lan-ho-diep)
  useEffect(() => {
    if (!location.hash) return;
    const slug = location.hash.slice(1);
    const matchedCat = allCategories.find((c) => c.slug === slug);
    if (matchedCat) {
      setCurrentCategory(slug);
      setViewMode('categories');
      setCurrentPage(1);
      window.setTimeout(() => {
        document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [location.hash, allCategories]);

  const filteredProducts = useMemo(() => {
    return allProducts
      .filter((p) => {
        if (currentCategory !== 'all' && p.category_slug !== currentCategory) return false;

        if (debouncedSearch) {
          const matchTitle = p.title.toLowerCase().includes(debouncedSearch);
          const matchSku = p.sku.toLowerCase().includes(debouncedSearch);
          const matchCat = p.category_name.toLowerCase().includes(debouncedSearch);
          if (!matchTitle && !matchSku && !matchCat) return false;
        }

        if (priceFilter === 'under-1m' && p.price >= 1000000) return false;
        if (priceFilter === '1m-2m' && (p.price < 1000000 || p.price > 2000000)) return false;
        if (priceFilter === '2m-4m' && (p.price < 2000000 || p.price > 4000000)) return false;
        if (priceFilter === 'above-4m' && p.price <= 4000000) return false;

        return true;
      })
      .sort((a, b) => {
        if (currentSort === 'price-asc') return a.price - b.price;
        if (currentSort === 'price-desc') return b.price - a.price;
        if (currentSort === 'name-asc') return a.title.localeCompare(b.title, 'vi');
        if (currentSort === 'name-desc') return b.title.localeCompare(a.title, 'vi');
        if (currentSort === 'sku-asc') return a.sku.localeCompare(b.sku);
        return a.id - b.id;
      });
  }, [allProducts, currentCategory, debouncedSearch, priceFilter, currentSort]);

  const groupedByCategory = useMemo(() => {
    const map: Record<string, Product[]> = {};
    filteredProducts.forEach((p) => {
      if (!map[p.category_slug]) map[p.category_slug] = [];
      map[p.category_slug].push(p);
    });
    return map;
  }, [filteredProducts]);

  const categoriesToShow = useMemo(() => {
    const base =
      currentCategory === 'all'
        ? allCategories
        : allCategories.filter((c) => c.slug === currentCategory);
    return base.filter((c) => (groupedByCategory[c.slug]?.length ?? 0) > 0);
  }, [allCategories, currentCategory, groupedByCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const gridStartIdx = (safePage - 1) * PAGE_SIZE;
  const gridEndIdx = Math.min(gridStartIdx + PAGE_SIZE, filteredProducts.length);
  const gridItems = filteredProducts.slice(gridStartIdx, gridEndIdx);

  const hasActiveFilters =
    currentCategory !== 'all' ||
    debouncedSearch !== '' ||
    priceFilter !== 'all' ||
    currentSort !== 'default';

  const handleSelectCategory = (slug: string) => {
    setCurrentCategory(slug);
    setCurrentPage(1);
    if (viewMode === 'categories' && slug !== 'all') {
      window.setTimeout(() => {
        document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleSortChange = (val: SortOption) => {
    setCurrentSort(val);
    setCurrentPage(1);
    if (val !== 'default' && viewMode !== 'grid') {
      setViewMode('grid');
    }
  };

  const resetAllFilters = () => {
    setCurrentCategory('all');
    setSearchInput('');
    setDebouncedSearch('');
    setPriceFilter('all');
    setCurrentSort('default');
    setCurrentPage(1);
    showToast('🌸 Đã làm mới toàn bộ bộ lọc sản phẩm');
  };

  const handleAddProduct = (p: Product, qty = 1) => {
    addToCart(
      {
        id: p.id,
        title: p.title,
        sku: p.sku,
        price: p.price,
        formatted_price: p.formatted_price,
        image: p.image,
      },
      qty
    );
  };

  const handleOrderZaloSingle = (p: Product) => {
    const message = encodeURIComponent(
      `Xin chào Flower Box! Tôi quan tâm đến tác phẩm hoa: "${p.title}" (Mã: ${p.sku}) - Giá: ${p.formatted_price}. Vui lòng tư vấn cho tôi.`
    );
    window.open(`https://zalo.me/02866600707?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const paginationRange = useMemo(() => {
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start < maxButtons - 1) {
      start = Math.max(1, end - maxButtons + 1);
    }
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const relatedModalProducts = useMemo(() => {
    if (!modalProduct) return [];
    return allProducts
      .filter((item) => item.category_slug === modalProduct.category_slug && item.id !== modalProduct.id)
      .slice(0, 3);
  }, [allProducts, modalProduct]);

  const activeCategoryObj = allCategories.find((c) => c.slug === currentCategory);

  return (
    <>
      {/* Hero Banner Section */}
      <section className="pt-6 sm:pt-10 pb-6 px-4 sm:px-6">
        <div className="max-w-[1540px] mx-auto">
          <div className="flex items-center gap-2 text-xs text-plumGray mb-4 font-medium">
            <Link to="/" className="hover:text-forest transition-colors">
              Trang Chủ
            </Link>
            <span>/</span>
            <span className="text-forest font-semibold">Tất Cả Sản Phẩm Theo Danh Mục</span>
          </div>

          <div className="glass-panel !rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-gradient-to-tr from-peach/30 via-lavender/20 to-mint/30 blur-3xl pointer-events-none" />

            <div className="max-w-3xl relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest/8 text-forest text-xs font-semibold uppercase tracking-wider mb-3">
                <span className="text-gold">✦</span>
                <span>Curated Floral Masterpieces</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal tracking-tight leading-tight mb-4">
                Bộ Sưu Tập Hoa Tươi <span className="italic font-normal text-forest">Flower Box</span>
              </h1>
              <p className="text-sm sm:text-base text-plumGray leading-relaxed mb-6 font-normal">
                Trưng bày <strong>679 tác phẩm hoa tươi</strong> nghệ thuật đương đại được sáng tạo
                tỉ mỉ bởi các Floral Artist. Phân bổ chuyên biệt theo{' '}
                <strong>18 danh mục độc bản</strong> phục vụ mọi dịp chúc mừng, đại sảnh, sự kiện
                và quà tặng tri ân.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="glass-card !rounded-2xl p-3 text-center sm:text-left">
                  <span className="block text-2xl font-bold text-forest font-serif">
                    {allProducts.length}
                  </span>
                  <span className="text-[11px] text-plumGray font-medium">
                    Tác phẩm hoa độc bản
                  </span>
                </div>
                <div className="glass-card !rounded-2xl p-3 text-center sm:text-left">
                  <span className="block text-2xl font-bold text-forest font-serif">
                    {allCategories.length}
                  </span>
                  <span className="text-[11px] text-plumGray font-medium">
                    Danh mục chuyên biệt
                  </span>
                </div>
                <div className="glass-card !rounded-2xl p-3 text-center sm:text-left">
                  <span className="block text-2xl font-bold text-gold font-serif">2 Giờ</span>
                  <span className="text-[11px] text-plumGray font-medium">
                    Giao hỏa tốc TP.HCM
                  </span>
                </div>
                <div className="glass-card !rounded-2xl p-3 text-center sm:text-left">
                  <span className="block text-2xl font-bold text-forest font-serif">100%</span>
                  <span className="text-[11px] text-plumGray font-medium">
                    Hoa tươi tuyển chọn hạng A
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Filters & View Controls Bar */}
      <section className="sticky top-[74px] z-30 px-4 sm:px-6 py-2 transition-all">
        <div className="max-w-[1540px] mx-auto glass-panel !rounded-2xl p-3 sm:p-4 shadow-md">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-plumGray">
                <Search className="w-4 h-4" />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm theo tên sản phẩm, mã SKU (ví dụ: FBVA, Lan hồ điệp, 102)..."
                className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-white/90 border border-charcoal/10 rounded-xl focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all text-charcoal placeholder-plumGray/70 font-medium"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-plumGray hover:text-charcoal"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Secondary Filters & Switchers */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <div className="relative">
                <select
                  value={priceFilter}
                  onChange={(e) => {
                    setPriceFilter(e.target.value as PriceFilter);
                    setCurrentPage(1);
                  }}
                  aria-label="Lọc khoảng giá"
                  className="appearance-none bg-white/90 border border-charcoal/10 rounded-xl px-3.5 py-2.5 pr-8 text-charcoal font-medium text-xs focus:outline-none focus:border-forest cursor-pointer shadow-xs"
                >
                  {Object.entries(PRICE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
                <span className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-plumGray">
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="relative">
                <select
                  value={currentSort}
                  onChange={(e) => handleSortChange(e.target.value as SortOption)}
                  aria-label="Sắp xếp sản phẩm"
                  className="appearance-none bg-white/90 border border-charcoal/10 rounded-xl px-3.5 py-2.5 pr-8 text-charcoal font-medium text-xs focus:outline-none focus:border-forest cursor-pointer shadow-xs"
                >
                  <option value="default">Sắp xếp: Mặc định</option>
                  <option value="price-asc">Giá: Thấp đến Cao</option>
                  <option value="price-desc">Giá: Cao đến Thấp</option>
                  <option value="name-asc">Tên: A → Z</option>
                  <option value="name-desc">Tên: Z → A</option>
                  <option value="sku-asc">Mã SKU</option>
                </select>
                <span className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-plumGray">
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* View Mode Switcher */}
              <div className="flex items-center bg-white/90 p-1 rounded-xl border border-charcoal/10 shadow-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('categories')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                    viewMode === 'categories'
                      ? 'bg-forest text-white shadow-xs'
                      : 'text-plumGray hover:text-charcoal'
                  }`}
                  title="Xem theo từng danh mục riêng biệt"
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Theo Danh Mục</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-forest text-white shadow-xs'
                      : 'text-plumGray hover:text-charcoal'
                  }`}
                  title="Xem toàn bộ dạng lưới lọc"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lưới Toàn Bộ</span>
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-2.5 py-2 text-plumGray hover:text-roseQuartz transition-colors font-medium"
                  title="Xóa tất cả bộ lọc"
                >
                  ✕ Xóa lọc
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Category Filter Pills */}
          <div className="mt-3 pt-3 border-t border-charcoal/5 relative">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className={`cat-pill whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 ${
                  currentCategory === 'all' ? 'active' : ''
                }`}
              >
                <span>🌸</span>
                <span>Tất Cả</span>
                <span className="cat-badge text-[10px] px-1.5 py-0.2 rounded-full bg-forest/10 font-bold">
                  {allProducts.length}
                </span>
              </button>

              {allCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`cat-pill whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 ${
                    currentCategory === cat.slug ? 'active' : ''
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                  <span className="cat-badge text-[10px] px-1.5 py-0.2 rounded-full bg-charcoal/10 font-bold">
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Filter Status Bar */}
      <div className="max-w-[1540px] mx-auto px-4 sm:px-6 pt-4 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-plumGray">
          <div>
            <span>
              Đang hiển thị: <strong className="text-charcoal">{filteredProducts.length}</strong>{' '}
              sản phẩm
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentCategory !== 'all' && (
              <span className="px-2.5 py-1 rounded-full bg-forest/10 text-forest text-[11px] font-semibold flex items-center gap-1.5">
                {activeCategoryObj ? activeCategoryObj.name : currentCategory}
                <button
                  type="button"
                  onClick={() => setCurrentCategory('all')}
                  className="hover:text-roseQuartz"
                >
                  ✕
                </button>
              </span>
            )}
            {debouncedSearch && (
              <span className="px-2.5 py-1 rounded-full bg-forest/10 text-forest text-[11px] font-semibold flex items-center gap-1.5">
                "{debouncedSearch}"
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="hover:text-roseQuartz"
                >
                  ✕
                </button>
              </span>
            )}
            {priceFilter !== 'all' && (
              <span className="px-2.5 py-1 rounded-full bg-forest/10 text-forest text-[11px] font-semibold flex items-center gap-1.5">
                {PRICE_LABELS[priceFilter]}
                <button
                  type="button"
                  onClick={() => setPriceFilter('all')}
                  className="hover:text-roseQuartz"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Products Content Area */}
      <main className="max-w-[1540px] mx-auto px-4 sm:px-6 py-4 pb-20">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center glass-panel !rounded-3xl p-8 max-w-lg mx-auto">
            <div className="w-20 h-20 mx-auto rounded-full bg-peach/40 flex items-center justify-center text-4xl mb-4">
              🌸
            </div>
            <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">
              Không tìm thấy sản phẩm phù hợp
            </h3>
            <p className="text-xs sm:text-sm text-plumGray mb-6">
              Chúng tôi không tìm thấy hoa tươi nào khớp với từ khóa hoặc bộ lọc của bạn. Hãy thử
              tìm từ khóa khác hoặc xóa bộ lọc.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-dream-primary px-6 py-2.5 rounded-full text-xs font-semibold"
            >
              Xóa tất cả bộ lọc &amp; Xem lại 679 sản phẩm
            </button>
          </div>
        ) : viewMode === 'categories' ? (
          <div className="space-y-14">
            {categoriesToShow.map((cat) => {
              const prods = groupedByCategory[cat.slug] || [];
              const isExpanded = expandedCategories[cat.slug] || false;
              const visibleProds = isExpanded ? prods : prods.slice(0, 8);
              const hasMore = prods.length > 8;

              return (
                <section key={cat.slug} id={cat.slug} className="scroll-mt-36">
                  <div
                    className={`glass-panel !rounded-3xl p-6 sm:p-8 mb-6 bg-gradient-to-r ${cat.bgAccent} border ${cat.borderAccent} relative overflow-hidden`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                          <span className="text-2xl">{cat.icon}</span>
                          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                            {cat.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-forest text-white text-[11px] font-bold">
                            {prods.length} sản phẩm
                          </span>
                        </div>
                        <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-1">
                          {cat.tagline}
                        </div>
                        <p className="text-xs sm:text-sm text-plumGray leading-relaxed font-normal">
                          {cat.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 sm:self-start md:self-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentCategory(cat.slug);
                            setViewMode('grid');
                            setCurrentPage(1);
                            window.scrollTo({ top: 350, behavior: 'smooth' });
                          }}
                          className="btn-dream-glass text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap"
                          title="Chuyển sang chế độ lưới lọc chỉ cho danh mục này"
                        >
                          <span>Lọc toàn bộ {prods.length} mẫu</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {visibleProds.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        onOpenModal={setModalProduct}
                        onAddToCart={(item) => handleAddProduct(item, 1)}
                        onOrderZalo={handleOrderZaloSingle}
                      />
                    ))}
                  </div>

                  {hasMore && (
                    <div className="mt-8 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategories((prev) => ({
                            ...prev,
                            [cat.slug]: !prev[cat.slug],
                          }))
                        }
                        className="btn-dream-glass px-6 py-2.5 rounded-full text-xs font-semibold hover:border-forest transition-all"
                      >
                        {isExpanded
                          ? '▲ Thu gọn bớt sản phẩm'
                          : `▼ Xem thêm ${prods.length - 8} tác phẩm ${cat.name} khác`}
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {gridItems.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpenModal={setModalProduct}
                  onAddToCart={(item) => handleAddProduct(item, 1)}
                  onOrderZalo={handleOrderZaloSingle}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel !rounded-2xl p-4">
              <span className="text-xs text-plumGray font-medium">
                Hiển thị {gridStartIdx + 1} - {gridEndIdx} trên tổng số {filteredProducts.length}{' '}
                sản phẩm (Trang {safePage}/{totalPages})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 1}
                  className={`px-3 py-1.5 rounded-lg border border-charcoal/10 text-xs font-semibold transition-colors ${
                    safePage === 1
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-forest hover:text-white'
                  }`}
                >
                  ← Trước
                </button>

                {paginationRange.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                      page === safePage
                        ? 'bg-forest text-white shadow-xs'
                        : 'border border-charcoal/10 hover:bg-forest/10 text-charcoal'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage === totalPages}
                  className={`px-3 py-1.5 rounded-lg border border-charcoal/10 text-xs font-semibold transition-colors ${
                    safePage === totalPages
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-forest hover:text-white'
                  }`}
                >
                  Sau →
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Scroll-to-Top Trigger */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-10 h-10 rounded-full glass-panel shadow-md flex items-center justify-center text-forest hover:text-gold transition-colors"
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>

      {/* Product Quick View Modal */}
      <ProductDetailModal
        product={modalProduct}
        relatedProducts={relatedModalProducts}
        onClose={() => setModalProduct(null)}
        onSelectProduct={setModalProduct}
        onAddToCart={handleAddProduct}
        onViewCategory={(slug) => handleSelectCategory(slug)}
      />
    </>
  );
};
