import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FLOWER_CATALOG, GALLERY_FILTER_CATEGORIES } from '../../data/homeData';
import type { FlowerCatalogItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface KineticGallerySectionProps {
  onSendFlowerToAi: (flowerName: string) => void;
}

export const KineticGallerySection: React.FC<KineticGallerySectionProps> = ({
  onSendFlowerToAi,
}) => {
  const { addToCart, showToast } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Tất Cả');
  const [modalFlower, setModalFlower] = useState<FlowerCatalogItem | null>(null);

  useEffect(() => {
    if (!modalFlower) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalFlower(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalFlower]);

  const rows = useMemo(() => {
    const baseItems =
      selectedCategory === 'Tất Cả'
        ? FLOWER_CATALOG
        : FLOWER_CATALOG.filter((f) => f.categoryTags.includes(selectedCategory));

    const sourceList = baseItems.length > 0 ? baseItems : FLOWER_CATALOG;
    // Pad small filtered subsets to at least 12 items so the marquee row fills the viewport seamlessly
    const normalizedList: FlowerCatalogItem[] = [];
    while (normalizedList.length < 12) {
      normalizedList.push(...sourceList);
    }
    const baseSlice = normalizedList.slice(0, 12);

    return [0, 1, 2, 3, 4].map((rowIdx) => {
      const offset = (rowIdx * 3) % baseSlice.length;
      const shifted = [...baseSlice.slice(offset), ...baseSlice.slice(0, offset)];
      return {
        rowIdx,
        directionClass:
          rowIdx % 2 === 0 ? (rowIdx === 4 ? 'marquee-left-slow' : 'marquee-left') : 'marquee-right',
        items: [...shifted, ...shifted],
      };
    });
  }, [selectedCategory]);

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    showToast(`🌸 Bộ sưu tập: ${category}`);
  };

  return (
    <section id="products" className="py-14 sm:py-20 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-roseQuartz">
          Curated Collection
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-charcoal mt-1.5">
          Bộ Sưu Tập Sản Phẩm Hoa Tươi
        </h2>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-forest/10 via-gold/10 to-transparent border border-forest/15">
          <div>
            <span className="text-[11px] font-bold text-forest uppercase tracking-wider block">
              Kho Lưu Trữ 679 Tác Phẩm Hoa
            </span>
            <p className="text-xs text-plumGray mt-0.5">
              Khám phá toàn bộ 679 sản phẩm theo 18 danh mục độc bản: Lan hồ điệp, Bình hoa nghệ
              thuật, Hộp hoa cao cấp, Kệ hoa khai trương...
            </p>
          </div>
          <Link
            to="/products"
            className="btn-dream-primary !py-2.5 !px-5 text-xs font-semibold whitespace-nowrap flex items-center gap-2 !rounded-full shadow-sm hover:scale-105 transition-transform"
          >
            <span>Mở Trang Sản Phẩm (679 Mẫu)</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* Single Row Category Filter */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs">
          {GALLERY_FILTER_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryClick(category)}
              className={`prod-filter-btn whitespace-nowrap px-4 py-2 rounded-full font-medium transition-all ${
                selectedCategory === category ? 'active' : ''
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Kinetic Rows Moving in Alternating Directions */}
      <div className="kinetic-gallery-wrapper">
        {rows.map((row) => (
          <div key={row.rowIdx} className={`marquee-row ${row.directionClass}`}>
            {row.items.map((flower, idx) => (
              <div
                key={`${row.rowIdx}-${flower.name}-${idx}`}
                className="flower-square-tile"
                onClick={() => setModalFlower(flower)}
              >
                <img
                  src={mediaUrl(flower.img)}
                  alt={flower.name}
                  loading="lazy"
                  onError={(e) => handleImageFallback(e, flower.name)}
                />
                <div className="flower-tile-overlay">
                  <span className="font-serif text-sm font-semibold text-white leading-tight">
                    {flower.name}
                  </span>
                  <span className="text-[10px] text-white/85 mt-0.5">Nhấn xem ý nghĩa →</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 text-center">
        <Link
          to="/products"
          className="btn-dream-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-semibold text-xs sm:text-sm shadow-md hover:scale-105 transition-all"
        >
          <span>Khám Phá Toàn Bộ 679 Tác Phẩm Theo 18 Danh Mục</span>
          <span className="text-gold">✦</span>
          <span>Mở Trang Sản Phẩm Chi Tiết →</span>
        </Link>
      </div>

      {/* Flower Detail Pop-Up Modal */}
      {modalFlower && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/35 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalFlower(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="glass-panel max-w-xl w-full p-6 sm:p-8 relative trust-detail-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalFlower(null)}
              aria-label="Đóng cửa sổ"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/85 hover:bg-white border border-white flex items-center justify-center text-charcoal shadow-sm cursor-pointer"
            >
              ✕
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5">
                <div className="aspect-square rounded-2xl overflow-hidden border border-white shadow-md">
                  <img
                    src={mediaUrl(modalFlower.img)}
                    alt={modalFlower.name}
                    className="w-full h-full object-cover"
                    onError={(e) => handleImageFallback(e, modalFlower.name)}
                  />
                </div>
              </div>

              <div className="sm:col-span-7 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-peach/65 text-charcoal text-[11px] font-medium">
                  {modalFlower.origin}
                </span>
                <div>
                  <h3 className="font-serif text-3xl font-semibold text-charcoal leading-tight">
                    {modalFlower.name}
                  </h3>
                  <p className="font-serif italic text-sm text-plumGray">{modalFlower.botanical}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/65 border border-white space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-roseQuartz block">
                    Ngôn ngữ loài hoa
                  </span>
                  <p className="text-xs text-charcoal leading-relaxed">{modalFlower.meaning}</p>
                </div>

                <p className="text-xs text-plumGray">
                  <strong className="text-charcoal">Phù hợp dịp:</strong> {modalFlower.occasion}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <span className="text-[11px] text-plumGray block">Thiết kế từ</span>
                    <strong className="font-serif text-xl font-bold text-charcoal">
                      {modalFlower.price}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          id: `signature-${modalFlower.name}`,
                          title: modalFlower.name,
                          sku: 'FB-SIGNATURE',
                          price: modalFlower.numericPrice,
                          image: modalFlower.img,
                        });
                        setModalFlower(null);
                      }}
                      className="btn-dream-glass !py-2.5 !px-3.5 !text-xs"
                    >
                      + Giỏ Hoa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const flowerName = modalFlower.name;
                        setModalFlower(null);
                        onSendFlowerToAi(flowerName);
                      }}
                      className="btn-dream-primary !py-2.5 !px-4 !text-xs"
                    >
                      ✨ Phối với AI Studio
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
