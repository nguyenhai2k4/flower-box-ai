import React, { useEffect, useState } from 'react';
import { Camera, Clock, Flower2, Mail } from 'lucide-react';
import { STATIONARY_COORDINATES, TRUST_POINTS } from '../../data/homeData';
import type { TrustIconKey } from '../../types';

const TRUST_HIGHLIGHT_DURATION = 10000;

function renderTrustIcon(iconKey: TrustIconKey) {
  switch (iconKey) {
    case 'freshness':
      return <Flower2 className="w-6 h-6 text-roseQuartz" />;
    case 'preview':
      return <Camera className="w-6 h-6 text-softLilac" />;
    case 'delivery':
      return <Clock className="w-6 h-6 text-roseQuartz" />;
    case 'stationery':
      return <Mail className="w-6 h-6 text-softLilac" />;
  }
}

export const BrandTrustSection: React.FC = () => {
  const [currentTrustIndex, setCurrentTrustIndex] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!isPaused) {
        setActiveCardIndex((prev) => (prev + 1) % 6);
      }
    }, TRUST_HIGHLIGHT_DURATION);
    return () => window.clearInterval(interval);
  }, [isPaused]);

  const data = TRUST_POINTS[currentTrustIndex];
  const scale = isMobile ? 0.78 : 1;

  return (
    <section
      id="brand-trust"
      className="w-full max-w-[1560px] mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-12 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headline + Interactive TOC */}
        <div className="lg:col-span-5 space-y-4">
          <div className="mb-2">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-bold text-charcoal leading-tight">
              Chuẩn Mực Dịch Vụ &amp; Niềm Tin
            </h2>
          </div>

          <div className="space-y-2.5">
            {TRUST_POINTS.map((item, idx) => {
              const isActive = idx === currentTrustIndex;
              return (
                <div
                  key={item.commitmentLabel}
                  className={`toc-item ${isActive ? 'active' : ''}`}
                  onClick={() => setCurrentTrustIndex(idx)}
                  onMouseEnter={() => setCurrentTrustIndex(idx)}
                >
                  <span
                    className={`text-xs font-mono uppercase tracking-wider block mb-0.5 ${
                      isActive ? 'text-gold' : 'text-plumGray'
                    }`}
                  >
                    {item.commitmentLabel}
                  </span>
                  <h3 className="toc-item-title">{item.tocTitle}</h3>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Stationary Radial Cards & Testimonial */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          <div key={currentTrustIndex} className="trust-detail-animate w-full flex flex-col items-center">
            <div className="orbit-stage-wrapper relative my-1">
              <div className="w-[285px] h-[285px] rounded-full border border-dashed border-charcoal/20 absolute pointer-events-none" />
              <div className="w-[195px] h-[195px] rounded-full border border-dashed border-gold/30 absolute pointer-events-none" />

              {/* Central Hub Circle */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-[2px] border-charcoal bg-white/95 backdrop-blur-md shadow-[0_12px_28px_rgba(45,42,50,0.08)] flex flex-col items-center justify-center relative z-20 group cursor-pointer transition-transform hover:scale-105">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-peach/50 via-white to-lavender/50 border border-charcoal/15 flex items-center justify-center shadow-xs mb-1 group-hover:rotate-6 transition-transform">
                  {renderTrustIcon(data.iconKey)}
                </div>
                <span className="font-serif text-sm font-bold text-charcoal tracking-wide leading-none">
                  Flower Box
                </span>
                <span className="text-[8px] uppercase tracking-[0.22em] text-forest font-semibold mt-0.5">
                  Standard
                </span>
              </div>

              {/* 6 Stationary Explanations */}
              <div className="absolute inset-0 pointer-events-none">
                {data.pills.map((text, i) => {
                  const pos = STATIONARY_COORDINATES[i] || { x: 0, y: 0 };
                  const tx = Math.round(pos.x * scale);
                  const ty = Math.round(pos.y * scale);
                  const isIlluminated = i === activeCardIndex;

                  return (
                    <div
                      key={text}
                      className={`orbit-card-pure ${isIlluminated ? 'is-illuminated' : ''}`}
                      style={
                        {
                          '--tx': `${tx}px`,
                          '--ty': `${ty}px`,
                          transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px))`,
                          pointerEvents: 'auto',
                        } as React.CSSProperties
                      }
                      onClick={() => setActiveCardIndex(i)}
                      onMouseEnter={() => setIsPaused(true)}
                      onMouseLeave={() => setIsPaused(false)}
                    >
                      <span className="card-dot" />
                      <span className="card-text">{text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Customer Feedback Card */}
            <div className="w-full max-w-lg bg-white/90 backdrop-blur-md border border-charcoal/15 rounded-xl p-3 sm:p-3.5 shadow-[0_6px_20px_rgba(45,42,50,0.05)] text-center mt-2">
              <p className="font-serif italic text-xs sm:text-sm text-charcoal leading-relaxed mb-1.5">
                {data.quote}
              </p>
              <div className="flex items-center justify-center gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-forest text-gold text-[10px] font-bold flex items-center justify-center shrink-0">
                  {data.author.split(' ').pop()?.charAt(0) || 'F'}
                </span>
                <strong className="text-charcoal font-semibold text-xs">{data.author}</strong>
                <span className="text-plumGray font-medium text-[11px]">• {data.role}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
