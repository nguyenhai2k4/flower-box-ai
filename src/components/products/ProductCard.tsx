import React from 'react';
import { Eye, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface ProductCardProps {
  product: Product;
  onOpenModal: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onOrderZalo: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenModal,
  onAddToCart,
  onOrderZalo,
}) => {
  return (
    <div className="glass-card !rounded-2xl overflow-hidden flex flex-col justify-between group relative">
      {/* Card Top Image Container */}
      <div
        className="relative w-full aspect-[4/5] bg-porcelain overflow-hidden cursor-pointer"
        onClick={() => onOpenModal(product)}
      >
        <img
          src={mediaUrl(product.image)}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover prod-img-zoom"
          onError={(e) => handleImageFallback(e, product.title)}
        />

        {/* Category Tag & SKU Badge */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold text-forest shadow-xs truncate max-w-[60%]">
            {product.category_name}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-charcoal/70 backdrop-blur-md text-white text-[10px] font-mono font-medium shrink-0">
            {product.sku}
          </span>
        </div>

        {/* Hover Action Bar */}
        <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 p-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(product);
            }}
            className="w-10 h-10 rounded-full bg-white text-forest hover:bg-forest hover:text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            title="Xem Chi Tiết Tác Phẩm"
            aria-label="Xem chi tiết tác phẩm"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            className="w-10 h-10 rounded-full bg-forest text-white hover:bg-forestDark flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            title="Thêm Vào Giỏ Hoa"
            aria-label="Thêm vào giỏ hoa"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOrderZalo(product);
            }}
            className="w-10 h-10 rounded-full bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center shadow-lg transition-transform hover:scale-110 text-sm"
            title="Tư vấn nhanh qua Zalo"
            aria-label="Tư vấn nhanh qua Zalo"
          >
            💬
          </button>
        </div>
      </div>

      {/* Card Body Content */}
      <div className="p-4 flex flex-col justify-between flex-grow">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-gold block mb-1">
            {product.category_name}
          </span>
          <h3
            onClick={() => onOpenModal(product)}
            className="font-serif text-base sm:text-lg font-bold text-charcoal leading-snug line-clamp-2 hover:text-forest transition-colors cursor-pointer"
            title={product.title}
          >
            {product.title}
          </h3>
        </div>

        <div className="pt-3 mt-3 border-t border-charcoal/5 flex items-center justify-between gap-2">
          <div>
            <span className="block font-bold text-forest font-serif text-base">
              {product.formatted_price}
            </span>
            <span className="text-[9px] text-plumGray block">Giá tham khảo</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal(product)}
            className="px-3 py-1.5 rounded-lg bg-forest/8 hover:bg-forest hover:text-white text-forest text-xs font-semibold transition-all"
          >
            Chi Tiết
          </button>
        </div>
      </div>
    </div>
  );
};
