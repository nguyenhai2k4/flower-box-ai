import React, { useEffect, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import type { Product } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface ProductDetailModalProps {
  product: Product | null;
  relatedProducts: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onViewCategory: (categorySlug: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  relatedProducts,
  onClose,
  onSelectProduct,
  onAddToCart,
  onViewCategory,
}) => {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleOrderZalo = () => {
    const message = encodeURIComponent(
      `Xin chào Flower Box! Tôi muốn được tư vấn và đặt mẫu hoa: "${product.title}" (Mã SKU: ${product.sku}) - Số lượng: ${qty}.`
    );
    window.open(`https://zalo.me/02866600707?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="glass-panel !rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto custom-scrollbar relative p-6 sm:p-8 bg-white/95 trust-detail-animate"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-charcoal/5 hover:bg-charcoal/10 text-charcoal flex items-center justify-center transition-colors z-20"
          title="Đóng"
          aria-label="Đóng chi tiết sản phẩm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Modal Left: Image */}
          <div className="space-y-3">
            <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden bg-porcelain border border-charcoal/5 relative shadow-inner group">
              <img
                src={mediaUrl(product.image)}
                alt={product.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => handleImageFallback(e, product.title)}
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold text-forest shadow-xs">
                  {product.category_name}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-forest text-cream text-[10px] font-bold shadow-xs">
                  Mã: {product.sku}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-plumGray px-1">
              <span>✦ Ảnh thực tế chụp tác phẩm gốc</span>
              <span className="text-forest font-medium">Bảo hành hoa tươi 3 - 7 ngày</span>
            </div>
          </div>

          {/* Modal Right: Info & Ordering */}
          <div className="space-y-5">
            <div>
              <div className="text-xs uppercase tracking-widest text-gold font-semibold mb-1">
                {product.category_name}
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal leading-tight">
                {product.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-2.5">
                <span className="text-2xl font-bold text-forest font-serif">
                  {product.formatted_price}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-gold/15 text-gold font-semibold">
                  Giá tham khảo / Thiết kế theo ngân sách
                </span>
              </div>
            </div>

            {/* Highlights Checklist */}
            <div className="bg-forest/5 rounded-2xl p-4 border border-forest/10 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-charcoal">
                <span className="text-forest">✓</span>
                <span>
                  <strong>100% Hoa tươi cao cấp:</strong> Tuyển chọn kỹ càng từ nguồn hoa nhập khẩu
                  &amp; Đà Lạt
                </span>
              </div>
              <div className="flex items-center gap-2 text-charcoal">
                <span className="text-forest">✓</span>
                <span>
                  <strong>Miễn phí thiệp &amp; banner:</strong> Viết tay trang trọng hoặc in ấn logo
                  công ty
                </span>
              </div>
              <div className="flex items-center gap-2 text-charcoal">
                <span className="text-forest">✓</span>
                <span>
                  <strong>Xác nhận hình ảnh:</strong> Gửi ảnh chụp thực tế thành phẩm trước khi giao
                  hàng
                </span>
              </div>
              <div className="flex items-center gap-2 text-charcoal">
                <span className="text-forest">✓</span>
                <span>
                  <strong>Giao hỏa tốc 2H:</strong> Đội ngũ giao nhận chuyên nghiệp bảo quản hoa
                  trong thùng/túi an toàn
                </span>
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-charcoal">Số lượng:</span>
                <div className="flex items-center border border-charcoal/15 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="px-3 py-1.5 text-charcoal hover:bg-porcelain font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-xs font-semibold text-charcoal min-w-[2.5rem] text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => prev + 1)}
                    className="px-3 py-1.5 text-charcoal hover:bg-porcelain font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="btn-dream-primary w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Thêm Vào Giỏ Hoa</span>
                </button>

                <button
                  type="button"
                  onClick={handleOrderZalo}
                  className="w-full py-3 rounded-xl font-semibold text-xs bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <span>💬 Tư Vấn Nhanh Qua Zalo</span>
                </button>
              </div>

              <a
                href="tel:02866600707"
                className="w-full py-2.5 rounded-xl text-center text-xs text-forest hover:text-gold font-semibold border border-forest/20 hover:border-gold transition-colors block"
              >
                📞 Gọi Hotline Đặt Hoa Nhanh: 028 666 00 707
              </a>
            </div>

            {/* Same Category Teaser */}
            {relatedProducts.length > 0 && (
              <div className="pt-4 border-t border-charcoal/10">
                <div className="text-xs font-semibold text-charcoal mb-2 flex items-center justify-between">
                  <span>Tác phẩm cùng danh mục:</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewCategory(product.category_slug);
                    }}
                    className="text-forest hover:text-gold text-[11px] underline"
                  >
                    Xem tất cả →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => onSelectProduct(rel)}
                      className="glass-card !rounded-xl p-1.5 cursor-pointer hover:border-forest transition-colors flex items-center gap-2"
                    >
                      <img
                        src={mediaUrl(rel.image)}
                        alt={rel.title}
                        className="w-12 h-12 object-cover rounded-lg shrink-0"
                        onError={(e) => handleImageFallback(e, rel.title)}
                      />
                      <div className="overflow-hidden">
                        <span className="block text-[10px] font-semibold text-charcoal truncate">
                          {rel.title}
                        </span>
                        <span className="block text-[9px] text-forest font-serif font-bold">
                          {rel.formatted_price}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
