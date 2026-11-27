import type {
  AiPreset,
  BoutiqueItem,
  FlowerCatalogItem,
  HomeArticle,
  HomeBlogCard,
  HomeEvent,
  ServiceBanner,
  TrustPoint,
} from '../types';

export const BOUTIQUES: BoutiqueItem[] = [
  { name: 'Sương Mai Ban Sớm', tag: 'Tulip Trắng & Mao Lương', price: 520000, img: '/products/bo-hoa/bo-hoa-chuc-mung-fbbo-001.jpg' },
  { name: 'Mây Hồng Chiều Thu', tag: 'Mẫu Đơn & Cúc Tana', price: 680000, img: '/products/bo-hoa/bo-hoa-chuc-mung-fbbo-004.jpg' },
  { name: 'Dạ Khúc Oải Hương', tag: 'Phi Yến Tím & Lavender', price: 490000, img: '/products/bo-hoa/bo-hoa-ky-niem-fbbo-005.jpg' },
  { name: 'Nắng Hổ Phách', tag: 'Hồng Juliet & Mao Lương Cam', price: 750000, img: '/products/bo-hoa/bo-hoa-sinh-nhat-fbbo-006.jpg' },
  { name: 'Thanh Âm Tối Giản', tag: 'Calla Lily Trắng Nghệ Thuật', price: 620000, img: '/products/hoa-cuoi/bo-hoa-cuoi-fbwd-001.jpg' },
  { name: 'Vườn Đào Mùa Hạ', tag: 'Hồng Ohara & Thạch Thảo', price: 580000, img: '/products/valentine/bo-hoa-valentine-fbvn01.jpg' },
  { name: 'Bản Giao Hưởng Pastel', tag: 'Cẩm Tú Cầu & Tulip Hà Lan', price: 890000, img: '/products/hop-hoa/hop-da-hoa-fbtb-003.JPG' },
  { name: 'Thì Thầm Sương Đêm', tag: 'Diên Vĩ Xanh & Baby Trắng', price: 540000, img: '/products/binh-hoa/binh-hoa-chuc-mung-fbva-004.jpg' },
  { name: 'Ánh Trăng Ngọc Trai', tag: 'Lan Hồ Điệp Mini & Lụa Trắng', price: 960000, img: '/products/lan-ho-diep/lan-ho-diep-trang-1-canh-fbor-004.jpg' },
  { name: 'Nốt Trầm Thanh Lịch', tag: 'Hồng Cappuccino & Lá Bạc', price: 720000, img: '/products/dip-le-8-3/bo-hoa-chuc-mung-ngay-08-03-fbqn06.jpg' },
  { name: 'Khúc Hát Ban Trưa', tag: 'Hướng Dương Mini & Cúc Họa Mi', price: 460000, img: '/products/gio-hoa/gio-hoa-fblb-017.jpg' },
  { name: 'Giấc Mơ Mùa Xuân', tag: 'Anh Đào Nhật & Tulip Hồng', price: 820000, img: '/products/hoa-tet/binh-hoa-tet-fbvt29.jpg' },
  { name: 'Vũ Điệu Cánh Bướm', tag: 'Hoa Bướm Cosmos & Cỏ Lau', price: 510000, img: '/products/dip-le-8-3/bo-hoa-chuc-mung-ngay-08-03-fbqn07.jpg' },
];

export const TRUST_POINTS: TrustPoint[] = [
  {
    commitmentLabel: 'Cam kết 01',
    tocTitle: '01. Hoa Tươi Chọn Lọc Trong Ngày',
    iconKey: 'freshness',
    eyebrow: 'Cam Kết Tuyển Chọn Sáng Sớm',
    heading: 'Hoa Cắt Cành Trong Ngày Chuẩn Studio',
    pills: [
      'Thu hoạch 5:00 sáng Đà Lạt',
      'Loại bỏ 100% cánh dập xước',
      'Bảo quản mát 16°C chuẩn Âu',
      'Độ tươi căng tràn 5–7 ngày',
      'Không dùng hoa lưu kho',
      'Dưỡng hoa chuyên sâu chuẩn Nhật',
    ],
    quote: '“Mình đặt bó Tulip tặng đối tác từ thứ Hai mà đến thứ Sáu hoa vẫn nở căng mướt, thơm dịu cả phòng làm việc.”',
    author: 'Nguyễn Minh Thư',
    role: 'Senior Product Manager • Techcombank',
  },
  {
    commitmentLabel: 'Cam kết 02',
    tocTitle: '02. Duyệt Ảnh Thực Tế Trước Khi Giao',
    iconKey: 'preview',
    eyebrow: 'Minh Bạch Tuyệt Đối',
    heading: 'Duyệt Ảnh & Video Thực Tế Trước Giao',
    pills: [
      'Chụp cận cảnh ánh sáng thật',
      'Quay video 360° kiểm tra form',
      'Chỉnh nếp giấy lụa theo ý bạn',
      'Xác nhận hoa giống mẫu 98%',
      'Chỉ xuất xưởng khi bạn duyệt',
      'Gửi kèm mã vận đơn theo dõi',
    ],
    quote: '“Bạn florist gửi ảnh chỉnh từng nếp giấy lụa theo ý mình qua Zalo rồi mới cho xe đi giao. Cảm giác rất an tâm và chuyên nghiệp.”',
    author: 'Trần Hoàng Nam',
    role: 'Art Director & Brand Strategist',
  },
  {
    commitmentLabel: 'Cam kết 03',
    tocTitle: '03. Giao Hỏa Tốc Đúng Khung Giờ',
    iconKey: 'delivery',
    eyebrow: 'Vận Chuyển Chuyên Biệt',
    heading: 'Giao Hỏa Tốc Đúng Khung Giờ Vàng',
    pills: [
      'Giao siêu tốc 90 phút nội thành',
      'Hộp đứng độc quyền chống dập',
      'Shipper nội bộ lịch sự chu đáo',
      'Bảo hiểm rủi ro 100% vận chuyển',
      'Cập nhật định vị đơn hàng',
      'Cam kết đúng giờ sự kiện',
    ],
    quote: '“Đặt gấp lúc 4h chiều để kịp tiệc kỷ niệm 5h30 mà 5h10 hoa đã tới nơi, giấy gói phẳng phiu không một vết nhăn.”',
    author: 'Lê Quốc Bảo',
    role: 'Founder & CEO, Aura Studio',
  },
  {
    commitmentLabel: 'Cam kết 04',
    tocTitle: '04. Thiệp Thiết Kế & In Ấn Riêng',
    iconKey: 'stationery',
    eyebrow: 'Cá Nhân Hóa Tinh Tế',
    heading: 'Thiệp Giấy Mỹ Thuật & Mã QR Kỷ Niệm',
    pills: [
      'Giấy mỹ thuật dập gân nổi',
      'Viết tay calligraphy hoặc in ấn',
      'Mã QR phát voice note & bài hát',
      'Ruy băng lụa tơ tằm cao cấp',
      'Phong bì sáp niêm phong vintage',
      'Bảo mật thông điệp riêng tư',
    ],
    quote: '“Người yêu mình quét mã QR trên thiệp và nghe được đoạn voice note mình thu âm, bạn ấy bất ngờ tới mức rơm rớm nước mắt.”',
    author: 'Phạm Khánh Linh',
    role: 'Creative Content Lead',
  },
];

export const STATIONARY_COORDINATES = [
  { x: 0, y: -140 },
  { x: 142, y: -72 },
  { x: 142, y: 72 },
  { x: 0, y: 140 },
  { x: -142, y: 72 },
  { x: -142, y: -72 },
];

export const SERVICE_BANNERS: ServiceBanner[] = [
  {
    id: 1,
    tag: '01 • Hoa Cưới & Lễ Đường Độc Bản',
    title: 'Dịch Vụ Hoa Cưới & Không Gian Tiệc Cưới Sang Trọng',
    desc: 'Thiết kế hoa cưới trọn gói chuẩn atelier quốc tế: từ hoa cầm tay cô dâu tinh tế, cổng hoa đón khách, bàn gallery đến toàn bộ phối cảnh lễ đường lộng lẫy.',
    image: '/hero-banners/17_summer-wedding__banner-web-enjoy-summer-wedding-2235-x-848-02.jpg',
    badges: ['Hoa cầm tay cô dâu', 'Trang trí gia tiên', 'Setup lễ đường', 'Duyệt mẫu 3D trước'],
    cta: 'Tư Vấn Hoa Cưới Trọn Gói',
  },
  {
    id: 2,
    tag: '02 • Không Gian Doanh Nghiệp & Khách Sạn',
    title: 'Hoa Định Kỳ Sảnh & Văn Phòng Quản Lý',
    desc: 'Định hình đẳng cấp thương hiệu với dịch vụ hoa tươi định kỳ hàng tuần cho showroom, sảnh lễ tân khách sạn và văn phòng quản lý. Hỗ trợ xuất hóa đơn VAT đầy đủ.',
    image: '/hero-banners/16_vip-membership__banner-web-vipmember-2235-x-848-canh-giua.jpg',
    badges: ['Hoa định kỳ hàng tuần', 'Hóa đơn VAT điện tử', 'Bảo hành hoa 3 ngày', 'Chiết khấu hội viên'],
    cta: 'Đăng Ký Gói Định Kỳ',
  },
  {
    id: 3,
    tag: '03 • Quà Tặng & Tri Ân Đối Tác',
    title: 'Bộ Sưu Tập Nghệ Thuật & Quà Tri Ân Đối Tác VIP',
    desc: 'Tác phẩm bình hoa nghệ thuật độc bản, phối màu chuẩn nhận diện thương hiệu doanh nghiệp, đính kèm thiệp mỹ thuật dập nổi logo gửi trao tâm ý trân trọng.',
    image: '/hero-banners/14_luxury-collection__banner-web-op3.png',
    badges: ['Phối màu nhận diện', 'Thiệp dập logo riêng', 'Giao hỏa tốc hẹn giờ', 'Quản lý công nợ'],
    cta: 'Tải Catalogue Doanh Nghiệp',
  },
  {
    id: 4,
    tag: '04 • Phong Thủy & Đại Sảnh',
    title: 'Chậu Lan Hồ Điệp Đa Tầng & Bình Lục Bình Đại Cảnh',
    desc: 'Được các nghệ nhân tuyển chọn từng cành lan loại A+ và bình gốm sứ độc bản, kiến tạo sinh khí thịnh vượng cho lễ khai trương, đại hội cổ đông và sự kiện trọng đại.',
    image: '/hero-banners/07_chau-luc-binh__web-banner-chau-luc-binh-6.jpg',
    badges: ['Lan Hồ Điệp loại A+', 'Chậu lục bình đại', 'Thiết kế phong thủy', 'Vận chuyển chuyên dụng'],
    cta: 'Tư Vấn Lan Hồ Điệp',
  },
  {
    id: 5,
    tag: '05 • Trải Nghiệm Phong Cách Sống',
    title: 'Workshop Nghệ Thuật Cắm Hoa Đương Đại',
    desc: 'Trải nghiệm không gian thư giãn và học hỏi kỹ thuật phối hoa phong cách Hàn Quốc cùng các florist chuyên nghiệp. Hoàn hảo cho sự kiện gắn kết team building.',
    image: '/hero-banners/08_nghe-thuat-hoa__z6288944231754.jpg',
    badges: ['Hoa nhập & dụng cụ', 'Hướng dẫn 1:1', 'Team building VIP', 'Mang tác phẩm về'],
    cta: 'Đăng Ký Workshop',
  },
];

export const GALLERY_FILTER_CATEGORIES = [
  'Tất Cả',
  'Hoa Bó',
  'Hoa Bình',
  'Hộp Hoa',
  'Hoa Cưới',
  'Khai Trương',
  'Hoa Lan',
  'Sinh Nhật',
  'Hoa Nhập',
];

export const FLOWER_CATALOG: FlowerCatalogItem[] = [
  {
    name: 'Tulip Hồng Phấn',
    botanical: 'Tulipa gesneriana',
    origin: 'Nhập khẩu Hà Lan',
    price: '450.000đ',
    numericPrice: 450000,
    meaning: 'Biểu tượng của sự quan tâm dịu dàng, lời chúc hạnh phúc và tình cảm chân thành không phô trương.',
    occasion: 'Hẹn hò, sinh nhật, chúc mừng đồng nghiệp.',
    img: '/products/bo-hoa/bo-hoa-sinh-nhat-fbbo-009.jpg',
    categoryTags: ['Hoa Bó', 'Sinh Nhật', 'Hoa Nhập'],
  },
  {
    name: 'Mẫu Đơn San Hô',
    botanical: 'Paeonia lactiflora',
    origin: 'Đà Lạt & Nhập khẩu',
    price: '780.000đ',
    numericPrice: 780000,
    meaning: 'Nữ hoàng của các loài hoa, đại diện cho sự thịnh vượng, viên mãn và vẻ đẹp thanh cao.',
    occasion: 'Khai trương, kỷ niệm ngày cưới, tặng đối tác.',
    img: '/products/chau-hoa/mau-don-chau-fbfp-005.jpg',
    categoryTags: ['Hộp Hoa', 'Khai Trương', 'Hoa Nhập', 'Hoa Cưới'],
  },
  {
    name: 'Hồng Juliet Anh Quốc',
    botanical: 'Rosa David Austin',
    origin: 'Vườn Hồng Cao Nguyên',
    price: '650.000đ',
    numericPrice: 650000,
    meaning: 'Sắc cam đào ấm áp tượng trưng cho niềm đam mê tinh tế, sự trân trọng và lòng biết ơn sâu sắc.',
    occasion: 'Tặng người yêu, tri ân sếp nữ, lễ kỷ niệm.',
    img: '/products/hop-hoa/hop-da-hoa-fbtb-006.JPG',
    categoryTags: ['Hoa Bó', 'Hộp Hoa', 'Sinh Nhật'],
  },
  {
    name: 'Cúc Tana Ban Mai',
    botanical: 'Tanacetum parthenium',
    origin: 'Nông Trại Đà Lạt',
    price: '320.000đ',
    numericPrice: 320000,
    meaning: 'Vẻ đẹp mộc mạc, thuần khiết như ánh nắng đầu ngày, mang lại cảm giác bình yên và chữa lành.',
    occasion: 'Tự thưởng bản thân, tặng bạn thân, thăm hỏi.',
    img: '/products/bo-hoa/bo-hoa-chuc-mung-fbbo-007.jpg',
    categoryTags: ['Hoa Bó', 'Sinh Nhật'],
  },
  {
    name: 'Phi Yến Tím Pastel',
    botanical: 'Delphinium elatum',
    origin: 'Nhập khẩu Nhật Bản',
    price: '480.000đ',
    numericPrice: 480000,
    meaning: 'Gửi gắm thông điệp về trái tim rộng mở, sự thanh thoát và những hoài bão bay cao.',
    occasion: 'Tốt nghiệp, chúc mừng khởi đầu mới.',
    img: '/products/binh-hoa/binh-hoa-chuc-mung-fbva-005.jpg',
    categoryTags: ['Hoa Bình', 'Hoa Nhập'],
  },
  {
    name: 'Mao Lương Trắng Kem',
    botanical: 'Ranunculus asiaticus',
    origin: 'Đà Lạt Tuyển Chọn',
    price: '540.000đ',
    numericPrice: 540000,
    meaning: 'Hàng trăm lớp cánh mỏng manh xếp chồng tượng trưng cho sức hút khó cưỡng và sự tinh tế.',
    occasion: 'Tỏ tình, hoa cưới cầm tay, tiệc tối.',
    img: '/products/hoa-cuoi/bo-hoa-cuoi-fbwd-002.jpg',
    categoryTags: ['Hoa Cưới', 'Hoa Bó'],
  },
  {
    name: 'Cẩm Tú Cầu Xanh Sương',
    botanical: 'Hydrangea macrophylla',
    origin: 'Bảo Lộc & Đà Lạt',
    price: '490.000đ',
    numericPrice: 490000,
    meaning: 'Biểu tượng của lòng biết ơn chân thành và sự thấu hiểu sâu sắc giữa hai tâm hồn.',
    occasion: 'Cảm ơn đối tác, tặng mẹ, tân gia.',
    img: '/products/hop-hoa/hop-da-hoa-fbtb-009.jpg',
    categoryTags: ['Hoa Bình', 'Hộp Hoa', 'Khai Trương'],
  },
  {
    name: 'Calla Lily Ngọc Trai',
    botanical: 'Zantedeschia aethiopica',
    origin: 'Nhập khẩu Hà Lan',
    price: '690.000đ',
    numericPrice: 690000,
    meaning: 'Đường nét tối giản chuẩn kiến trúc đương đại, đại diện cho khí chất sang trọng và độc bản.',
    occasion: 'Sự kiện nghệ thuật, tặng kiến trúc sư/designer.',
    img: '/products/hoa-cuoi/bo-hoa-cuoi-fbwd-003.jpg',
    categoryTags: ['Hoa Cưới', 'Hoa Bình', 'Hoa Nhập'],
  },
  {
    name: 'Hồng Ohara Phấn',
    botanical: 'Rosa Yves Piaget',
    origin: 'Đà Lạt Hữu Cơ',
    price: '560.000đ',
    numericPrice: 560000,
    meaning: 'Hương thơm quyến rũ ngọt ngào cùng sắc hồng phấn cổ điển gợi nhắc những bản tình ca Pháp.',
    occasion: 'Hẹn hò lãng mạn, Valentine, sinh nhật.',
    img: '/products/valentine/bo-hoa-valentine-fbvn02.jpg',
    categoryTags: ['Hoa Bó', 'Hộp Hoa', 'Sinh Nhật'],
  },
  {
    name: 'Anh Đào Sakura Nhánh',
    botanical: 'Prunus serrulata',
    origin: 'Nhập khẩu Nhật Bản',
    price: '850.000đ',
    numericPrice: 850000,
    meaning: 'Vẻ đẹp thanh xuân rực rỡ và trân trọng từng khoảnh khắc hiện tại bên người trân quý.',
    occasion: 'Trang trí không gian sống, tặng dịp Tết/Xuân.',
    img: '/products/binh-hoa/binh-hoa-chuc-mung-fbva-001.jpg',
    categoryTags: ['Hoa Bình', 'Hoa Nhập', 'Khai Trương'],
  },
  {
    name: 'Diên Vĩ Xanh Biếc',
    botanical: 'Iris sibirica',
    origin: 'Nhập khẩu Hà Lan',
    price: '510.000đ',
    numericPrice: 510000,
    meaning: 'Biểu tượng của trí tuệ, niềm tin vững vàng và sự ngưỡng mộ dành cho người tài năng.',
    occasion: 'Chúc mừng thăng chức, hội nghị doanh nghiệp.',
    img: '/products/lan-ho-diep/lan-ho-diep-tim-1-canh-fbor-055.jpg',
    categoryTags: ['Hoa Lan', 'Khai Trương', 'Hoa Nhập'],
  },
  {
    name: 'Hoa Bướm Cosmos',
    botanical: 'Cosmos bipinnatus',
    origin: 'Nông Trại Hữu Cơ',
    price: '360.000đ',
    numericPrice: 360000,
    meaning: 'Sự tự do, bay bổng và vẻ đẹp tự nhiên không gò bó dành cho những tâm hồn nghệ sĩ.',
    occasion: 'Chụp ảnh lookbook, tặng bạn gái cá tính.',
    img: '/products/gio-hoa/gio-hoa-fblb-018.jpg',
    categoryTags: ['Hoa Bó', 'Hoa Cưới', 'Sinh Nhật'],
  },
];

export const AI_QUICK_PROMPTS = [
  {
    label: '🏢 Tặng đối tác khai trương',
    prompt: 'Tặng đối tác nữ khai trương, tông pastel sang trọng, ngân sách 1.2 triệu',
    hoverClass: 'hover:bg-peach/35',
  },
  {
    label: '🌧️ Tặng crush ngày mưa',
    prompt: 'Tặng crush nhân ngày mưa, nhẹ nhàng thơ thẩn tông hồng tím, khoảng 600k',
    hoverClass: 'hover:bg-lavender/45',
  },
  {
    label: '💍 Kỷ niệm ngày cưới',
    prompt: 'Kỷ niệm 3 năm ngày cưới, hoa Tulip trắng và Mẫu Đơn tinh tế',
    hoverClass: 'hover:bg-mint/55',
  },
  {
    label: '🌿 Decor bàn làm việc',
    prompt: 'Tự thưởng góc bàn làm việc tối giản với Cúc Tana và Lá Bạc',
    hoverClass: 'hover:bg-peach/35',
  },
];

export const AI_PRESETS: AiPreset[] = [
  {
    keywords: ['đối tác', 'khai trương', 'công ty', 'sếp', 'corporate', 'chúc mừng'],
    title: 'Bó "Khởi Sắc Thịnh Vượng"',
    badge: 'Executive Luxury',
    price: 1200000,
    reply: 'Với dịp tặng đối tác khai trương, mình đề xuất phối Mẫu Đơn San Hô cùng Hồng Juliet và Lan Hồ Điệp trắng để thể hiện sự trân trọng, thịnh vượng mà vẫn giữ nét thanh lịch hiện đại. Tông màu hồng đào pha kem sữa kết hợp giấy lụa mờ cao cấp sẽ tạo ấn tượng rất chuyên nghiệp.',
    recipe: 'Mẫu Đơn San Hô, Hồng Juliet Anh Quốc, Lan Hồ Điệp Trắng Mini, Lá Bạc • Giấy gói: Lụa Hàn Quốc kem ngọc trai & ruy băng lụa tơ tằm.',
    imagePrompt: 'Luxury modern Korean floral boutique bouquet with coral peonies, peach Juliet roses, white phalaenopsis orchids, wrapped in matte pearl cream silk paper, soft pastel studio lighting, high aesthetic photography',
    fallbackImg: '/products/binh-hoa/binh-hoa-chuc-mung-fbva-007.jpg',
  },
  {
    keywords: ['crush', 'mưa', 'tím', 'thơ', 'lãng mạn', 'hẹn hò', 'yêu'],
    title: 'Bó "Mưa Nhẹ Tầng Mây"',
    badge: 'Poetic Pastel',
    price: 580000,
    reply: 'Một ngày mưa nhẹ sẽ trở nên thật đáng nhớ với bó hoa mang sắc tím oải hương pha hồng phấn. Mình kết hợp Phi Yến tím thanh thoát cùng Tulip hồng và Cúc Tana trắng — vừa đủ tinh tế để bày tỏ sự quan tâm mà không tạo cảm giác quá phô trương cho người ấy.',
    recipe: 'Phi Yến Tím Pastel, Tulip Hồng Phấn, Cúc Tana Trắng, Cỏ Đuôi Thỏ • Giấy gói: Lụa mờ ánh tím sương mai 2 lớp.',
    imagePrompt: 'Dreamy pastel Korean flower bouquet with lavender delphinium, soft pink tulips, white chamomile flowers, wrapped in translucent lavender silk paper, soft natural window light, minimalist studio aesthetic',
    fallbackImg: '/products/valentine/bo-hoa-valentine-fbvn03.jpg',
  },
  {
    keywords: ['cưới', 'kỷ niệm', 'tulip', 'mẫu đơn', 'trắng', 'vợ'],
    title: 'Bó "Lời Hứa Thuần Khiết"',
    badge: 'Anniversary Bespoke',
    price: 950000,
    reply: 'Chúc mừng cột mốc ý nghĩa của hai bạn! Sự hòa quyện giữa Tulip Trắng Hà Lan và Mao Lương kem tượng trưng cho tình yêu bền bỉ, thuần khiết và ngày càng nở rộ theo năm tháng. Mình gợi ý đính kèm thiệp in mã QR lưu giữ bài hát kỷ niệm của hai người.',
    recipe: 'Tulip Trắng Hà Lan, Mao Lương Trắng Kem, Mẫu Đơn Trắng, Lá Khuynh Diệp • Giấy gói: Giấy lụa trắng ngà & nơ ruy băng lụa.',
    imagePrompt: 'Elegant white and cream luxury bouquet of Dutch white tulips, white ranunculus, white peonies, wrapped in ivory silk paper with satin ribbon, soft dreamy daylight floral studio photography',
    fallbackImg: '/products/hoa-cuoi/bo-hoa-cuoi-fbwd-004.jpg',
  },
];

export const HOME_BLOG_SETS: HomeBlogCard[][] = [
  [
    {
      id: 'mau-don',
      badge: 'Tiêu Điểm',
      badgeVariant: 'featured',
      date: '20 Th11, 2026',
      readTime: '5 phút đọc',
      title: 'Hoa Mẫu Đơn – Hiện Thân Của Thịnh Vượng, Hạnh Phúc & Quyền Quý',
      excerpt: 'Nữ hoàng của muôn loài hoa mang vẻ đẹp kiêu sa và nguồn năng lượng viên mãn cho không gian sống.',
      img: '/blogs/kien-thuc-hoa/hoa-mau-don-hien-than-cua-hanh-phuc/images/featured.jpg',
      alt: 'Hoa Mẫu Đơn',
    },
    {
      id: 'cam-tu-cau',
      badge: 'Ý Nghĩa Hoa',
      badgeVariant: 'glass',
      date: '18 Th11, 2026',
      readTime: '4 phút đọc',
      title: 'Cẩm Tú Cầu Sắc Mây – Ngôn Ngữ Của Sự Thấu Hiểu & Lòng Biết Ơn',
      excerpt: 'Những chùm hoa bồng bềnh chuyển sắc từ xanh pastel sang tím sương mai, gửi trao thông điệp cảm ơn chân thành.',
      img: '/blogs/kien-thuc-hoa/cam-tu-cau-sac-may-bong-benh/images/featured.JPG',
      alt: 'Cẩm Tú Cầu',
    },
    {
      id: 'lan-ho-diep',
      badge: 'Bí Quyết Chăm Sóc',
      badgeVariant: 'glass',
      date: '15 Th11, 2026',
      readTime: '6 phút đọc',
      title: 'Bí Quyết Dưỡng Chậu Lan Hồ Điệp Tươi Sắc Bền Đẹp Suốt 3 Tháng',
      excerpt: 'Kỹ thuật đo lượng nước tưới vi lượng, điều chỉnh ánh sáng tán xạ 22°C chuẩn vườn ươm Flower Box.',
      img: '/blogs/kien-thuc-hoa/bi-quyet-cham-soc-lan-ho-diep/images/featured.jpg',
      alt: 'Lan Hồ Điệp',
    },
    {
      id: 'workshop',
      badge: 'Workshop Atelier',
      badgeVariant: 'glass',
      date: '12 Th11, 2026',
      readTime: '3 phút đọc',
      title: 'Floral Art Workshop – Nghệ Thuật Phối Màu Hoa Đương Đại Chuẩn Hàn',
      excerpt: 'Trải nghiệm không gian cắm hoa thư giãn cuối tuần tại showroom Hai Bà Trưng cùng master florist.',
      img: '/blogs/dich-vu-showroom/floral-art-workshop/images/featured.jpg',
      alt: 'Floral Workshop',
    },
  ],
  [
    {
      id: 'hoa-cuoi',
      badge: 'Hoa Cưới Atelier',
      badgeVariant: 'featured',
      date: '10 Th11, 2026',
      readTime: '5 phút đọc',
      title: 'Nghệ Thuật Thiết Kế Hoa Cưới Độc Bản Chuẩn Phong Cách Haute Couture',
      excerpt: 'Từ hoa cầm tay cô dâu tinh tế đến đại cảnh lễ đường tráng lệ, kiến tạo khoảnh khắc thăng hoa trong ngày trọng đại.',
      img: '/blogs/chu-de-san-pham/hoa-cuoi/images/featured.JPG',
      alt: 'Hoa Cưới',
    },
    {
      id: 'phi-yen',
      badge: 'Sắc Hoa Mùa Hè',
      badgeVariant: 'glass',
      date: '08 Th11, 2026',
      readTime: '4 phút đọc',
      title: 'Hoa Phi Yến – Nét Duyên Dáng Thanh Khiết Và Khát Vọng Tự Do',
      excerpt: 'Nhánh hoa vươn cao với dải sắc tím pastel mơ màng, tượng trưng cho trái tim rộng mở và sự gắn kết thủy chung.',
      img: '/blogs/kien-thuc-hoa/hoa-phi-yen-duyen-dang-thang-7/images/featured.jpg',
      alt: 'Hoa Phi Yến',
    },
    {
      id: 'allium',
      badge: 'Hoa Nhập Khẩu',
      badgeVariant: 'glass',
      date: '05 Th11, 2026',
      readTime: '4 phút đọc',
      title: 'Allium – Quả Cầu Ước Mơ & Khí Chất Độc Bản Của Không Gian',
      excerpt: 'Khối cầu tím biếc tròn trịa mang cấu trúc hình học tự nhiên hoàn hảo, điểm nhấn kiến trúc cho phòng khách sang trọng.',
      img: '/blogs/kien-thuc-hoa/allium-qua-cau-uoc-mo/images/featured.JPG',
      alt: 'Allium',
    },
    {
      id: 'thanh-lieu',
      badge: 'Đồng Nội Sang Trọng',
      badgeVariant: 'glass',
      date: '02 Th11, 2026',
      readTime: '3 phút đọc',
      title: 'Hoa Thanh Liễu – Nét Đẹp Đồng Nội Mộc Mạc & Sức Sống Bền Bỉ',
      excerpt: 'Những bông hoa tí hon năm cánh sáp lấp lánh như sương mai, biểu tượng của sự kiên trì và may mắn sung túc.',
      img: '/blogs/kien-thuc-hoa/hoa-thanh-lieu-ve-dep-hoa-dong-noi/images/featured.jpg',
      alt: 'Thanh Liễu',
    },
  ],
];

export const HOME_EVENTS: HomeEvent[] = [
  {
    id: 'event-wedding',
    tag: 'Triển Lãm Cưới 2026',
    time: '28 Th11, 2026 • 14:00 – 17:30',
    title: 'Triển Lãm Cưới: "The Summer Romance Atelier"',
    desc: 'Trình diễn 15 phối cảnh lễ đường hoa tươi và bộ sưu tập hoa cưới cầm tay độc bản. Ưu đãi 15% gói hoa cưới.',
    location: '74E Hai Bà Trưng, Q.1',
    img: '/blogs/tin-tuc-su-kien/tiec-cuoi-ngoai-troi-xu-huong-dam-cuoi-mua-he-2015/images/featured.jpg',
  },
  {
    id: 'event-golf',
    tag: 'Tài Trợ Nghệ Thuật',
    time: 'Tháng 11, 2026',
    title: 'Đồng Hành Kỷ Niệm 100 Ấn Phẩm Golf&Life Magazine',
    desc: 'Kiến tạo không gian hoa đại sảnh sang trọng và trao tặng các tác phẩm hoa nghệ thuật cho golfer xuất sắc.',
    location: 'Sân Golf Tân Sơn Nhất',
    img: '/blogs/tin-tuc-su-kien/flower-box-tai-tro-ky-niem-100-golflife-magazine/images/featured.JPG',
  },
  {
    id: 'event-malaysia',
    tag: 'Giao Lưu Ngoại Giao',
    time: 'Tháng 11, 2026',
    title: 'Đón Tiếp Phu Nhân Cựu Thủ Tướng Malaysia Thăm Không Gian',
    desc: 'Giao lưu văn hóa nghệ thuật cắm hoa truyền thống Việt Nam và giới thiệu các dòng hoa nhiệt đới độc đáo.',
    location: 'Atelier Hai Bà Trưng, Q.1',
    img: '/blogs/tin-tuc-su-kien/phu-nhan-cua-cuu-thu-tuong-malaysia-den-tham-flower-box/images/featured.jpg',
  },
  {
    id: 'event-xmas',
    tag: 'Dự Án Cộng Đồng',
    time: 'Mùa Giáng Sinh 2026',
    title: 'Khởi Động Chương Trình: "Giáng Sinh Yêu Thương Cho Trẻ Em"',
    desc: 'Trích 5% doanh thu mùa lễ hội để mang đến nụ cười và quà tặng ấm áp cho các em nhỏ có hoàn cảnh khó khăn.',
    location: 'TP. Hồ Chí Minh',
    img: '/blogs/tin-tuc-su-kien/chuong-trinh-giang-sinh-hanh-phuc-cho-tre-em-hivaids/images/featured.jpg',
  },
  {
    id: 'workshop',
    tag: 'Workshop Atelier',
    time: 'Thứ Bảy hàng tuần • 09:30 – 11:30',
    title: 'Floral Art Workshop – Nghệ Thuật Phối Màu Pastel',
    desc: 'Trải nghiệm nghệ thuật cắm hoa thư giãn cuối tuần tại showroom Hai Bà Trưng cùng master florist.',
    location: 'Showroom Hai Bà Trưng, Q.1',
    img: '/blogs/dich-vu-showroom/floral-art-workshop/images/featured.jpg',
  },
];

export const HOME_ARTICLES: Record<string, HomeArticle> = {
  'mau-don': {
    id: 'mau-don',
    tag: 'Kiến Thức Hoa • Bài Viết Tiêu Điểm',
    title: 'Hoa Mẫu Đơn – Hiện Thân Của Thịnh Vượng, Hạnh Phúc & Quyền Quý',
    date: '20 Tháng 11, 2026',
    author: 'Master Florist Flower Box',
    img: '/blogs/kien-thuc-hoa/hoa-mau-don-hien-than-cua-hanh-phuc/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Trong văn hóa Á Đông và nghệ thuật hoa tươi đương đại, <strong>Hoa Mẫu Đơn (Peony)</strong> luôn giữ vị trí độc tôn với danh xưng "Vua của muôn loài hoa". Những lớp cánh mỏng manh xếp chồng lên nhau như những tà váy lụa bồng bềnh, tỏa ra hương thơm dịu mát quý phái.</p>
      <h4 class="font-serif text-xl font-bold text-charcoal mt-6 mb-2">Ý Nghĩa Phong Thủy & Tình Cảm</h4>
      <p class="leading-relaxed mb-4">Mẫu đơn đỏ và hồng phấn tượng trưng cho tình duyên son sắt, hôn nhân viên mãn và sự phú quý bền lâu. Việc bài trí một bình hoa mẫu đơn trong không gian phòng khách hoặc bàn làm việc giúp cân bằng sinh khí và thu hút tài lộc.</p>
      <h4 class="font-serif text-xl font-bold text-charcoal mt-6 mb-2">3 Bí Quyết Giữ Mẫu Đơn Tươi Lâu Chuẩn Studio Flower Box</h4>
      <ul class="list-disc pl-5 space-y-2 mb-4">
        <li><strong>Cắt vát gốc 45° dưới vòi nước:</strong> Tăng diện tích hút nước và ngăn bọt khí làm tắc nghẽn mao dẫn thân hoa.</li>
        <li><strong>Nhiệt độ phòng mát mẻ (18°C – 22°C):</strong> Mẫu đơn đặc biệt nhạy cảm với nhiệt độ cao và gió điều hòa phả trực tiếp.</li>
        <li><strong>Dinh dưỡng hoa hữu cơ:</strong> Thay nước sạch 2 ngày/lần kèm gói dưỡng hoa chuyên dụng độc quyền từ Flower Box.</li>
      </ul>
    `,
    relatedBadge: 'Dòng hoa Signature có sẵn tại Atelier',
  },
  'cam-tu-cau': {
    id: 'cam-tu-cau',
    tag: 'Ý Nghĩa Loài Hoa',
    title: 'Cẩm Tú Cầu Sắc Mây – Ngôn Ngữ Của Sự Thấu Hiểu & Lòng Biết Ơn',
    date: '18 Tháng 11, 2026',
    author: 'Floral Designer • Thảo Điền Studio',
    img: '/blogs/kien-thuc-hoa/cam-tu-cau-sac-may-bong-benh/images/featured.JPG',
    content: `
      <p class="leading-relaxed mb-4">Cẩm tú cầu (Hydrangea) là một trong những loài hoa kỳ diệu nhất của tạo hóa khi sắc màu của hoa có thể chuyển biến từ xanh ngọc, hồng pastel đến tím hoàng hôn tùy thuộc vào độ pH của đất mẹ.</p>
      <p class="leading-relaxed mb-4">Mỗi quả cầu cẩm tú cầu tượng trưng cho sự gắn kết của cộng đồng, sự hòa thuận trong gia đình và đặc biệt là lòng tri ân chân thành đối với những người đã luôn nâng đỡ ta trong cuộc sống.</p>
    `,
    relatedBadge: 'Thích hợp làm quà tặng tri ân & đối tác',
  },
  'lan-ho-diep': {
    id: 'lan-ho-diep',
    tag: 'Bí Quyết Chăm Sóc Độc Quyền',
    title: 'Bí Quyết Dưỡng Chậu Lan Hồ Điệp Tươi Sắc Bền Đẹp Suốt 3 Tháng',
    date: '15 Tháng 11, 2026',
    author: 'Vườn Ươm Flower Box',
    img: '/blogs/kien-thuc-hoa/bi-quyet-cham-soc-lan-ho-diep/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Lan Hồ Điệp loại A+ tại Flower Box được tuyển chọn kỹ lưỡng từ cao nguyên Đà Lạt với độ dày cánh hoàn hảo và rễ cây phát triển khỏe mạnh. Với sự chăm sóc đúng cách, chậu hoa có thể duy trì vẻ đẹp từ 8 đến 12 tuần liên tục.</p>
      <h4 class="font-serif text-xl font-bold text-charcoal mt-6 mb-2">Quy tắc vàng 3 Không:</h4>
      <ul class="list-disc pl-5 space-y-2 mb-4">
        <li><strong>Không tưới nước vào tim lá hoặc cánh hoa:</strong> Nước đọng dễ gây thối nhũn và làm rụng nụ hoa non.</li>
        <li><strong>Không phơi nắng gắt trực tiếp:</strong> Cây cần ánh sáng khuếch tán dịu nhẹ.</li>
        <li><strong>Không tưới quá nhiều:</strong> Chỉ tưới 100-150ml nước vào gốc rêu khi thấy bề mặt giá thể khô ráo.</li>
      </ul>
    `,
    relatedBadge: 'Dịch vụ bảo hành hoa 3 ngày & hỗ trợ thay chậu',
  },
  workshop: {
    id: 'workshop',
    tag: 'Phong Cách Sống • Floral Workshop',
    title: 'Floral Art Workshop – Nghệ Thuật Phối Màu Pastel Cùng Master Florist',
    date: '12 Tháng 11, 2026',
    author: 'Team Trải Nghiệm Khách Hàng',
    img: '/blogs/dich-vu-showroom/floral-art-workshop/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Tại các buổi workshop cuối tuần của Flower Box, người tham gia được hướng dẫn kỹ thuật phối màu đối xứng và xếp lớp bất đối xứng phong cách Hàn Quốc.</p>
      <p class="leading-relaxed mb-4">Toàn bộ hoa cắm, bình gốm mỹ thuật và dụng cụ chuyên nghiệp chuẩn Nhật Bản đều được chuẩn bị chu đáo để bạn tự tay hoàn thành tác phẩm mang về.</p>
    `,
    relatedBadge: 'Tổ chức định kỳ thứ Bảy hàng tuần',
  },
  'hoa-cuoi': {
    id: 'hoa-cuoi',
    tag: 'Hoa Cưới Độc Bản',
    title: 'Nghệ Thuật Thiết Kế Hoa Cưới Độc Bản Chuẩn Phong Cách Haute Couture',
    date: '10 Tháng 11, 2026',
    author: 'Wedding Floral Atelier',
    img: '/blogs/chu-de-san-pham/hoa-cuoi/images/featured.JPG',
    content: `
      <p class="leading-relaxed mb-4">Mỗi lễ cưới là một bản giao hưởng tình yêu duy nhất. Đội ngũ nghệ nhân Flower Box cá nhân hóa từng bó hoa cầm tay cô dâu, cổng đón khách và phối cảnh lễ đường để đồng điệu với câu chuyện tình yêu của đôi bạn.</p>
    `,
    relatedBadge: 'Tư vấn phối cảnh 3D miễn phí',
  },
  'phi-yen': {
    id: 'phi-yen',
    tag: 'Sắc Hoa Mùa Hè',
    title: 'Hoa Phi Yến – Nét Duyên Dáng Thanh Khiết Và Khát Vọng Tự Do',
    date: '08 Tháng 11, 2026',
    author: 'Florist Thuần Lê',
    img: '/blogs/kien-thuc-hoa/hoa-phi-yen-duyen-dang-thang-7/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Với dáng hoa vươn thẳng kiêu hãnh và dải màu xanh biếc, tím lavender, phi yến đại diện cho niềm tin kiên định và những hoài bão bay xa.</p>
    `,
    relatedBadge: 'Hoa nhập khẩu Nhật Bản',
  },
  allium: {
    id: 'allium',
    tag: 'Hoa Nhập Khẩu',
    title: 'Allium – Quả Cầu Ước Mơ & Khí Chất Độc Bản Của Không Gian',
    date: '05 Tháng 11, 2026',
    author: 'Botanical Researcher',
    img: '/blogs/kien-thuc-hoa/allium-qua-cau-uoc-mo/images/featured.JPG',
    content: `
      <p class="leading-relaxed mb-4">Khối cầu hoa Allium khổng lồ mang cấu trúc hình học độc đáo, là lựa chọn yêu thích của các kiến trúc sư khi bài trí không gian tối giản đương đại.</p>
    `,
    relatedBadge: 'Độc quyền phân phối tại Flower Box',
  },
  'thanh-lieu': {
    id: 'thanh-lieu',
    tag: 'Đồng Nội Sang Trọng',
    title: 'Hoa Thanh Liễu – Nét Đẹp Đồng Nội Mộc Mạc & Sức Sống Bền Bỉ',
    date: '02 Tháng 11, 2026',
    author: 'Florist Team',
    img: '/blogs/kien-thuc-hoa/hoa-thanh-lieu-ve-dep-hoa-dong-noi/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Những bông hoa nhỏ xinh năm cánh sáp sáng lấp lánh như sương mai, có độ bền kinh ngạc lên đến 3 tuần.</p>
    `,
    relatedBadge: 'Dòng hoa best-seller quanh năm',
  },
  'event-wedding': {
    id: 'event-wedding',
    tag: 'Sự Kiện Đặc Biệt • Triển Lãm Cưới',
    title: 'Triển Lãm Cưới: "The Summer Romance Atelier" 2026',
    date: 'Thứ Bảy, 28/11/2026 (14:00 - 17:30)',
    author: 'Ban Tổ Chức Sự Kiện Flower Box',
    img: '/blogs/tin-tuc-su-kien/tiec-cuoi-ngoai-troi-xu-huong-dam-cuoi-mua-he-2015/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Sự kiện ra mắt 15 concept lễ đường đương đại với tông màu bơ sữa (Buttercream), cam đào pastel (Peach Fuzz) và xanh sage thanh lịch.</p>
    `,
    relatedBadge: 'Địa điểm: Showroom 74E Hai Bà Trưng, Q.1',
  },
  'event-golf': {
    id: 'event-golf',
    tag: 'Hợp Tác Doanh Nghiệp',
    title: 'Flower Box Đồng Hành Kỷ Niệm 100 Số Ấn Phẩm Golf&Life Magazine',
    date: 'Tháng 11, 2026',
    author: 'Bộ Phận Sự Kiện B2B',
    img: '/blogs/tin-tuc-su-kien/flower-box-tai-tro-ky-niem-100-golflife-magazine/images/featured.JPG',
    content: `
      <p class="leading-relaxed mb-4">Flower Box vinh dự đảm nhiệm toàn bộ thiết kế hoa tươi sảnh tiệc đón khách và bộ sưu tập cúp hoa nghệ thuật trao tặng những golfer xuất sắc nhất.</p>
    `,
    relatedBadge: 'Đối tác chiến lược truyền thông',
  },
  'event-malaysia': {
    id: 'event-malaysia',
    tag: 'Giao Lưu Ngoại Giao',
    title: 'Đón Tiếp Phu Nhân Cựu Thủ Tướng Malaysia Thăm Atelier Flower Box',
    date: 'Tháng 11, 2026',
    author: 'Ban Giám Đốc Flower Box',
    img: '/blogs/tin-tuc-su-kien/phu-nhan-cua-cuu-thu-tuong-malaysia-den-tham-flower-box/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Phu nhân cựu Thủ tướng Malaysia đã ghé thăm atelier Flower Box tại TP.HCM, đánh giá cao nghệ thuật kết hoa truyền thống kết hợp phương Tây của nghệ nhân Việt Nam.</p>
    `,
    relatedBadge: 'Sự kiện ngoại giao cấp cao',
  },
  'event-xmas': {
    id: 'event-xmas',
    tag: 'Dự Án Xã Hội & Thiện Nguyện',
    title: 'Khởi Động Chương Trình: "Giáng Sinh Yêu Thương Cho Trẻ Em"',
    date: 'Mùa Giáng Sinh 2026',
    author: 'Quỹ Nụ Cười Flower Box',
    img: '/blogs/tin-tuc-su-kien/chuong-trinh-giang-sinh-hanh-phuc-cho-tre-em-hivaids/images/featured.jpg',
    content: `
      <p class="leading-relaxed mb-4">Trích 5% doanh thu mỗi hộp hoa mùa Noel để chuẩn bị 200 phần quà bao gồm sách vở, áo ấm và sữa dinh dưỡng cho các em nhỏ khó khăn.</p>
    `,
    relatedBadge: 'Chương trình thiện nguyện thường niên',
  },
};
