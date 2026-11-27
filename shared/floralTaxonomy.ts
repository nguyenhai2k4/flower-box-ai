/**
 * Single Source of Truth for Flower Box's floral taxonomy.
 * Used identically by:
 * 1. Offline catalog enrichment script (scripts/enrich_catalog.mjs)
 * 2. Online AI Florist Agent tool extraction (server/floristAgent.ts)
 * 3. Lightweight backend tag sanitization (server/catalogSearch.ts)
 */

export const FORM_TYPES = [
  'bouquet',
  'box',
  'vase',
  'stand',
  'basket',
  'orchid_pot',
  'bridal',
  'table_centerpiece',
] as const;

export type FormType = (typeof FORM_TYPES)[number];

export const FORM_TYPE_LABELS_VI: Record<FormType, string> = {
  bouquet: 'Bó hoa tươi',
  box: 'Hộp hoa',
  vase: 'Bình hoa nghệ thuật',
  stand: 'Kệ hoa',
  basket: 'Giỏ hoa',
  orchid_pot: 'Chậu lan hồ điệp / chậu hoa',
  bridal: 'Hoa cưới cầm tay cô dâu',
  table_centerpiece: 'Hoa bàn tiệc & sự kiện',
};

export const TONE_POLARITIES = ['celebration', 'romantic', 'elegant', 'sympathy'] as const;
export type TonePolarity = (typeof TONE_POLARITIES)[number];

/**
 * Canonical flower slugs -> Vietnamese / English common aliases.
 * Provided directly to the LLM during both offline Vision tagging and online query extraction.
 */
export const FLOWER_TAXONOMY: Record<string, readonly string[]> = {
  rose: ['hoa hồng', 'hồng đỏ', 'hồng kem', 'hồng phấn', 'hồng cam', 'hồng vàng', 'rose'],
  ecuador_rose: ['hồng ecuador', 'hồng ngoại', 'david austin', 'hồng juliet', 'hồng ohara', 'ecuador rose'],
  tulip: ['tulip', 'uất kim hương', 'tulip hà lan'],
  peony: ['mẫu đơn', 'hoa mẫu đơn', 'peony'],
  sunflower: ['hướng dương', 'hoa hướng dương', 'hoa mặt trời', 'sunflower'],
  phalaenopsis_orchid: ['lan hồ điệp', 'hồ điệp', 'chậu lan', 'phalaenopsis', 'orchid'],
  cymbidium_orchid: ['địa lan', 'lan địa lan', 'cymbidium'],
  mokara_orchid: ['lan mokara', 'mokara'],
  oncidium_orchid: ['lan vũ nữ', 'vũ nữ', 'oncidium'],
  dendrobium_orchid: ['lan dendro', 'lan thái', 'dendrobium'],
  hydrangea: ['cẩm tú cầu', 'tú cầu', 'hydrangea'],
  tana_daisy: ['cúc tana', 'tana', 'cúc họa mi nhỏ', 'chamomile', 'tana daisy'],
  chrysanthemum: ['cúc mẫu đơn', 'hoa cúc', 'cúc đại đóa', 'chrysanthemum', 'cúc pingpong'],
  daisy: ['cúc họa mi', 'daisy'],
  baby_breath: ['hoa baby', 'hoa bi', 'chấm bi', 'baby breath', 'gypsophila'],
  lily: ['hoa ly', 'lyly', 'bách hợp', 'lily'],
  calla_lily: ['hoa rum', 'calla lily', 'rum trắng'],
  carnation: ['cẩm chướng', 'hoa cẩm chướng', 'carnation'],
  delphinium: ['phi yến', 'hoa phi yến', 'delphinium'],
  stock: ['hoa stock', 'hoa mùi hương', 'stock', 'matthiola'],
  snapdragon: ['hoa mõm sói', 'mõm sói', 'snapdragon'],
  ranunculus: ['mao lương', 'hoa mao lương', 'ranunculus'],
  lavender: ['oải hương', 'lavender'],
  iris: ['diên vĩ', 'hoa diên vĩ', 'iris'],
  cosmos: ['hoa bướm', 'cánh bướm', 'cosmos'],
  protea: ['protea', 'king protea', 'hoa hoàng đế'],
  allium: ['allium', 'hoa hành cảnh'],
  gerbera: ['đồng tiền', 'hoa đồng tiền', 'gerbera'],
  lisianthus: ['cát tường', 'hoa cát tường', 'lisianthus'],
  anthurium: ['hồng môn', 'anthurium'],
  bird_of_paradise: ['thiên điểu', 'bird of paradise'],
  heliconia: ['mỏ két', 'chuối mỏ két', 'heliconia'],
  red_ginger: ['hoa gừng đỏ', 'gừng đỏ', 'red ginger'],
  craspedia: ['cúc nút áo', 'hoa trống', 'craspedia'],
  eryngium: ['hoa kế biển', 'kế xanh', 'eryngium'],
  spiraea: ['hoa tuyết mai', 'tuyết mai', 'spiraea', 'spirea'],
  limonium: ['hoa sao tím', 'hoa bất tử', 'limonium', 'statice'],
  astilbe: ['hoa lông vũ', 'astilbe'],
  cotton_flower: ['hoa bông gòn', 'bông gòn', 'cotton flower'],
  lotus: ['hoa sen', 'sen trắng', 'sen hồng', 'lotus'],
  winterberry: ['đào đông', 'đào đông đỏ', 'winterberry'],
  pussy_willow: ['nụ tầm xuân', 'tầm xuân', 'pussy willow'],
  forsythia: ['mai mỹ', 'mai vàng mỹ', 'forsythia'],
  cherry_blossom: ['anh đào', 'hoa đào', 'sakura', 'cherry blossom'],
  apricot_blossom: ['hoa mai', 'mai vàng', 'apricot blossom'],
  poinsettia: ['trạng nguyên', 'hoa trạng nguyên', 'poinsettia'],
  pine: ['thông tươi', 'cây thông noel', 'vòng nguyệt quế', 'pine', 'christmas wreath'],
  eucalyptus: ['lá bạc', 'khuynh diệp', 'eucalyptus'],
  ruscus: ['lá ruscus', 'ruscus'],
  waxflower: ['thanh liễu', 'hoa thanh liễu', 'waxflower'],
  agapanthus: ['arapang', 'thanh anh', 'agapanthus'],
  begonia: ['mai hải đường', 'hải đường', 'begonia'],
};

export const COLOR_TAXONOMY: Record<string, readonly string[]> = {
  pastel_pink: ['hồng pastel', 'hồng phấn', 'hồng nhạt', 'blush pink'],
  hot_pink: ['hồng đậm', 'hồng sen', 'magenta'],
  red: ['đỏ', 'đỏ thắm', 'đỏ nhung', 'crimson'],
  white: ['trắng', 'trắng tinh khôi', 'trắng ngọc trai', 'white'],
  cream: ['kem', 'kem sữa', 'be', 'ivory', 'cream'],
  yellow: ['vàng', 'vàng tươi', 'vàng rực', 'vàng gold', 'yellow'],
  orange: ['cam', 'cam đào', 'cam san hô', 'peach', 'coral'],
  purple: ['tím', 'tím pastel', 'oải hương', 'lavender', 'lilac'],
  blue: ['xanh dương', 'xanh biển', 'xanh sương', 'blue'],
  green: ['xanh lá', 'xanh mint', 'xanh mát', 'green'],
  mixed_pastel: ['pastel nhiều màu', 'nhiều màu nhẹ nhàng', 'mixed pastel'],
  mixed_bright: ['rực rỡ', 'sặc sỡ', 'nhiều màu tươi', 'vibrant'],
};

export const OCCASION_TAXONOMY: Record<string, readonly string[]> = {
  birthday_spouse: ['sinh nhật vợ', 'sinh nhật chồng', 'sinh nhật người yêu', 'spouse birthday'],
  birthday_child: ['sinh nhật bé', 'sinh nhật con', 'sinh nhật trẻ em', 'child birthday'],
  birthday_general: ['sinh nhật', 'sinh nhật bạn', 'sinh nhật sếp', 'birthday'],
  graduation: ['tốt nghiệp', 'bế giảng', 'tốt nghiệp đại học', 'graduation'],
  grand_opening: ['khai trương', 'tân gia', 'chúc mừng công ty', 'grand opening'],
  anniversary: ['kỷ niệm', 'kỷ niệm ngày cưới', 'anniversary'],
  valentine: ['valentine', '14/2', 'lễ tình nhân', 'tỏ tình'],
  womens_day_8_3: ['8/3', 'quốc tế phụ nữ', '08-03'],
  vn_womens_day_20_10: ['20/10', 'phụ nữ việt nam'],
  mothers_day: ['ngày của mẹ', 'tặng mẹ', 'mothers day'],
  teachers_day_20_11: ['20/11', 'nhà giáo', 'thầy cô', 'teachers day'],
  wedding: ['hoa cưới', 'cô dâu', 'đám cưới', 'wedding'],
  tet: ['tết', 'năm mới', 'xuân', 'lunar new year'],
  christmas: ['giáng sinh', 'noel', 'christmas'],
  corporate_event: ['sự kiện', 'hội nghị', 'tiệc vip', 'doanh nghiệp', 'event'],
  sympathy: ['chia buồn', 'viếng', 'đám tang', 'tang lễ', 'condolence', 'sympathy'],
  apology_or_love: ['xin lỗi', 'làm hòa', 'crush', 'hẹn hò'],
  self_gift: ['trang trí nhà', 'bàn làm việc', 'tự thưởng', 'decor'],
};

const CANONICAL_FLOWER_SET = new Set(Object.keys(FLOWER_TAXONOMY));
const CANONICAL_COLOR_SET = new Set(Object.keys(COLOR_TAXONOMY));
const CANONICAL_OCCASION_SET = new Set(Object.keys(OCCASION_TAXONOMY));

const SLUG_ALIAS_FIXES: Record<string, string> = {
  spirea: 'spiraea',
  stock_flower: 'stock',
  ornamental_cabbage: 'ornamental_kale',
  babys_breath: 'baby_breath',
  gypsophila: 'baby_breath',
  chamomile: 'tana_daisy',
  statice: 'limonium',
};

/**
 * Lightweight 3-step string sanitizer for LLM-extracted tags.
 * Keeps canonical tags ending in "s" (e.g. "iris", "lotus", "cosmos", "eucalyptus") intact,
 * while cleaning minor formatting drift ("Tulips" -> "tulip", "baby-breath" -> "baby_breath").
 */
export function sanitizeTag(raw: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '');

  if (!base) return '';
  if (SLUG_ALIAS_FIXES[base]) return SLUG_ALIAS_FIXES[base];
  if (
    CANONICAL_FLOWER_SET.has(base) ||
    CANONICAL_COLOR_SET.has(base) ||
    CANONICAL_OCCASION_SET.has(base)
  ) {
    return base;
  }

  const singularIes = base.replace(/ies$/, 'y');
  if (CANONICAL_FLOWER_SET.has(singularIes)) return singularIes;

  const singularS = base.replace(/s$/, '');
  if (CANONICAL_FLOWER_SET.has(singularS) || CANONICAL_COLOR_SET.has(singularS)) {
    return singularS;
  }

  return base;
}

export function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Compact canonical taxonomy reference injected into both:
 * - Offline Vision tagging prompts
 * - Online Chatbot Agent system instructions
 */
export function buildTaxonomyPromptBlock(): string {
  const flowerLines = Object.entries(FLOWER_TAXONOMY)
    .map(([slug, aliases]) => `- ${slug}: ${aliases.slice(0, 4).join(', ')}`)
    .join('\n');

  const colorLines = Object.entries(COLOR_TAXONOMY)
    .map(([slug, aliases]) => `- ${slug}: ${aliases.slice(0, 3).join(', ')}`)
    .join('\n');

  const occasionLines = Object.entries(OCCASION_TAXONOMY)
    .map(([slug, aliases]) => `- ${slug}: ${aliases.slice(0, 3).join(', ')}`)
    .join('\n');

  return [
    '### BẢNG TỪ ĐIỂN CHUẨN FLOWER BOX (Bắt buộc dùng đúng slug khi khớp):',
    '**Kiểu cắm (`form_type`):** bouquet (bó hoa), box (hộp hoa), vase (bình hoa), stand (kệ hoa), basket (giỏ hoa), orchid_pot (chậu lan/chậu hoa), bridal (hoa cưới cô dâu), table_centerpiece (hoa bàn tiệc/sự kiện).',
    '**Loài hoa (`flowers`):**',
    flowerLines,
    '*(Quy tắc quan trọng: Nếu khách yêu cầu một loài hoa hoặc màu hiếm KHÔNG có trong bảng trên — ví dụ "tulip xanh dương" hay "hồng đen" — hãy giữ nguyên slug tiếng Anh dạng snake_case như `blue_tulip`, `black_rose`, KHÔNG ép về loài gần giống.)*',
    '**Tông màu (`colors`):**',
    colorLines,
    '**Dịp tặng (`occasions`):**',
    occasionLines,
  ].join('\n');
}
