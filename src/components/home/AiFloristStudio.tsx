import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareShare, RotateCcw, Square, Wand2 } from 'lucide-react';
import { AI_QUICK_PROMPTS } from '../../data/homeData';
import type { AiConcept } from '../../types';
import { useApp } from '../../context/AppContext';
import { useFloristChat } from '../../context/FloristChatContext';
import { ChatMessageList } from '../chat/ChatMessageList';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface AiFloristStudioProps {
  externalRequest?: { prompt: string; seq: number } | null;
}

const DEFAULT_CONCEPT: AiConcept = {
  title: 'Bó Hoa Sắc Phấn Mơ Màng',
  price: 1500000,
  recipe:
    'Tìm kiếm trên toàn bộ 679 mẫu hoa Flower Box — nếu chưa có mẫu khớp 100%, AI Florist sẽ tự động phác thảo ảnh bó hoa độc bản đúng mô tả của bạn.',
  badge: 'Flower Box Studio',
  image: '/products/dip-le-8-3/bo-hoa-chuc-mung-ngay-08-03-fbqn09.jpg',
};

export const AiFloristStudio: React.FC<AiFloristStudioProps> = ({ externalRequest }) => {
  const { addToCart } = useApp();
  const {
    messages,
    status,
    error,
    sendPrompt,
    stop,
    regenerate,
    resetChat,
    openWidget,
    activeShowcase,
    selectCatalogPreview,
    selectBespokePreview,
  } = useFloristChat();

  const [promptInput, setPromptInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const chatListRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastSeqRef = useRef<number>(0);

  const isGenerating = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (messages.length > 0) {
      setDrawerOpen(true);
    }
  }, [messages.length]);

  useEffect(() => {
    if (chatListRef.current) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  }, [messages, status]);

  useEffect(() => {
    if (!externalRequest?.prompt || externalRequest.seq === lastSeqRef.current) return;
    lastSeqRef.current = externalRequest.seq;
    setDrawerOpen(true);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    sendPrompt(externalRequest.prompt);
  }, [externalRequest, sendPrompt]);

  const handleSubmitText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isGenerating) return;
    setDrawerOpen(true);
    setPromptInput('');
    sendPrompt(trimmed);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitText(promptInput);
  };

  const handleReset = () => {
    resetChat();
    setDrawerOpen(false);
    setPromptInput('');
  };

  const isBespokePreview = activeShowcase?.kind === 'bespoke';
  const previewTitle =
    activeShowcase?.kind === 'bespoke'
      ? activeShowcase.concept.title
      : activeShowcase?.kind === 'catalog'
      ? activeShowcase.product.title
      : DEFAULT_CONCEPT.title;

  const previewPrice =
    activeShowcase?.kind === 'bespoke'
      ? activeShowcase.concept.estimated_price
      : activeShowcase?.kind === 'catalog'
      ? activeShowcase.product.price
      : DEFAULT_CONCEPT.price;

  const previewImage =
    activeShowcase?.kind === 'bespoke'
      ? activeShowcase.concept.image_url || DEFAULT_CONCEPT.image
      : activeShowcase?.kind === 'catalog'
      ? activeShowcase.product.image
      : DEFAULT_CONCEPT.image;

  const previewBadge =
    activeShowcase?.kind === 'bespoke'
      ? activeShowcase.concept.is_edit
        ? 'AI Bespoke • Đã chỉnh sửa'
        : 'AI Bespoke Phác Thảo'
      : activeShowcase?.kind === 'catalog'
      ? `${activeShowcase.product.category_name} • ${activeShowcase.product.sku}`
      : DEFAULT_CONCEPT.badge;

  const previewRecipe =
    activeShowcase?.kind === 'bespoke'
      ? activeShowcase.concept.recipe
      : activeShowcase?.kind === 'catalog'
      ? activeShowcase.product.visual_description
      : DEFAULT_CONCEPT.recipe;

  return (
    <section
      ref={sectionRef}
      id="ai-studio"
      className="studio-clean-texture py-16 sm:py-24 px-6 sm:px-10 lg:px-16 relative scroll-mt-20"
    >
      <div className="w-full max-w-[1520px] mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold text-charcoal tracking-tight">
            Trò Chuyện Cùng <span className="italic font-normal text-roseQuartz">AI Florist</span>
          </h2>
          <p className="text-xs sm:text-sm text-plumGray mt-3 max-w-2xl mx-auto">
            Tìm kiếm thông minh trên toàn bộ 679 mẫu hoa Flower Box — nếu chưa có mẫu khớp 100%, AI tự động phác thảo ảnh bó hoa độc bản theo đúng mô tả của bạn.
          </p>
        </div>

        {/* Prompt Form */}
        <div className="w-full max-w-4xl mx-auto">
          <form
            onSubmit={handleFormSubmit}
            className="relative bg-white/95 backdrop-blur-md border border-charcoal/15 rounded-[28px] p-3 sm:p-4 shadow-[0_18px_48px_rgba(45,42,50,0.08)] focus-within:border-roseQuartz/60 focus-within:shadow-[0_20px_52px_rgba(232,122,144,0.16)] transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3.5 flex-1 px-3 py-2.5">
                <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-peach to-lavender border border-white flex items-center justify-center text-lg shrink-0 shadow-xs">
                  ✨
                </span>
                <input
                  id="ai-prompt-input"
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  disabled={isGenerating}
                  placeholder="Mô tả dịp tặng, ngân sách, tông màu hoặc loài hoa bạn muốn tìm / phác thảo..."
                  className="w-full bg-transparent focus:outline-none text-sm sm:text-base text-charcoal placeholder:text-plumGray/80 disabled:opacity-60"
                  required
                />
              </div>
              {isGenerating ? (
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-charcoal text-white text-sm sm:text-base font-medium hover:bg-charcoal/85 transition-all shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Dừng</span>
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn-dream-primary !py-3.5 !px-8 !text-sm sm:!text-base shrink-0 cursor-pointer"
                >
                  <span>Tìm &amp; Phác Thảo</span>
                  <span>→</span>
                </button>
              )}
            </div>
          </form>

          {/* Suggested Clickable Prompt Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
            <span className="text-xs text-plumGray font-medium mr-1">Gợi ý nhanh:</span>
            {AI_QUICK_PROMPTS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleSubmitText(chip.prompt)}
                className={`text-xs sm:text-sm px-4 py-2 rounded-full bg-white ${chip.hoverClass} border border-charcoal/10 text-charcoal/85 hover:text-charcoal shadow-xs transition-all cursor-pointer`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Interactive AI Consultation Thread & Matched/Bespoke Bouquet Preview */}
        {drawerOpen && (
          <div className="w-full max-w-6xl mx-auto mt-12 pt-10 border-t border-charcoal/10 trust-detail-animate">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-charcoal">
                  Phiên Tư Vấn &amp; Phác Thảo Trực Tiếp
                </span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={openWidget}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-forest hover:text-gold font-medium cursor-pointer"
                >
                  <MessageSquareShare className="w-3.5 h-3.5" />
                  <span>Tiếp tục ở khung chat nổi</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-plumGray hover:text-charcoal underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm mới phiên</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left: Multi-Turn AI Conversation Thread */}
              <div className="lg:col-span-7 bg-white/90 border border-charcoal/10 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-sm min-h-[460px]">
                <div
                  ref={chatListRef}
                  className="chat-scroll space-y-4 max-h-[420px] overflow-y-auto pr-2"
                >
                  <ChatMessageList
                    messages={messages}
                    status={status}
                    onSelectProduct={selectCatalogPreview}
                    onSelectBespoke={selectBespokePreview}
                    onQuickPrompt={(p) => handleSubmitText(p)}
                  />
                  {error && (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-2">
                      <span>Không thể kết nối tới AI Florist. Vui lòng thử lại.</span>
                      <button
                        type="button"
                        onClick={() => regenerate()}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 cursor-pointer"
                      >
                        Thử lại
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-3 mt-4 border-t border-charcoal/10 flex items-center justify-between text-xs text-plumGray">
                  <span>Nhập thêm vào ô trên để tinh chỉnh mẫu hoặc đổi màu/giấy gói</span>
                  <span className="font-mono text-forest">Cloudflare Agents • Workers AI • R2</span>
                </div>
              </div>

              {/* Right: Live Matched or Bespoke Generated Bouquet Showcase */}
              <div className="lg:col-span-5 bg-white/90 border border-charcoal/10 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-sm min-h-[460px]">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-plumGray flex items-center gap-1.5">
                      {isBespokePreview && <Wand2 className="w-3.5 h-3.5 text-gold" />}
                      {isBespokePreview
                        ? 'Bản Phác Thảo Độc Bản (AI)'
                        : activeShowcase
                        ? 'Mẫu Có Sẵn Đề Xuất'
                        : 'Mẫu Tiêu Biểu Studio'}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-cream border border-forest/15 text-forest text-[11px] font-medium truncate max-w-[60%]">
                      {previewBadge}
                    </span>
                  </div>

                  {/* Image Frame */}
                  <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-charcoal/10 bg-porcelain flex items-center justify-center">
                    <img
                      src={mediaUrl(previewImage)}
                      alt={previewTitle}
                      className="w-full h-full object-cover transition-all duration-700"
                      onError={(e) => handleImageFallback(e, previewTitle)}
                    />

                    {isGenerating && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-9 h-9 rounded-full border-2 border-forest border-t-transparent animate-spin mb-3" />
                        <p className="font-serif italic text-xl text-charcoal">
                          AI Florist đang tìm mẫu &amp; phác thảo...
                        </p>
                        <span className="text-xs text-plumGray mt-1">
                          Đối chiếu 679 sản phẩm hoặc vẽ mẫu độc bản riêng cho bạn
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product Breakdown */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal leading-snug">
                        {previewTitle}
                      </h3>
                      <strong className="font-serif text-xl font-bold text-forest shrink-0">
                        {isBespokePreview ? '~' : ''}
                        {previewPrice.toLocaleString('vi-VN')} ₫
                      </strong>
                    </div>
                    <p className="text-xs sm:text-sm text-plumGray leading-relaxed">
                      {previewRecipe}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-charcoal/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-plumGray">
                    {isBespokePreview
                      ? '✓ Florist xác nhận hoa theo mùa & duyệt ảnh trước giao'
                      : '✓ Duyệt ảnh thực tế qua Zalo trước khi giao'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeShowcase?.kind === 'bespoke') {
                        addToCart({
                          id: `ai-bespoke-${activeShowcase.concept.image_interaction_id || Date.now()}`,
                          title: `${activeShowcase.concept.title} (AI Bespoke)`,
                          sku: 'AI-BESPOKE',
                          price: activeShowcase.concept.estimated_price,
                          formatted_price: `~${activeShowcase.concept.formatted_estimated_price}`,
                          image: previewImage,
                        });
                      } else if (activeShowcase?.kind === 'catalog') {
                        addToCart({
                          id: activeShowcase.product.id,
                          title: activeShowcase.product.title,
                          sku: activeShowcase.product.sku,
                          price: activeShowcase.product.price,
                          formatted_price: activeShowcase.product.formatted_price,
                          image: activeShowcase.product.image,
                        });
                      } else {
                        addToCart({
                          id: `studio-featured-${previewTitle}`,
                          title: previewTitle,
                          sku: 'FBQN-09',
                          price: previewPrice,
                          image: previewImage,
                        });
                      }
                    }}
                    className="btn-dream-primary !py-2.5 !px-5 !text-xs sm:!text-sm cursor-pointer"
                  >
                    {isBespokePreview ? '+ Đặt Mẫu Thiết Kế Này' : '+ Thêm Vào Giỏ Hoa'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
