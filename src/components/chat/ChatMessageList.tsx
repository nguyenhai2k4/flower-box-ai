import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  MapPin,
  Palette,
  Plus,
  Search,
  Sparkles,
  Wand2,
  X,
  ZoomIn,
} from 'lucide-react';
import type {
  BespokeBouquetOutput,
  CatalogProductMatch,
  FloristUIMessage,
  SearchCatalogOutput,
} from '../../../shared/chatTypes';
import { useApp } from '../../context/AppContext';
import { handleImageFallback } from '../../utils/imageFallback';
import { mediaUrl } from '../../utils/media';

interface ChatMessageListProps {
  messages: FloristUIMessage[];
  status: 'submitted' | 'streaming' | 'ready' | 'error';
  compact?: boolean;
  onSelectProduct?: (product: CatalogProductMatch) => void;
  onSelectBespoke?: (concept: BespokeBouquetOutput) => void;
  onQuickPrompt?: (prompt: string) => void;
  onNavigate?: () => void;
}

/**
 * Safe inline markdown renderer (supports **bold**, *italic*, `code`, and bullet lists)
 * without using dangerouslySetInnerHTML.
 */
function renderInlineTokens(line: string): React.ReactNode[] {
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = line.split(regex);
  return parts.map((segment, idx) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-charcoal">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    if (segment.startsWith('*') && segment.endsWith('*') && segment.length > 2) {
      return (
        <em key={idx} className="italic text-plumGray">
          {segment.slice(1, -1)}
        </em>
      );
    }
    if (segment.startsWith('`') && segment.endsWith('`') && segment.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-charcoal/5 font-mono text-[11px] text-forest"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

function FormattedText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
        if (headingMatch) {
          return (
            <p key={i} className="font-semibold text-forest pt-1">
              {renderInlineTokens(headingMatch[1])}
            </p>
          );
        }
        const bulletMatch = trimmed.match(/^[-•*]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-gold mt-0.5 select-none">•</span>
              <span className="flex-1">{renderInlineTokens(bulletMatch[1])}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineTokens(trimmed)}</p>;
      })}
    </div>
  );
}

function openZaloBespokeBrief(queryText: string) {
  const msg = `Xin chào Flower Box, tôi muốn đặt thiết kế mẫu hoa riêng theo mô tả từ AI Florist:\n"${queryText}"\nVui lòng tư vấn hoa theo mùa và báo giá giúp tôi.`;
  window.open(
    'https://zalo.me/02866600707?text=' + encodeURIComponent(msg),
    '_blank',
    'noopener,noreferrer'
  );
}

function openZaloBespokeConcept(concept: BespokeBouquetOutput) {
  const resolvedImage = concept.image_url
    ? concept.image_url.startsWith('http')
      ? concept.image_url
      : `${window.location.origin}${mediaUrl(concept.image_url)}`
    : '';
  const msg = [
    'Xin chào Flower Box, tôi muốn đặt mẫu hoa thiết kế riêng (AI Bespoke):',
    `• Tên mẫu: ${concept.title}`,
    `• Thành phần: ${concept.recipe}`,
    `• Tông màu: ${concept.color_palette}`,
    `• Ngân sách dự kiến: ~${concept.formatted_estimated_price}`,
    resolvedImage ? `• Ảnh phác thảo tham khảo: ${resolvedImage}` : '',
    'Vui lòng xác nhận hoa tươi theo mùa và báo giá giúp tôi nhé.',
  ]
    .filter(Boolean)
    .join('\n');

  window.open(
    'https://zalo.me/02866600707?text=' + encodeURIComponent(msg),
    '_blank',
    'noopener,noreferrer'
  );
}

interface CatalogResultCardsProps {
  output: SearchCatalogOutput;
  queryText: string;
  compact?: boolean;
  isBusy: boolean;
  onSelectProduct?: (product: CatalogProductMatch) => void;
  onQuickPrompt?: (prompt: string) => void;
  onNavigate?: () => void;
}

const CatalogResultCards: React.FC<CatalogResultCardsProps> = ({
  output,
  queryText,
  compact,
  isBusy,
  onSelectProduct,
  onQuickPrompt,
  onNavigate,
}) => {
  const { addToCart } = useApp();

  return (
    <div className="mt-2 space-y-2.5">
      {output.products.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-plumGray">
            <span className="inline-flex items-center gap-1 font-medium text-forest">
              <Sparkles className="w-3 h-3 text-gold" />
              {output.match_level === 'strong'
                ? 'Mẫu hoa có sẵn phù hợp nhất'
                : 'Mẫu hoa có sẵn gần giống nhất'}
            </span>
            {output.relaxed_fields.includes('price') && (
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px]">
                Nới biên giá ±15%
              </span>
            )}
          </div>

          <div
            className={
              compact
                ? 'grid grid-cols-1 gap-2'
                : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
            }
          >
            {output.products.map((product) => (
              <div
                key={`${product.id}-${product.sku}`}
                onClick={() => onSelectProduct?.(product)}
                className={`group flex items-center gap-2.5 p-2 rounded-2xl bg-white border border-charcoal/10 hover:border-gold/60 hover:shadow-sm transition-all ${
                  onSelectProduct ? 'cursor-pointer' : ''
                }`}
              >
                <img
                  src={mediaUrl(product.image)}
                  alt={product.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-porcelain border border-charcoal/5"
                  onError={(e) => handleImageFallback(e, product.title)}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-charcoal truncate group-hover:text-forest">
                    {product.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-mono text-plumGray">{product.sku}</span>
                    <span className="text-plumGray/40">•</span>
                    <span className="text-xs font-serif font-bold text-forest">
                      {product.formatted_price}
                    </span>
                  </div>
                  {product.match_reasons.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {product.match_reasons.slice(0, 2).map((reason) => (
                        <span
                          key={reason}
                          className="text-[10px] px-1.5 py-0.5 rounded-full bg-cream text-forest/85 border border-forest/10"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart({
                        id: product.id,
                        title: product.title,
                        sku: product.sku,
                        price: product.price,
                        formatted_price: product.formatted_price,
                        image: product.image,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-forest text-white hover:bg-forestDark text-[11px] font-medium transition-colors cursor-pointer"
                    title="Thêm vào giỏ hoa"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Giỏ</span>
                  </button>
                  <Link
                    to={`/products#${product.category_slug}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate?.();
                    }}
                    className="inline-flex items-center justify-center gap-0.5 text-[10px] text-plumGray hover:text-forest"
                  >
                    <span>Xem</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {output.products.length > 0 && output.suggest_bespoke_generation && !output.below_catalog_min_price && (
        <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cream via-white to-peach/20 border border-gold/30 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-forest font-medium flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>Chưa ưng mẫu có sẵn? Phác thảo mẫu riêng đúng ý bạn bằng AI!</span>
          </p>
          <div className="flex items-center gap-1.5">
            {onQuickPrompt && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  onQuickPrompt(
                    `Hãy vẽ phác thảo ảnh mẫu hoa thiết kế riêng theo đúng yêu cầu: ${queryText}`
                  )
                }
                className="px-2.5 py-1.5 rounded-xl bg-forest text-white hover:bg-forestDark disabled:opacity-50 text-[11px] font-medium transition-colors cursor-pointer"
              >
                ✨ Phác Thảo Ảnh AI
              </button>
            )}
            <button
              type="button"
              onClick={() => openZaloBespokeBrief(queryText)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-forest/20 text-forest hover:bg-cream text-[11px] font-medium transition-colors cursor-pointer"
            >
              Zalo OA
            </button>
          </div>
        </div>
      )}

      {output.products.length === 0 && output.below_catalog_min_price && (
        <div className="p-3 rounded-2xl bg-gradient-to-br from-cream via-white to-peach/20 border border-gold/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
              Cần bó hoa mini theo ngân sách riêng?
            </p>
            <p className="text-[11px] text-plumGray leading-snug">
              Nhắn trực tiếp Florist Flower Box qua Zalo OA để được tư vấn phối bó hoa tươi gọn nhẹ theo ngân sách.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openZaloBespokeBrief(queryText)}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-forest text-white hover:bg-forestDark text-[11px] font-medium transition-colors cursor-pointer"
          >
            Nhắn Zalo OA
          </button>
        </div>
      )}
    </div>
  );
};

const QUICK_EDIT_CHIPS = [
  { label: '🎀 Giấy gói lụa kem', instruction: 'Giữ nguyên bố cục hoa nhưng đổi giấy gói sang lụa mờ tông kem sữa và ruy băng lụa' },
  { label: '🌿 Thêm lá bạc & baby', instruction: 'Chỉnh sửa mẫu vừa tạo: điểm xuyết thêm hoa baby trắng và lá bạc khuynh diệp cho mềm mại hơn' },
  { label: '🎁 Đổi sang hộp tròn', instruction: 'Chuyển mẫu hoa vừa tạo thành dạng hộp hoa tròn cao cấp nhưng giữ nguyên các loài hoa và tông màu' },
];

interface BespokeBouquetCardProps {
  concept: BespokeBouquetOutput;
  compact?: boolean;
  isBusy: boolean;
  onSelectBespoke?: (concept: BespokeBouquetOutput) => void;
  onQuickPrompt?: (prompt: string) => void;
  onZoomImage: (url: string, title: string) => void;
}

const BespokeBouquetCard: React.FC<BespokeBouquetCardProps> = ({
  concept,
  compact,
  isBusy,
  onSelectBespoke,
  onQuickPrompt,
  onZoomImage,
}) => {
  const { addToCart } = useApp();

  if (!concept.success || !concept.image_url) {
    return (
      <div className="my-2 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
        <p className="text-xs font-medium text-amber-900">
          {concept.error || 'Chưa thể tạo ảnh phác thảo lúc này.'}
        </p>
        <button
          type="button"
          onClick={() => openZaloBespokeConcept(concept)}
          className="px-3 py-1.5 rounded-xl bg-forest text-white text-[11px] font-medium hover:bg-forestDark cursor-pointer"
        >
          Gửi yêu cầu thiết kế qua Zalo OA
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectBespoke?.(concept)}
      className={`my-2.5 rounded-2xl overflow-hidden bg-white border border-gold/45 shadow-sm transition-all ${
        onSelectBespoke ? 'cursor-pointer hover:shadow-md' : ''
      }`}
    >
      <div className="relative bg-cream">
        <img
          src={mediaUrl(concept.image_url)}
          alt={concept.title}
          className={`w-full object-cover ${compact ? 'h-56' : 'h-72'}`}
          onError={(e) => handleImageFallback(e, concept.title)}
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-forest/90 backdrop-blur-xs text-cream text-[10px] font-semibold tracking-wide flex items-center gap-1 border border-gold/40">
            <Wand2 className="w-3 h-3 text-goldLight" />
            AI Bespoke
          </span>
          {concept.is_edit && (
            <span className="px-2 py-1 rounded-full bg-white/90 text-forest text-[10px] font-semibold border border-forest/15">
              Đã tinh chỉnh
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onZoomImage(mediaUrl(concept.image_url!), concept.title);
          }}
          title="Phóng to ảnh phác thảo"
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-forest flex items-center justify-center shadow-xs cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-serif text-lg font-semibold text-charcoal leading-snug">
              {concept.title}
            </h4>
            <p className="text-[11px] text-plumGray mt-0.5 leading-relaxed">
              <strong className="text-charcoal">Phối hoa:</strong> {concept.recipe}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-[10px] text-plumGray">Dự kiến</span>
            <strong className="font-serif text-base font-bold text-forest">
              ~{concept.formatted_estimated_price}
            </strong>
          </div>
        </div>

        <p className="text-[10px] text-plumGray/90 italic leading-snug bg-cream/80 px-2.5 py-1.5 rounded-xl border border-charcoal/5">
          {concept.disclaimer}
        </p>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart({
                id: `ai-bespoke-${concept.image_interaction_id || Date.now()}`,
                title: `${concept.title} (AI Bespoke)`,
                sku: 'AI-BESPOKE',
                price: concept.estimated_price,
                formatted_price: `~${concept.formatted_estimated_price}`,
                image: concept.image_url!,
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest text-cream hover:bg-forestDark text-[11px] font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm Vào Giỏ</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openZaloBespokeConcept(concept);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream border border-forest/20 text-forest hover:bg-peach/25 text-[11px] font-medium transition-colors cursor-pointer"
          >
            <span>💬 Đặt Qua Zalo OA</span>
          </button>
        </div>

        {/* One-click conversational edit chips */}
        {onQuickPrompt && (
          <div className="pt-2 border-t border-charcoal/8 space-y-1.5">
            <span className="text-[10px] font-medium text-plumGray flex items-center gap-1">
              <Palette className="w-3 h-3 text-gold" />
              Tinh chỉnh nhanh bản phác thảo này:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_EDIT_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={isBusy}
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickPrompt(chip.instruction);
                  }}
                  className="text-[10px] px-2.5 py-1 rounded-full bg-porcelain hover:bg-cream border border-charcoal/10 hover:border-gold text-charcoal disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  status,
  compact = false,
  onSelectProduct,
  onSelectBespoke,
  onQuickPrompt,
  onNavigate,
}) => {
  const [zoomed, setZoomed] = useState<{ url: string; title: string } | null>(null);
  const isBusy = status === 'submitted' || status === 'streaming';

  return (
    <>
      <div className="space-y-3.5">
        {messages.map((message) => {
          const isUser = message.role === 'user';

          return (
            <div
              key={message.id}
              className={
                isUser
                  ? 'ml-auto max-w-[85%] bg-forest text-cream rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs'
                  : 'mr-auto max-w-[96%] bg-porcelain border border-charcoal/10 text-charcoal rounded-2xl rounded-tl-sm px-3.5 py-3 text-xs sm:text-sm leading-relaxed'
              }
            >
              {message.parts.map((part, idx) => {
                if (part.type === 'text') {
                  if (!part.text.trim()) return null;
                  return isUser ? (
                    <p key={idx} className="whitespace-pre-wrap">
                      {part.text}
                    </p>
                  ) : (
                    <FormattedText key={idx} text={part.text} />
                  );
                }

                if (part.type === 'tool-search_catalog') {
                  const callKey = `${part.toolCallId}-${idx}`;
                  if (part.state === 'input-streaming' || part.state === 'input-available') {
                    return (
                      <div
                        key={callKey}
                        className="my-1.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-forest/15 text-[11px] text-forest"
                      >
                        <Search className="w-3 h-3 animate-pulse text-gold" />
                        <span>Đang lọc trong 679 mẫu hoa Flower Box...</span>
                      </div>
                    );
                  }
                  if (part.state === 'output-available') {
                    return (
                      <CatalogResultCards
                        key={callKey}
                        output={part.output}
                        queryText={part.input?.query || 'Mẫu hoa thiết kế riêng'}
                        compact={compact}
                        isBusy={isBusy}
                        onSelectProduct={onSelectProduct}
                        onQuickPrompt={onQuickPrompt}
                        onNavigate={onNavigate}
                      />
                    );
                  }
                  if (part.state === 'output-error') {
                    return (
                      <div key={callKey} className="text-[11px] text-rose-600 my-1">
                        Không thể tìm kiếm danh mục lúc này: {part.errorText}
                      </div>
                    );
                  }
                  return null;
                }

                if (part.type === 'tool-generate_bouquet_image') {
                  const callKey = `${part.toolCallId}-${idx}`;
                  if (part.state === 'input-streaming' || part.state === 'input-available') {
                    const draftTitle =
                      part.state === 'input-available' && part.input?.title
                        ? ` "${part.input.title}"`
                        : '';
                    return (
                      <div
                        key={callKey}
                        className="my-2 p-3.5 rounded-2xl bg-gradient-to-br from-cream via-white to-peach/30 border border-gold/35 flex items-center gap-3"
                      >
                        <div className="w-9 h-9 rounded-2xl bg-forest/10 flex items-center justify-center shrink-0">
                          <Wand2 className="w-4 h-4 text-forest animate-pulse" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-forest">
                            AI Florist đang phác thảo mẫu{draftTitle}...
                          </p>
                          <p className="text-[11px] text-plumGray mt-0.5">
                            Đang phối từng cánh hoa, ánh sáng studio &amp; giấy lụa (khoảng 5–10 giây)
                          </p>
                        </div>
                      </div>
                    );
                  }
                  if (part.state === 'output-available') {
                    return (
                      <BespokeBouquetCard
                        key={callKey}
                        concept={part.output}
                        compact={compact}
                        isBusy={isBusy}
                        onSelectBespoke={onSelectBespoke}
                        onQuickPrompt={onQuickPrompt}
                        onZoomImage={(url, title) => setZoomed({ url, title })}
                      />
                    );
                  }
                  if (part.state === 'output-error') {
                    return (
                      <div key={callKey} className="text-[11px] text-rose-600 my-1">
                        Không thể tạo ảnh phác thảo lúc này: {part.errorText}
                      </div>
                    );
                  }
                  return null;
                }

                if (part.type === 'tool-search_floral_knowledge') {
                  const callKey = `${part.toolCallId}-${idx}`;
                  if (part.state === 'input-streaming' || part.state === 'input-available') {
                    return (
                      <div
                        key={callKey}
                        className="my-1.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-forest/15 text-[11px] text-forest"
                      >
                        <BookOpen className="w-3 h-3 animate-pulse text-gold" />
                        <span>Đang tra cứu Tri Thức Hoa &amp; thông tin showroom...</span>
                      </div>
                    );
                  }
                  if (part.state === 'output-available') {
                    const kb = part.output;
                    return (
                      <div key={callKey} className="my-2 space-y-2">
                        {kb.articles.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {kb.articles.map((article) => (
                              <Link
                                key={article.slug}
                                to={article.url}
                                onClick={onNavigate}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-charcoal/10 hover:border-gold text-[11px] text-forest transition-colors"
                              >
                                <BookOpen className="w-3 h-3 text-gold shrink-0" />
                                <span className="truncate max-w-[230px]">{article.title}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                        {kb.store_info && (
                          <div className="p-2.5 rounded-xl bg-white border border-forest/10 text-[11px] text-plumGray space-y-1">
                            <p className="font-semibold text-forest flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gold" />
                              Showroom Flower Box • Hotline {kb.store_info.hotline}
                            </p>
                            {kb.store_info.showrooms.map((sr) => (
                              <p key={sr.name} className="truncate">
                                • {sr.address}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }

                return null;
              })}
            </div>
          );
        })}

        {status === 'submitted' && (
          <div className="mr-auto max-w-[85%] bg-porcelain border border-charcoal/10 rounded-2xl rounded-tl-sm px-3.5 py-2.5 inline-flex items-center gap-2">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="text-xs text-plumGray ml-1">AI Florist đang suy nghĩ...</span>
          </div>
        )}
      </div>

      {/* Simple Lightbox for Zoomed Bespoke Image */}
      {zoomed && (
        <div
          className="fixed inset-0 z-60 bg-charcoal/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomed(null)}
        >
          <div
            className="relative max-w-lg w-full rounded-3xl overflow-hidden bg-white shadow-2xl border border-gold/30"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="Đóng ảnh phóng to"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-charcoal flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomed.url}
              alt={zoomed.title}
              className="w-full max-h-[75vh] object-contain bg-cream"
            />
            <div className="px-4 py-3 bg-white flex items-center justify-between gap-2">
              <p className="font-serif text-lg font-semibold text-forest">{zoomed.title}</p>
              <span className="text-[11px] text-plumGray">Ảnh phác thảo AI Bespoke</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
