import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Phone, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { mediaUrl } from '../../utils/media';

export const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    cartCount,
    openCart,
    savedSlugs,
    openBookmarks,
  } = useApp();

  const [logoFailed, setLogoFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isProducts = location.pathname.startsWith('/products');
  const isBlogs = location.pathname.startsWith('/blogs');

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2 transition-all">
        <nav className="w-full max-w-[1540px] mx-auto glass-panel !rounded-full px-5 sm:px-8 py-3 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-3.5 group shrink-0">
            {!logoFailed ? (
              <img
                src={mediaUrl('/branding/logo_header.png')}
                alt="Flower Box"
                className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-peach via-white to-lavender border border-white flex items-center justify-center text-lg shadow-sm">
                  🌸
                </span>
                <div>
                  <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-charcoal block leading-none">
                    Flower Box
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.22em] text-plumGray font-medium">
                    Say it with flowers
                  </span>
                </div>
              </div>
            )}
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-plumGray">
            <Link
              to="/"
              className={`hover:text-forest transition-colors relative py-1 ${
                isHome ? 'text-forest font-semibold' : ''
              }`}
            >
              <span>Trang Chủ</span>
              {isHome && (
                <span className="absolute -bottom-0.5 left-0 w-full h-0.5 bg-forest rounded-full" />
              )}
            </Link>

            <Link
              to="/products"
              className={`hover:text-forest transition-colors flex items-center gap-1.5 relative py-1 ${
                isProducts ? 'text-forest font-semibold' : ''
              }`}
              title="Xem toàn bộ 679 sản phẩm theo 18 danh mục"
            >
              <span>Bộ Sưu Tập</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-forest/10 text-forest font-bold">
                679
              </span>
              {isProducts && (
                <span className="absolute -bottom-0.5 left-0 w-full h-0.5 bg-forest rounded-full" />
              )}
            </Link>

            <Link
              to="/blogs"
              className={`hover:text-forest transition-colors flex items-center gap-1.5 relative py-1 ${
                isBlogs ? 'text-forest font-semibold' : ''
              }`}
              title="Khám phá 77 bài viết tri thức & nghệ thuật hoa"
            >
              <span>Tri Thức Hoa</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-forest/10 text-forest font-bold">
                77
              </span>
              {isBlogs && (
                <span className="absolute -bottom-0.5 left-0 w-full h-0.5 bg-forest rounded-full" />
              )}
            </Link>

            <Link to="/#services" className="hover:text-forest transition-colors">
              Dịch Vụ
            </Link>

            <Link
              to="/#ai-studio"
              className="hover:text-forest transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-roseQuartz" />
              <span>AI Florist</span>
            </Link>

            <Link to="/#contract-form" className="hover:text-forest transition-colors">
              Liên Hệ
            </Link>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {(isBlogs || savedSlugs.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  if (isBlogs) {
                    openBookmarks();
                  } else {
                    navigate('/blogs#saved');
                  }
                }}
                className="btn-dream-glass !py-2 !px-3 text-xs flex items-center gap-1.5 !rounded-full"
                title="Bài viết đã lưu"
              >
                <Heart className="w-3.5 h-3.5 text-roseQuartz fill-roseQuartz" />
                <span className="hidden md:inline font-medium">Đã Lưu</span>
                <span className="w-5 h-5 rounded-full bg-roseQuartz/15 text-roseQuartz text-[11px] flex items-center justify-center font-bold">
                  {savedSlugs.length}
                </span>
              </button>
            )}

            <a
              href="tel:02866600707"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest/5 hover:bg-forest/10 text-forest text-xs font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-gold" />
              <span>028 666 00 707</span>
            </a>

            <button
              type="button"
              onClick={openCart}
              aria-label="Mở giỏ hoa"
              className="btn-dream-glass !py-2 !px-3.5 sm:!px-4 text-xs sm:text-sm flex items-center gap-2 !rounded-full"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden xs:inline">Giỏ Hoa</span>
              <span
                id="cart-badge"
                className="w-5 h-5 rounded-full bg-roseQuartz text-white text-[11px] flex items-center justify-center font-bold"
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu điều hướng"
              className="lg:hidden w-9 h-9 rounded-full bg-white/80 border border-charcoal/10 flex items-center justify-center text-charcoal hover:text-forest transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 max-w-[1540px] mx-auto glass-panel !rounded-3xl p-4 space-y-2 shadow-xl">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className={`block px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                isHome ? 'bg-forest text-white' : 'text-charcoal hover:bg-forest/5'
              }`}
            >
              Trang Chủ Flower Box
            </Link>
            <Link
              to="/products"
              onClick={closeMobileMenu}
              className={`flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                isProducts ? 'bg-forest text-white' : 'text-charcoal hover:bg-forest/5'
              }`}
            >
              <span>Bộ Sưu Tập Sản Phẩm</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold font-bold">679</span>
            </Link>
            <Link
              to="/blogs"
              onClick={closeMobileMenu}
              className={`flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                isBlogs ? 'bg-forest text-white' : 'text-charcoal hover:bg-forest/5'
              }`}
            >
              <span>Tri Thức &amp; Góc Nhìn Hoa</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold font-bold">77</span>
            </Link>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/#ai-studio"
                onClick={closeMobileMenu}
                className="px-3 py-2 rounded-xl bg-peach/30 text-charcoal text-xs font-semibold text-center"
              >
                ✨ AI Florist Studio
              </Link>
              <Link
                to="/#contract-form"
                onClick={closeMobileMenu}
                className="px-3 py-2 rounded-xl bg-forest/8 text-forest text-xs font-semibold text-center"
              >
                Liên Hệ &amp; Hợp Đồng
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
