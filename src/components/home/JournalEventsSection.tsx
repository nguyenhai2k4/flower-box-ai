import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOME_ARTICLES, HOME_BLOG_SETS, HOME_EVENTS } from '../../data/homeData';
import type { HomeArticle } from '../../types';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

const BLOG_CYCLE_INTERVAL = 10000;
const EVENT_DISPLAY_DURATION = 5000;

export const JournalEventsSection: React.FC = () => {
  // Left Column: Blog Sets (2 sets of 4 cards)
  const [activeSetIndex, setActiveSetIndex] = useState(0);
  const [slidingOutSet, setSlidingOutSet] = useState<number | null>(null);
  const [isBlogPaused, setIsBlogPaused] = useState(false);
  const blogPauseRef = useRef(false);
  blogPauseRef.current = isBlogPaused;

  // Right Column: Events Feed (5 events, 1 hero + 4 secondary)
  const [activeEventTopIndex, setActiveEventTopIndex] = useState(0);
  const [isEventSliding, setIsEventSliding] = useState(false);
  const [isHeroEntering, setIsHeroEntering] = useState(false);
  const [isEventPaused, setIsEventPaused] = useState(false);
  const eventPauseRef = useRef(false);
  eventPauseRef.current = isEventPaused;
  const eventTransitioningRef = useRef(false);

  // Modal state
  const [modalArticle, setModalArticle] = useState<HomeArticle | null>(null);

  const switchBlogSet = useCallback((nextIndex: number) => {
    setSlidingOutSet((prev) => {
      void prev;
      return activeSetIndex;
    });
    window.setTimeout(() => {
      setSlidingOutSet(null);
      setActiveSetIndex(nextIndex);
    }, 450);
  }, [activeSetIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!blogPauseRef.current) {
        setActiveSetIndex((prev) => {
          const next = (prev + 1) % HOME_BLOG_SETS.length;
          setSlidingOutSet(prev);
          window.setTimeout(() => {
            setSlidingOutSet(null);
          }, 450);
          return next;
        });
      }
    }, BLOG_CYCLE_INTERVAL);
    return () => window.clearInterval(timer);
  }, []);

  const promoteEventIndex = useCallback((targetIdx: number) => {
    if (eventTransitioningRef.current) return;
    eventTransitioningRef.current = true;
    setIsEventSliding(true);

    window.setTimeout(() => {
      setActiveEventTopIndex(targetIdx);
      setIsEventSliding(false);
      setIsHeroEntering(true);

      window.setTimeout(() => {
        setIsHeroEntering(false);
        eventTransitioningRef.current = false;
      }, 400);
    }, 350);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!eventPauseRef.current && !eventTransitioningRef.current) {
        setActiveEventTopIndex((prev) => {
          const next = (prev + 1) % HOME_EVENTS.length;
          eventTransitioningRef.current = true;
          setIsEventSliding(true);

          window.setTimeout(() => {
            setActiveEventTopIndex(next);
            setIsEventSliding(false);
            setIsHeroEntering(true);

            window.setTimeout(() => {
              setIsHeroEntering(false);
              eventTransitioningRef.current = false;
            }, 400);
          }, 350);

          return prev;
        });
      }
    }, EVENT_DISPLAY_DURATION);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!modalArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalArticle]);

  const openModalById = (id: string) => {
    const found = HOME_ARTICLES[id];
    if (found) setModalArticle(found);
  };

  const orderedEvents = HOME_EVENTS.map(
    (_, idx) => HOME_EVENTS[(activeEventTopIndex + idx) % HOME_EVENTS.length]
  );
  const topEvent = orderedEvents[0];
  const secondaryEvents = orderedEvents.slice(1);

  return (
    <section
      id="journal"
      className="w-full max-w-[1560px] mx-auto px-6 sm:px-10 lg:px-16 py-14 sm:py-20 scroll-mt-20"
    >
      <div className="mb-8 sm:mb-10">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-charcoal leading-tight">
          Góc Nhìn Nghệ Thuật &amp; Sự Kiện Đương Đại
        </h2>
      </div>

      {/* 2/3 Blog + 1/3 Event Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* LEFT COLUMN (2/3): BLOG POSTS */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-charcoal/10 h-12">
            <div className="flex items-center gap-3">
              <h3 className="font-serif text-2xl font-bold text-charcoal">
                Bài Viết &amp; Tri Thức Hoa
              </h3>
              <div className="hidden sm:flex items-center gap-1.5">
                {HOME_BLOG_SETS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => switchBlogSet(idx)}
                    aria-label={`Xem bộ bài viết ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeSetIndex ? 'w-5 bg-forest' : 'w-1.5 bg-charcoal/20'
                    }`}
                  />
                ))}
              </div>
            </div>
            <Link
              to="/blogs"
              className="text-xs font-semibold text-forest hover:text-gold transition-colors flex items-center gap-1"
            >
              <span>Xem tất cả 77 bài viết</span>
              <span>→</span>
            </Link>
          </div>

          <div
            className="sets-grid-viewport mt-6 flex-1"
            onMouseEnter={() => setIsBlogPaused(true)}
            onMouseLeave={() => setIsBlogPaused(false)}
          >
            {HOME_BLOG_SETS.map((setCards, setIdx) => {
              const isActive = setIdx === activeSetIndex && slidingOutSet !== setIdx;
              const isSlidingOut = slidingOutSet === setIdx;
              return (
                <div
                  key={setIdx}
                  className={`set-slide grid grid-cols-1 sm:grid-cols-2 gap-5 h-full ${
                    isActive ? 'active' : ''
                  } ${isSlidingOut ? 'slide-out-left' : ''}`}
                >
                  {setCards.map((post) => (
                    <article
                      key={post.id}
                      onClick={() => openModalById(post.id)}
                      className="flora-clean-card overflow-hidden rounded-2xl group cursor-pointer hover:shadow-[0_16px_36px_rgba(27,56,43,0.12)] transition-all flex flex-col justify-between h-full"
                    >
                      <div className="flex flex-col">
                        <div className="relative w-full aspect-[16/9] overflow-hidden">
                          <img
                            src={mediaUrl(post.img)}
                            alt={post.alt}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            onError={(e) => handleImageFallback(e, post.alt)}
                          />
                          <span
                            className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold shadow-xs ${
                              post.badgeVariant === 'featured'
                                ? 'bg-forest text-gold uppercase tracking-wider'
                                : 'bg-white/90 backdrop-blur-md text-charcoal'
                            }`}
                          >
                            {post.badge}
                          </span>
                        </div>
                        <div className="p-4 sm:p-5 space-y-2">
                          <div className="flex items-center gap-2 text-[11px] text-plumGray">
                            <span>{post.date}</span>
                            <span>•</span>
                            <span>{post.readTime}</span>
                          </div>
                          <h4 className="font-serif text-base sm:text-lg font-bold text-charcoal group-hover:text-forest transition-colors leading-snug line-clamp-2">
                            {post.title}
                          </h4>
                          <p className="text-xs text-plumGray line-clamp-2 leading-relaxed">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center justify-between text-xs font-semibold text-forest mt-auto">
                        <span>Đọc chi tiết</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (1/3): EVENT POSTS */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-center pb-3 border-b border-charcoal/10 h-12">
            <h3 className="font-serif text-2xl font-bold text-charcoal">Sự Kiện Nổi Bật</h3>
          </div>

          <div
            id="event-feed-container"
            className={`mt-6 flex-1 flex flex-col justify-between h-full ${
              isEventSliding ? 'event-feed-sliding' : ''
            }`}
            onMouseEnter={() => setIsEventPaused(true)}
            onMouseLeave={() => setIsEventPaused(false)}
          >
            {/* 1. Enlarged Hero Event Card */}
            <article
              onClick={() => openModalById(topEvent.id)}
              className={`event-hero-card ${
                isHeroEntering ? 'event-hero-enter' : ''
              } flora-clean-card overflow-hidden rounded-2xl group cursor-pointer hover:shadow-[0_16px_36px_rgba(27,56,43,0.12)] transition-all flex flex-col justify-between w-full shrink-0`}
            >
              <div className="flex flex-col">
                <div className="relative w-full aspect-[16/9] overflow-hidden">
                  <img
                    src={mediaUrl(topEvent.img)}
                    alt={topEvent.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => handleImageFallback(e, topEvent.title)}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-forest text-gold text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                    {topEvent.tag}
                  </span>
                </div>
                <div className="p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px] text-plumGray">
                    <span className="font-mono text-forest font-semibold">{topEvent.time}</span>
                    <span>•</span>
                    <span>📍 {topEvent.location}</span>
                  </div>
                  <h4 className="font-serif text-base sm:text-lg font-bold text-charcoal group-hover:text-forest transition-colors leading-snug line-clamp-2">
                    {topEvent.title}
                  </h4>
                  <p className="text-xs text-plumGray line-clamp-2 leading-relaxed">
                    {topEvent.desc}
                  </p>
                </div>
              </div>
              <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center justify-between text-xs font-semibold text-forest mt-auto">
                <span>Chi tiết sự kiện</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </article>

            {/* 2. Secondary Event Cards (flush left thumbnail) */}
            {secondaryEvents.map((ev, idx) => {
              const globalIdx = (activeEventTopIndex + 1 + idx) % HOME_EVENTS.length;
              return (
                <article
                  key={ev.id}
                  onClick={() => promoteEventIndex(globalIdx)}
                  className="event-secondary-card flora-clean-card rounded-2xl overflow-hidden group cursor-pointer hover:bg-white transition-all shadow-xs hover:shadow-md flex items-stretch h-[82px] sm:h-[88px] w-full shrink-0"
                >
                  <div className="w-28 sm:w-32 shrink-0 relative overflow-hidden h-full">
                    <img
                      src={mediaUrl(ev.img)}
                      alt={ev.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => handleImageFallback(e, ev.title)}
                    />
                  </div>
                  <div className="p-2.5 sm:p-3 flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex items-center gap-1.5 text-[10px] text-plumGray mb-1">
                      <span className="font-mono text-forest font-semibold uppercase tracking-wider">
                        {ev.tag}
                      </span>
                      <span>•</span>
                      <span className="truncate">{ev.time.split('•')[0]}</span>
                    </div>
                    <h5 className="font-serif text-xs sm:text-sm font-bold text-charcoal group-hover:text-forest transition-colors leading-snug truncate mb-0.5">
                      {ev.title}
                    </h5>
                    <p className="text-[11px] text-plumGray line-clamp-1 leading-relaxed">
                      {ev.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Article & Event Reading Modal */}
      {modalArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-charcoal/60 backdrop-blur-md transition-opacity duration-300"
          onClick={() => setModalArticle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-y-auto p-6 sm:p-10 trust-detail-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalArticle(null)}
              aria-label="Đóng bài viết"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-charcoal/5 hover:bg-charcoal/10 flex items-center justify-center text-charcoal text-lg font-bold transition-colors"
            >
              ✕
            </button>
            <div className="mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-forest text-gold text-xs font-semibold uppercase tracking-wider mb-2">
                {modalArticle.tag}
              </span>
              <div className="flex items-center gap-2 text-xs text-plumGray">
                <span>📅 {modalArticle.date}</span>
                <span>•</span>
                <span>✍️ {modalArticle.author}</span>
              </div>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mb-4">
              {modalArticle.title}
            </h3>
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden mb-6 shadow-sm">
              <img
                src={mediaUrl(modalArticle.img)}
                alt={modalArticle.title}
                className="w-full h-full object-cover"
                onError={(e) => handleImageFallback(e, modalArticle.title)}
              />
            </div>
            <div
              className="prose max-w-none text-charcoal/80 text-sm sm:text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: modalArticle.content }}
            />
            {modalArticle.relatedBadge && (
              <div className="mt-6 p-4 rounded-xl bg-peach/20 border border-peach/40 text-xs font-semibold text-forest flex flex-wrap items-center justify-between gap-3">
                <span>🌸 {modalArticle.relatedBadge}</span>
                <Link
                  to="/blogs"
                  onClick={() => setModalArticle(null)}
                  className="text-forest underline hover:text-gold"
                >
                  Khám phá kho 77 bài viết →
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
