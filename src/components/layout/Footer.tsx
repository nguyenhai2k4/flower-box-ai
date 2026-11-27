import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Phone } from 'lucide-react';
import { mediaUrl } from '../../utils/media';

export const Footer: React.FC = () => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <footer className="border-t border-charcoal/10 bg-white/60 backdrop-blur-md relative z-10 mt-12">
      <div className="w-full max-w-[1560px] mx-auto px-6 sm:px-10 lg:px-16 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        {/* Col 1: Brand Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {!logoFailed ? (
              <img
                src={mediaUrl('/branding/logo_footer.png')}
                alt="Flower Box"
                className="h-9 sm:h-10 w-auto object-contain"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-forest text-gold flex items-center justify-center text-sm font-bold shadow-xs">
                  FB
                </span>
                <span className="font-serif text-2xl font-bold text-charcoal">Flower Box</span>
              </div>
            )}
          </div>
          <p className="text-xs text-charcoal/80 font-medium italic">
            “Không chỉ là hoa, chúng tôi truyền tải cảm xúc của bạn”
          </p>
          <p className="text-[11px] text-plumGray leading-relaxed">
            Công ty TNHH Thuận Lê • Nghệ thuật hoa tươi đương đại, quà tặng và sự kiện sang trọng.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-medium text-forest">
            <Link to="/products" className="hover:text-gold transition-colors">
              679 Sản phẩm
            </Link>
            <span className="text-plumGray/40">•</span>
            <Link to="/blogs" className="hover:text-gold transition-colors">
              77 Bài viết
            </Link>
            <span className="text-plumGray/40">•</span>
            <Link to="/#ai-studio" className="hover:text-gold transition-colors">
              AI Florist
            </Link>
          </div>
        </div>

        {/* Col 2: Showrooms */}
        <div>
          <h4 className="font-semibold text-charcoal mb-3 text-xs uppercase tracking-wider">
            Hệ Thống Showroom
          </h4>
          <ul className="space-y-2.5 text-xs text-plumGray">
            <li>
              <strong className="text-charcoal block">Showroom Hai Bà Trưng:</strong>
              74E Hai Bà Trưng, P. Bến Nghé, Quận 1, TP.HCM
              <br />
              Tel: <a href="tel:02838248824" className="hover:text-forest">(028) 3824 8824</a>
            </li>
            <li>
              <strong className="text-charcoal block">Showroom Đinh Tiên Hoàng:</strong>
              88 Đinh Tiên Hoàng, P. Đa Kao, Quận 1, TP.HCM
              <br />
              Tel: <a href="tel:02839102525" className="hover:text-forest">(028) 3910 2525</a>
            </li>
          </ul>
        </div>

        {/* Col 3: Customer Service */}
        <div>
          <h4 className="font-semibold text-charcoal mb-3 text-xs uppercase tracking-wider">
            Dịch Vụ Khách Hàng
          </h4>
          <ul className="space-y-2 text-xs text-plumGray">
            <li>Chính sách bảo hành hoa tươi 3 ngày</li>
            <li>Giao hỏa tốc nội thành 90 phút</li>
            <li>Hỗ trợ xuất hóa đơn VAT điện tử</li>
            <li>
              Hotline:{' '}
              <a href="tel:02866600707" className="text-forest font-semibold hover:text-gold">
                028 666 00 707
              </a>
            </li>
            <li>
              Email:{' '}
              <a href="mailto:contact@flowerbox.com.vn" className="hover:text-forest">
                contact@flowerbox.com.vn
              </a>
            </li>
          </ul>
        </div>

        {/* Col 4: Social */}
        <div>
          <h4 className="font-semibold text-charcoal mb-3 text-xs uppercase tracking-wider">
            Kết Nối Cùng Flower Box
          </h4>
          <div className="flex items-center gap-3 mb-3">
            <a
              href="https://www.instagram.com/flowerboxvn/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Flower Box"
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-charcoal/10 shadow-xs flex items-center justify-center text-charcoal hover:text-roseQuartz hover:scale-110 hover:shadow-md transition-all"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.facebook.com/flowerbox.com.vn/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Flower Box"
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-charcoal/10 shadow-xs flex items-center justify-center text-charcoal hover:text-blue-600 hover:scale-110 hover:shadow-md transition-all font-bold text-xs"
            >
              FB
            </a>
            <a
              href="https://zalo.me/02866600707"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Zalo OA Flower Box"
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-charcoal/10 shadow-xs flex items-center justify-center text-charcoal hover:text-blue-600 hover:scale-110 hover:shadow-md transition-all"
            >
              <span className="font-sans font-extrabold tracking-tighter text-[13px] text-blue-600">
                Zalo
              </span>
            </a>
            <a
              href="tel:02866600707"
              aria-label="Hotline Flower Box"
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-charcoal/10 shadow-xs flex items-center justify-center text-charcoal hover:text-forest hover:scale-110 hover:shadow-md transition-all"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
          <div className="text-[11px] text-plumGray">
            07:00 – 21:30 (Mở cửa tất cả các ngày trong tuần)
          </div>
        </div>
      </div>

      <div className="border-t border-charcoal/10 py-3.5 text-center text-[11px] text-plumGray/75">
        © 2026 Flower Box • Công ty TNHH Thuận Lê. All rights reserved.
      </div>
    </footer>
  );
};
