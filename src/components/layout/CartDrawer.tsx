import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVnd, handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    updateCartQty,
    removeCartItem,
    checkoutDemo,
    checkoutViaZalo,
  } = useApp();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, closeCart]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-xs transition-opacity duration-300 ${
        isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={closeCart}
      aria-hidden={!isCartOpen}
    >
      <aside
        className={`fixed inset-y-0 right-0 max-w-md w-full bg-white/95 backdrop-blur-xl shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
        aria-label="Giỏ hoa của bạn"
      >
        {/* Drawer Header */}
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between pb-4 border-b border-charcoal/10">
            <div className="flex items-center gap-2">
              <span className="text-lg">🌸</span>
              <h3 className="font-serif text-xl font-bold text-charcoal">Giỏ Hoa Của Bạn</h3>
              <span className="px-2 py-0.5 rounded-full bg-forest text-white text-[11px] font-semibold">
                {cartCount}
              </span>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Đóng giỏ hoa"
              className="w-8 h-8 rounded-full bg-charcoal/5 hover:bg-charcoal/10 flex items-center justify-center text-charcoal transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-plumGray mt-2">
            Miễn phí thiệp lụa viết tay &amp; duyệt ảnh thực tế trước khi giao
          </p>

          {/* Items List */}
          <div className="divide-y divide-charcoal/5 overflow-y-auto custom-scrollbar my-3 flex-1 pr-1">
            {cart.length === 0 ? (
              <div className="py-14 text-center text-plumGray space-y-3">
                <span className="text-4xl block">🧺</span>
                <p className="text-xs sm:text-sm">Giỏ hoa của bạn đang trống</p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <Link
                    to="/products"
                    onClick={closeCart}
                    className="text-xs text-forest font-semibold underline hover:text-gold"
                  >
                    Khám phá 679 mẫu hoa
                  </Link>
                  <span className="text-plumGray/40">•</span>
                  <Link
                    to="/#ai-studio"
                    onClick={closeCart}
                    className="text-xs text-roseQuartz font-semibold underline"
                  >
                    Phối cùng AI Florist
                  </Link>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div key={String(item.id)} className="py-3.5 flex items-center gap-3">
                  <img
                    src={mediaUrl(item.image)}
                    alt={item.title}
                    className="w-14 h-14 object-cover rounded-xl border border-charcoal/5 shrink-0 bg-porcelain"
                    onError={(e) => handleImageFallback(e, item.title)}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-charcoal truncate">{item.title}</h4>
                    <span className="text-[10px] text-plumGray block font-mono truncate">
                      Mã: {item.sku}
                    </span>
                    <span className="text-xs font-serif font-bold text-forest">
                      {item.formatted_price}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center border border-charcoal/15 rounded-lg bg-porcelain">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        className="px-2 py-0.5 text-xs text-charcoal hover:bg-white rounded-l-lg"
                        aria-label="Giảm số lượng"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-semibold text-charcoal">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        className="px-2 py-0.5 text-xs text-charcoal hover:bg-white rounded-r-lg"
                        aria-label="Tăng số lượng"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      className="text-plumGray hover:text-roseQuartz text-xs p-1"
                      title="Xóa"
                      aria-label="Xóa khỏi giỏ"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="pt-4 border-t border-charcoal/10 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-plumGray font-medium">Tổng giá trị tạm tính:</span>
            <strong className="text-xl font-bold text-forest font-serif">
              {formatVnd(cartTotal)}
            </strong>
          </div>
          <p className="text-[11px] text-plumGray italic">
            * Giá đã bao gồm thiệp cao cấp &amp; miễn phí giao hàng bán kính 5km.
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={checkoutViaZalo}
              className="btn-dream-primary w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2"
            >
              <span>💬 Đặt Hàng Qua Zalo OA</span>
            </button>
            <button
              type="button"
              onClick={checkoutDemo}
              className="btn-dream-glass w-full py-2.5 rounded-xl font-semibold text-xs text-center"
            >
              ✨ Xác Nhận Đặt Nhanh (Demo)
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
