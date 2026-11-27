import React, { useEffect, useRef, useState } from 'react';
import {
  MessageCircleHeart,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useFloristChat } from '../../context/FloristChatContext';
import { useApp } from '../../context/AppContext';
import { ChatMessageList } from './ChatMessageList';

const OCCASION_CHIPS = [
  {
    label: '💐 Sinh nhật vợ',
    prompt: 'Tư vấn bó hoa tặng sinh nhật vợ thích nhẹ nhàng pastel, ngân sách dưới 1.5 triệu',
  },
  {
    label: '🎂 Sinh nhật bé',
    prompt: 'Gợi ý hoa tặng sinh nhật bé gái tươi sáng, dễ thương, an toàn không có hoa ly',
  },
  {
    label: '🎓 Tốt nghiệp đại học',
    prompt: 'Tìm bó hoa chúc mừng tốt nghiệp đại học trẻ trung, năng động',
  },
  {
    label: '🏢 Khai trương',
    prompt: 'Gợi ý kệ hoa hoặc lan hồ điệp chúc mừng khai trương đối tác sang trọng tầm 2-3 triệu',
  },
  {
    label: '📍 Showroom & Giao hàng',
    prompt: 'Địa chỉ showroom Flower Box ở đâu và chính sách giao hàng, duyệt ảnh trước khi giao như thế nào?',
  },
];

export const FloatingFloristChat: React.FC = () => {
  const {
    messages,
    status,
    error,
    sendPrompt,
    stop,
    regenerate,
    resetChat,
    isWidgetOpen,
    openWidget,
    closeWidget,
  } = useFloristChat();
  const { cartCount, openCart } = useApp();

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (!isWidgetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWidget();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWidgetOpen, closeWidget]);

  useEffect(() => {
    if (isWidgetOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isWidgetOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBusy) return;
    sendPrompt(input);
    setInput('');
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isWidgetOpen && (
        <button
          type="button"
          onClick={openWidget}
          aria-label="Mở trợ lý tư vấn hoa AI Florist"
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full bg-forest text-cream shadow-[0_14px_34px_rgba(27,56,43,0.34)] border border-gold/45 hover:bg-forestDark hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gold/20 border border-gold/50">
            <MessageCircleHeart className="w-4 h-4 text-goldLight" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-forest" />
          </span>
          <div className="text-left leading-tight">
            <span className="block text-xs font-semibold tracking-wide">AI Florist</span>
            <span className="block text-[10px] text-goldLight/90">Tư vấn &amp; chọn hoa 24/7</span>
          </div>
        </button>
      )}

      {/* Floating Chat Panel */}
      {isWidgetOpen && (
        <section
          aria-label="Trợ lý tư vấn hoa AI Florist"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[430px] h-[min(670px,84vh)] z-50 flex flex-col rounded-[28px] bg-white/97 backdrop-blur-xl border border-forest/15 shadow-[0_24px_64px_rgba(27,56,43,0.24)] overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-forest text-cream flex items-center justify-between gap-2 border-b border-gold/25">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-gold/20 border border-gold/45 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-goldLight" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-semibold leading-tight truncate">
                  Flower Box AI Florist
                </h3>
                <p className="text-[11px] text-cream/75 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>679 mẫu hoa • Tư vấn theo dịp &amp; ngân sách</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={openCart}
                  title="Mở giỏ hoa"
                  className="relative p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-goldLight" />
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-gold text-forest text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                </button>
              )}
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetChat}
                  title="Làm mới cuộc trò chuyện"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-cream/85" />
                </button>
              )}
              <button
                type="button"
                onClick={closeWidget}
                aria-label="Đóng khung chat"
                className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-cream" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gradient-to-b from-cream/65 to-white"
          >
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-white border border-forest/10 shadow-xs space-y-2">
                  <p className="font-serif text-xl font-semibold text-forest">
                    Xin chào! Bạn đang tìm hoa cho dịp nào? 🌸
                  </p>
                  <p className="text-xs text-plumGray leading-relaxed">
                    Hãy mô tả bó hoa mong muốn (loài hoa, tông màu, ngân sách) hoặc dịp tặng
                    (sinh nhật vợ, sinh nhật bé, tốt nghiệp, khai trương...) để mình lọc ngay
                    mẫu đẹp nhất từ 679 thiết kế của Flower Box.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-plumGray px-1">
                    Gợi ý nhanh theo dịp
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {OCCASION_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => sendPrompt(chip.prompt)}
                        className="text-left text-xs px-3 py-2 rounded-2xl bg-white border border-charcoal/10 hover:border-gold hover:bg-cream text-charcoal transition-all cursor-pointer shadow-xs"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <ChatMessageList
                messages={messages}
                status={status}
                compact
                onQuickPrompt={(p) => sendPrompt(p)}
                onNavigate={closeWidget}
              />
            )}

            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-2">
                <span>Có lỗi kết nối tới AI Florist. Vui lòng thử lại.</span>
                <button
                  type="button"
                  onClick={() => regenerate()}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-medium hover:bg-rose-700 cursor-pointer shrink-0"
                >
                  Thử lại
                </button>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-charcoal/10 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isBusy}
              placeholder="Mô tả bó hoa, dịp tặng hoặc ngân sách..."
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-porcelain border border-charcoal/12 text-xs sm:text-sm text-charcoal placeholder:text-plumGray/75 focus:outline-none focus:border-forest/50 disabled:opacity-60"
            />
            {isBusy ? (
              <button
                type="button"
                onClick={stop}
                title="Dừng phản hồi"
                className="w-10 h-10 rounded-2xl bg-charcoal text-white flex items-center justify-center hover:bg-charcoal/85 transition-colors cursor-pointer shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Gửi tin nhắn"
                className="w-10 h-10 rounded-2xl bg-forest text-cream flex items-center justify-center hover:bg-forestDark disabled:opacity-45 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </section>
      )}
    </>
  );
};
