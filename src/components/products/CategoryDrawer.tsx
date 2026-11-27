import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ProductCategory } from '../../types';
import { useApp } from '../../context/AppContext';

interface CategoryDrawerProps {
  categories: ProductCategory[];
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
}

export const CategoryDrawer: React.FC<CategoryDrawerProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
}) => {
  const { isCategoryDrawerOpen, closeCategoryDrawer } = useApp();

  useEffect(() => {
    if (!isCategoryDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCategoryDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCategoryDrawerOpen, closeCategoryDrawer]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-xs transition-opacity duration-300 ${
        isCategoryDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={closeCategoryDrawer}
      aria-hidden={!isCategoryDrawerOpen}
    >
      <aside
        className={`fixed inset-y-0 left-0 max-w-sm w-full bg-white/95 backdrop-blur-xl shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-out ${
          isCategoryDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
        aria-label="18 danh mục hoa tươi"
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between pb-4 border-b border-charcoal/10">
            <div>
              <h3 className="font-serif text-xl font-bold text-charcoal">18 Danh Mục Hoa Tươi</h3>
              <p className="text-[11px] text-plumGray">Flower Box Curated Categories</p>
            </div>
            <button
              type="button"
              onClick={closeCategoryDrawer}
              aria-label="Đóng danh mục"
              className="w-8 h-8 rounded-full bg-charcoal/5 hover:bg-charcoal/10 flex items-center justify-center text-charcoal transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5 overflow-y-auto custom-scrollbar my-4 pr-1 flex-1">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    closeCategoryDrawer();
                    onSelectCategory(cat.slug);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between text-xs transition-colors group ${
                    isActive ? 'bg-forest/10 border border-forest/20' : 'hover:bg-forest/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base shrink-0">{cat.icon}</span>
                    <div className="min-w-0">
                      <strong className="block text-charcoal group-hover:text-forest truncate">
                        {cat.name}
                      </strong>
                      <span className="text-[10px] text-plumGray truncate block max-w-[200px]">
                        {cat.badge}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-forest/10 text-forest font-bold shrink-0">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-charcoal/10">
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              closeCategoryDrawer();
            }}
            className="btn-dream-glass w-full py-2.5 rounded-xl text-xs font-semibold"
          >
            Xem Tất Cả 679 Sản Phẩm
          </button>
        </div>
      </aside>
    </div>
  );
};
