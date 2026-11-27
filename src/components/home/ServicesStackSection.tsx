import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SERVICE_BANNERS } from '../../data/homeData';
import { useApp } from '../../context/AppContext';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

const SERVICE_INTERVAL = 10000;

export const ServicesStackSection: React.FC = () => {
  const { showToast } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [swapState, setSwapState] = useState<'idle' | 'up' | 'down'>('idle');
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartYRef = useRef(0);
  const dragDeltaRef = useRef(0);
  const isSwappingRef = useRef(false);
  const isPausedRef = useRef(false);
  const progressStartRef = useRef<number>(performance.now());
  const swapTimerRef = useRef<number | null>(null);

  isPausedRef.current = isPaused || isDragging;

  const swapToNext = useCallback((direction: 'up' | 'down' = 'up') => {
    if (isSwappingRef.current) return;
    isSwappingRef.current = true;
    setSwapState(direction);

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
    }

    swapTimerRef.current = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICE_BANNERS.length);
      setSwapState('idle');
      progressStartRef.current = performance.now();
      isSwappingRef.current = false;
    }, 380);
  }, []);

  const goToCard = useCallback((idx: number) => {
    if (isSwappingRef.current) return;
    setActiveIndex(idx);
    progressStartRef.current = performance.now();
  }, []);

  useEffect(() => {
    let rafId = 0;
    progressStartRef.current = performance.now();

    const tick = (now: number) => {
      if (!isPausedRef.current && !isSwappingRef.current) {
        const elapsed = now - progressStartRef.current;
        if (elapsed >= SERVICE_INTERVAL) {
          swapToNext('up');
        }
      } else {
        progressStartRef.current = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, [swapToNext]);

  useEffect(() => {
    if (!isDragging) return;

    const onPointerMove = (e: PointerEvent) => {
      const delta = e.clientY - dragStartYRef.current;
      dragDeltaRef.current = delta;
      setDragDeltaY(Math.max(-110, Math.min(110, delta)));
    };

    const onPointerUp = () => {
      setIsDragging(false);
      const finalDelta = dragDeltaRef.current;
      setDragDeltaY(0);
      dragDeltaRef.current = 0;

      if (Math.abs(finalDelta) > 42) {
        swapToNext(finalDelta < 0 ? 'up' : 'down');
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [isDragging, swapToNext]);

  const current = SERVICE_BANNERS[activeIndex];
  const total = SERVICE_BANNERS.length;

  return (
    <section
      id="services"
      className="w-full max-w-[1560px] mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-12 scroll-mt-20"
    >
      <div className="mb-7 sm:mb-9">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-charcoal leading-tight">
          Dịch Vụ Hoa Tươi &amp; Nghệ Thuật Không Gian
        </h2>
      </div>

      <div className="glass-panel p-8 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Dynamic Service Info */}
          <div className="lg:col-span-5 space-y-4">
            <div key={current.id} className="trust-detail-animate space-y-4">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-roseQuartz block">
                {current.tag}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-plumGray leading-relaxed">{current.desc}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {current.badges.map((b) => (
                  <span
                    key={b}
                    className="px-3.5 py-1.5 rounded-full bg-white/90 border border-charcoal/10 text-xs font-medium text-charcoal shadow-xs"
                  >
                    ✓ {b}
                  </span>
                ))}
              </div>
              <div className="pt-4 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      `🌸 Flower Box đã ghi nhận yêu cầu tư vấn ${current.title}! Chuyên viên sẽ liên hệ trong 15 phút.`
                    )
                  }
                  className="btn-dream-primary !py-3 !px-7 text-sm"
                >
                  {current.cta}
                </button>
                <a href="#ai-studio" className="btn-dream-glass !py-3 !px-6 text-sm">
                  Phối Bằng AI Florist →
                </a>
              </div>
            </div>

            {/* Quick Flashcard Selector Dots */}
            <div className="flex items-center gap-2 pt-3">
              {SERVICE_BANNERS.map((banner, idx) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => goToCard(idx)}
                  aria-label={`Chọn dịch vụ ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-7 bg-forest'
                      : 'w-2 bg-charcoal/20 hover:bg-charcoal/40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right: Vertical Flashcards Stack */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <div
              className="service-stack-container"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {SERVICE_BANNERS.map((item, idx) => {
                const diff = (((idx - activeIndex) % total) + total) % total;
                const isFront = diff === 0;

                let style: React.CSSProperties;
                if (isFront) {
                  if (isDragging) {
                    const rot = dragDeltaY * 0.04;
                    style = {
                      transform: `translate3d(0px, ${dragDeltaY}px, 20px) scale(0.99) rotate(${rot}deg)`,
                      zIndex: 30,
                      opacity: 1,
                    };
                  } else if (swapState !== 'idle') {
                    style = {
                      transition:
                        'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
                      transform:
                        swapState === 'down'
                          ? 'translate3d(0, 55px, 40px) scale(0.97) rotate(1.5deg)'
                          : 'translate3d(0, -55px, 40px) scale(0.97) rotate(-1.5deg)',
                      zIndex: 30,
                      opacity: 0.6,
                    };
                  } else {
                    style = {
                      transform: 'translate3d(0px, 0px, 0px) scale(1)',
                      zIndex: 30,
                      opacity: 1,
                    };
                  }
                } else if (diff === 1) {
                  style = {
                    transform: 'translate3d(0px, 16px, -30px) scale(0.96)',
                    zIndex: 20,
                    opacity: 0.88,
                  };
                } else if (diff === 2) {
                  style = {
                    transform: 'translate3d(0px, 32px, -60px) scale(0.92)',
                    zIndex: 10,
                    opacity: 0.72,
                  };
                } else {
                  style = {
                    transform: 'translate3d(0px, 48px, -90px) scale(0.88)',
                    zIndex: 5,
                    opacity: 0,
                    pointerEvents: 'none',
                  };
                }

                return (
                  <div
                    key={item.id}
                    className={`service-stack-card ${isFront && isDragging ? 'is-dragging' : ''}`}
                    style={style}
                    onPointerDown={
                      isFront
                        ? (e) => {
                            if (isSwappingRef.current) return;
                            dragStartYRef.current = e.clientY;
                            dragDeltaRef.current = 0;
                            setIsDragging(true);
                          }
                        : undefined
                    }
                    onClick={
                      !isFront && (diff === 1 || diff === 2)
                        ? () => goToCard(idx)
                        : undefined
                    }
                  >
                    <img
                      src={mediaUrl(item.image)}
                      alt={item.title}
                      onError={(e) => handleImageFallback(e, item.title)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent flex items-end p-5 sm:p-7 pointer-events-none">
                      <div className="text-white">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 mb-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-white">
                            {item.tag}
                          </span>
                        </div>
                        <h4 className="font-serif text-lg sm:text-2xl font-bold leading-tight">
                          {item.title}
                        </h4>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 mt-4 text-[11px] font-medium text-plumGray select-none">
              <span className="w-5 h-5 rounded-full bg-white border border-charcoal/10 flex items-center justify-center text-xs shadow-xs text-forest">
                ↕
              </span>
              <span>Kéo lên / thả xuống để đổi thẻ flashcard (hoặc tự động sau 10s)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
