import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BOUTIQUES } from '../../data/homeData';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

const CF_INTERVAL = 5000;

export const HeroCoverflow: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(6);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const progressStartRef = useRef<number>(performance.now());
  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let rafId = 0;
    progressStartRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - progressStartRef.current;
      const pct = Math.min(100, (elapsed / CF_INTERVAL) * 100);
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${pct}%`;
      }
      if (elapsed >= CF_INTERVAL) {
        progressStartRef.current = now;
        setActiveIndex((prev) => (prev + 1) % BOUTIQUES.length);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const goTo = useCallback((newIndex: number) => {
    const total = BOUTIQUES.length;
    setActiveIndex(((newIndex % total) + total) % total);
    progressStartRef.current = performance.now();
  }, []);

  const total = BOUTIQUES.length;
  const baseStep = isMobile ? 46 : 115;
  const centerOffset = isMobile ? 88 : 220;
  const activeItem = BOUTIQUES[activeIndex];
  const counterText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} • ${activeItem.name}`;

  return (
    <section id="hero-boutiques" className="pt-8 pb-16 sm:pt-12 sm:pb-20 overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 text-center mb-6 sm:mb-8">
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-semibold text-charcoal leading-[1.1] tracking-tight">
          Gói Ghém Cảm Xúc Trong Từng
          <br className="hidden sm:inline" />{' '}
          <span className="italic font-normal text-roseQuartz">Nhánh Hoa Tinh Tuyển.</span>
        </h1>
      </div>

      <div className="relative w-full max-w-[1600px] mx-auto px-4 sm:px-8">
        <div className="coverflow-stage" aria-label="Bộ sưu tập hoa nổi bật">
          {BOUTIQUES.map((item, idx) => {
            let diff = idx - activeIndex;
            if (diff > Math.floor(total / 2)) diff -= total;
            if (diff < -Math.floor(total / 2)) diff += total;

            const absDiff = Math.abs(diff);
            const isCenter = diff === 0;
            const sign = diff > 0 ? 1 : -1;
            const translateX = sign * (centerOffset + (absDiff - 1) * baseStep);
            const translateZ = -absDiff * 40;
            const rotateY = sign * -38;
            const scale = Math.max(0.72, 0.96 - absDiff * 0.03);

            const style: React.CSSProperties = isCenter
              ? {
                  transform: 'translate3d(0px, 0px, 100px) rotateY(0deg) scale(1.08)',
                  zIndex: 50,
                  opacity: 1,
                  filter: 'brightness(1)',
                }
              : {
                  transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  zIndex: 40 - absDiff,
                  opacity: absDiff > 6 ? 0 : Math.max(0.45, 1 - absDiff * 0.08),
                  filter: `brightness(${Math.max(0.85, 1 - absDiff * 0.022)})`,
                };

            return (
              <div
                key={item.name}
                className={`cf-item ${isCenter ? 'is-center' : ''}`}
                style={style}
                onClick={() => {
                  if (!isCenter) goTo(idx);
                }}
              >
                <img
                  src={mediaUrl(item.img)}
                  alt={item.name}
                  onError={(e) => handleImageFallback(e, item.name)}
                />
              </div>
            );
          })}
        </div>

        {/* Coverflow Controls & 5-Second Auto-Advance Indicator */}
        <div className="flex flex-col items-center justify-center gap-3 mt-4 px-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Mẫu trước"
              className="w-9 h-9 rounded-full bg-white/75 hover:bg-white border border-white flex items-center justify-center text-charcoal shadow-sm transition-all cursor-pointer"
            >
              ←
            </button>
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium tracking-widest uppercase text-plumGray">
                {counterText}
              </span>
              <div className="cf-progress-track">
                <div ref={progressFillRef} className="cf-progress-fill" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Mẫu tiếp theo"
              className="w-9 h-9 rounded-full bg-white/75 hover:bg-white border border-white flex items-center justify-center text-charcoal shadow-sm transition-all cursor-pointer"
            >
              →
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-4">
            <a href="#ai-studio" className="btn-dream-primary">
              <span>✨ Thiết Kế Bó Hoa Riêng</span>
            </a>
            <Link to="/products" className="btn-dream-glass">
              <span>Khám Phá 679 Mẫu Hoa →</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
