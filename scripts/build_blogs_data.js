const fs = require('fs');
const path = require('path');

const catalogPath = path.join(__dirname, '..', 'backup', 'all_blogs_catalog.json');
const rawBlogs = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

const categoryMeta = {
  'kien-thuc-hoa': {
    name: 'Kiến Thức & Chăm Sóc Hoa',
    short: 'Kiến Thức Hoa',
    icon: '🌿',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/60',
    accentColor: '#1B382B',
    tagline: 'Cẩm nang chăm sóc, ngôn ngữ & câu chuyện các loài hoa tinh tuyển'
  },
  'chu-de-san-pham': {
    name: 'Chủ Đề & Phong Cách',
    short: 'Chủ Đề Thiết Kế',
    icon: '💐',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/60',
    accentColor: '#C59D5F',
    tagline: 'Bộ sưu tập hoa cưới, hoa cắt cành cao cấp & nghệ thuật chậu hoa'
  },
  'tin-tuc-su-kien': {
    name: 'Tin Tức & Sự Kiện',
    short: 'Tin Tức & Lễ Hội',
    icon: '✨',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200/60',
    accentColor: '#E87A90',
    tagline: 'Dấu ấn triển lãm, sự kiện đối tác & mùa lễ hội đặc biệt'
  },
  'dich-vu-showroom': {
    name: 'Showroom & Trải Nghiệm',
    short: 'Showroom & Dịch Vụ',
    icon: '🏛️',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200/60',
    accentColor: '#9B7EDE',
    tagline: 'Không gian trải nghiệm boutique Pasteur, Hai Bà Trưng & Floral Art Workshop'
  }
};

// Map keywords to relevant flower products in products.html
function getRelatedProducts(title, excerpt, category) {
  const t = (title + ' ' + excerpt).toLowerCase();
  const rel = [];

  if (t.includes('lan hồ điệp') || t.includes('cattleya') || t.includes('phong lan')) {
    rel.push({
      name: 'Lan Hồ Điệp Hạng A',
      slug: 'lan-ho-diep',
      category: 'Lan hồ điệp',
      tagline: '103 tuyệt tác phong lan sang trọng',
      badge: 'Bán chạy',
      img: 'products/lan-ho-diep/chau-lan-ho-diep-20-canh-sang-trong-fbch-09-1.jpg',
      link: 'products.html#lan-ho-diep'
    });
  }
  if (t.includes('cưới') || t.includes('cô dâu') || t.includes('hôn lễ') || t.includes('wedding')) {
    rel.push({
      name: 'Bộ Sưu Tập Hoa Cưới',
      slug: 'hoa-cuoi',
      category: 'Hoa cưới',
      tagline: '28 thiết kế hoa cầm tay cô dâu kiêu sa',
      badge: 'Độc quyền',
      img: 'products/hoa-cuoi/bo-hoa-cuoi-tinh-yeu-vinh-cuu-fbw-01-1.jpg',
      link: 'products.html#hoa-cuoi'
    });
  }
  if (t.includes('mẫu đơn') || t.includes('bình hoa') || t.includes('protea') || t.includes('cắt cành') || t.includes('thủy tiên')) {
    rel.push({
      name: 'Bình Hoa Nghệ Thuật',
      slug: 'binh-hoa',
      category: 'Bình hoa',
      tagline: '86 mẫu bình hoa cắm bàn sang trọng',
      badge: 'Nghệ thuật',
      img: 'products/binh-hoa/binh-hoa-tet-fbva-102-1.jpg',
      link: 'products.html#binh-hoa'
    });
  }
  if (t.includes('hộp hoa') || t.includes('quà tặng') || t.includes('oải hương') || t.includes('lavender')) {
    rel.push({
      name: 'Hộp Hoa & Hộp Quà Sang Trọng',
      slug: 'hop-hoa',
      category: 'Hộp hoa',
      tagline: '89 mẫu hộp hoa nhung & da cao cấp',
      badge: 'Quà tặng',
      img: 'products/hop-hoa/hop-hoa-hong-ecuador-fbb-01-1.jpg',
      link: 'products.html#hop-hoa'
    });
  }
  if (t.includes('sự kiện') || t.includes('golf') || t.includes('khai trương') || t.includes('kỷ niệm') || t.includes('hội nghị')) {
    rel.push({
      name: 'Kệ Hoa Khai Trương & Sự Kiện',
      slug: 'ke-hoa',
      category: 'Kệ hoa',
      tagline: '52 mẫu kệ hoa chúc mừng hoành tráng',
      badge: 'Doanh nghiệp',
      img: 'products/ke-hoa/ke-hoa-khai-truong-hong-phat-fbk-01-1.jpg',
      link: 'products.html#ke-hoa'
    });
  }
  if (t.includes('bó hoa') || t.includes('sinh nhật') || t.includes('thanh liễu') || t.includes('cẩm tú cầu') || t.includes('phi yến')) {
    rel.push({
      name: 'Bó Hoa Tươi Tinh Tế',
      slug: 'bo-hoa',
      category: 'Bó hoa',
      tagline: '56 mẫu bó hoa trao gửi cảm xúc',
      badge: 'Thịnh hành',
      img: 'products/bo-hoa/bo-hoa-hong-pastel-fbb-12-1.jpg',
      link: 'products.html#bo-hoa'
    });
  }
  if (t.includes('chậu hoa') || t.includes('tiểu cảnh')) {
    rel.push({
      name: 'Chậu Hoa & Cây Cảnh Thiết Kế',
      slug: 'chau-hoa',
      category: 'Chậu hoa',
      tagline: 'Tiểu cảnh chậu hoa giữ độ tươi lâu',
      badge: 'Tư gia',
      img: 'products/chau-hoa/chau-hoa-thiet-ke-dac-biet-fbc-01-1.jpg',
      link: 'products.html#chau-hoa'
    });
  }

  // Fallback defaults if none matched
  if (rel.length === 0) {
    if (category === 'kien-thuc-hoa') {
      rel.push({
        name: 'Bình Hoa Tươi Nghệ Thuật',
        slug: 'binh-hoa',
        category: 'Bình hoa',
        tagline: 'Tuyệt phẩm bình hoa hoa nhập khẩu cao cấp',
        badge: 'Gợi ý',
        img: 'products/binh-hoa/binh-hoa-tet-fbva-102-1.jpg',
        link: 'products.html#binh-hoa'
      });
    } else if (category === 'chu-de-san-pham') {
      rel.push({
        name: 'Lan Hồ Điệp Hạng A Tuyển Chọn',
        slug: 'lan-ho-diep',
        category: 'Lan hồ điệp',
        tagline: 'Biểu tượng quý phái & thịnh vượng',
        badge: 'Gợi ý',
        img: 'products/lan-ho-diep/chau-lan-ho-diep-20-canh-sang-trong-fbch-09-1.jpg',
        link: 'products.html#lan-ho-diep'
      });
    } else {
      rel.push({
        name: 'Bó Hoa Tươi Sang Trọng',
        slug: 'bo-hoa',
        category: 'Bó hoa',
        tagline: 'Thiết kế trao gửi trọn vẹn yêu thương',
        badge: 'Gợi ý',
        img: 'products/bo-hoa/bo-hoa-hong-pastel-fbb-12-1.jpg',
        link: 'products.html#bo-hoa'
      });
    }
  }

  return rel.slice(0, 2);
}

// Convert markdown to clean, styled HTML
function formatContentHtml(md, category, slug) {
  if (!md) return '';

  let text = md.replace(/^---[\s\S]*?---\s*/, '');
  text = text.replace(/\.\/images\//g, `blogs/${category}/${slug}/images/`);
  text = text.replace(/\!\[.*?\]\(\s*\)/g, '');

  const blocks = text.split(/\n\s*\n/);
  const out = [];

  for (let block of blocks) {
    block = block.trim();
    if (!block) continue;

    // Check full figure image block: ![alt](url)
    const imgMatch = block.match(/^\!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) {
      const alt = (imgMatch[1] || 'Tác phẩm hoa Flower Box').trim();
      const url = imgMatch[2].trim();
      out.push(`
        <figure class="my-8 rounded-2xl overflow-hidden glass-card p-2 sm:p-3 group">
          <div class="relative overflow-hidden rounded-xl bg-stone-100">
            <img src="${url}" alt="${alt}" loading="lazy" class="w-full h-auto max-h-[580px] object-cover transition-transform duration-700 group-hover:scale-[1.02] cursor-pointer" onclick="openLightbox('${url}', '${alt.replace(/'/g, "\\'")}')">
          </div>
          <figcaption class="pt-3 pb-1 text-center text-xs text-plumGray italic font-medium">
            📸 ${alt}
          </figcaption>
        </figure>
      `.trim());
      continue;
    }

    // Heading ##
    if (block.startsWith('## ')) {
      out.push(`<h3 class="font-serif text-2xl sm:text-3xl font-bold text-forest mt-10 mb-4 tracking-tight border-b border-forest/10 pb-2">${block.slice(3)}</h3>`);
      continue;
    }
    // Heading ###
    if (block.startsWith('### ')) {
      out.push(`<h4 class="font-serif text-xl sm:text-2xl font-bold text-charcoal mt-8 mb-3 tracking-tight">${block.slice(4)}</h4>`);
      continue;
    }

    // Numbered list
    if (/^\d+\.\s/.test(block)) {
      const lines = block.split(/\n/);
      let listItems = '';
      for (let line of lines) {
        const itemMatch = line.match(/^(\d+)\.\s+(.*)/);
        if (itemMatch) {
          listItems += `
            <li class="flex items-start gap-3.5">
              <span class="flex-shrink-0 w-6 h-6 rounded-full bg-forest text-gold text-xs font-bold flex items-center justify-center mt-0.5 shadow-xs">${itemMatch[1]}</span>
              <div class="leading-relaxed text-charcoal/90 text-sm sm:text-base font-normal">${itemMatch[2]}</div>
            </li>
          `.trim();
        } else if (line.trim()) {
          listItems += `<li class="leading-relaxed text-charcoal/80 text-sm sm:text-base pl-9">${line.trim()}</li>`;
        }
      }
      out.push(`<ol class="space-y-4 my-6 pl-0">${listItems}</ol>`);
      continue;
    }

    // Bullet list
    if (/^[\*\-]\s/.test(block)) {
      const lines = block.split(/\n/);
      let listItems = '';
      for (let line of lines) {
        const itemMatch = line.match(/^[\*\-]\s+(.*)/);
        if (itemMatch) {
          listItems += `
            <li class="flex items-start gap-3">
              <span class="text-gold text-xl leading-none mt-0.5">•</span>
              <span class="leading-relaxed text-charcoal/90 text-sm sm:text-base font-normal">${itemMatch[1]}</span>
            </li>
          `.trim();
        } else if (line.trim()) {
          listItems += `<li class="leading-relaxed text-charcoal/80 text-sm sm:text-base pl-6">${line.trim()}</li>`;
        }
      }
      out.push(`<ul class="space-y-3 my-6 pl-0">${listItems}</ul>`);
      continue;
    }

    // Paragraph with potential inline images
    if (block.includes('![')) {
      block = block.replace(/\!\[(.*?)\]\((.*?)\)/g, (m, alt, url) => {
        alt = (alt || 'Hoa Flower Box').trim();
        return `</p>
          <figure class="my-8 rounded-2xl overflow-hidden glass-card p-2 sm:p-3 group">
            <div class="relative overflow-hidden rounded-xl bg-stone-100">
              <img src="${url}" alt="${alt}" loading="lazy" class="w-full h-auto max-h-[580px] object-cover transition-transform duration-700 group-hover:scale-[1.02] cursor-pointer" onclick="openLightbox('${url}', '${alt.replace(/'/g, "\\'")}')">
            </div>
            <figcaption class="pt-3 pb-1 text-center text-xs text-plumGray italic font-medium">📸 ${alt}</figcaption>
          </figure>
        <p class="mb-5 leading-relaxed text-charcoal/85 text-base sm:text-lg font-light">`;
      });
    }

    out.push(`<p class="mb-5 leading-relaxed text-charcoal/85 text-base sm:text-lg font-light">${block}</p>`);
  }

  return out.join('\n');
}

// Build processed catalog
const processedBlogs = rawBlogs.map((b, idx) => {
  const cat = b.category || 'tin-tuc-su-kien';
  const meta = categoryMeta[cat] || categoryMeta['tin-tuc-su-kien'];

  // Check featured image
  const imgDir = path.join(__dirname, '..', 'backup', 'blogs', cat, b.slug, 'images');
  let featImg = '';
  if (fs.existsSync(imgDir)) {
    const files = fs.readdirSync(imgDir);
    const found = files.find(f => f.toLowerCase().startsWith('featured'));
    if (found) {
      featImg = `blogs/${cat}/${b.slug}/images/${found}`;
    } else if (files.length > 0) {
      featImg = `blogs/${cat}/${b.slug}/images/${files[0]}`;
    }
  }

  // Fallbacks
  if (!featImg) {
    if (cat === 'kien-thuc-hoa') featImg = 'blogs/blog_mau_don.jpg';
    else if (cat === 'chu-de-san-pham') featImg = 'blogs/blog_hoa_cuoi.jpg';
    else if (cat === 'dich-vu-showroom') featImg = 'blogs/blog_workshop.jpg';
    else featImg = 'blogs/event_wedding.jpg';
  }

  // Extract tags
  const textToScan = `${b.title} ${b.excerpt || ''}`.toLowerCase();
  const tags = [];
  if (textToScan.includes('chăm sóc') || textToScan.includes('bí quyết') || textToScan.includes('kinh nghiệm')) tags.push('Chăm sóc hoa');
  if (textToScan.includes('ý nghĩa') || textToScan.includes('biểu tượng') || textToScan.includes('thông điệp')) tags.push('Ý nghĩa hoa');
  if (textToScan.includes('cưới') || textToScan.includes('cô dâu')) tags.push('Hoa cưới');
  if (textToScan.includes('lan hồ điệp') || textToScan.includes('cattleya')) tags.push('Lan hồ điệp');
  if (textToScan.includes('mẫu đơn')) tags.push('Hoa mẫu đơn');
  if (textToScan.includes('cẩm tú cầu')) tags.push('Cẩm tú cầu');
  if (textToScan.includes('allium')) tags.push('Allium');
  if (textToScan.includes('oải hương') || textToScan.includes('lavender')) tags.push('Lavender');
  if (textToScan.includes('thanh liễu')) tags.push('Thanh liễu');
  if (textToScan.includes('sen')) tags.push('Hoa sen');
  if (textToScan.includes('protea')) tags.push('Protea');
  if (textToScan.includes('workshop')) tags.push('Workshop');
  if (textToScan.includes('showroom') || textToScan.includes('pasteur') || textToScan.includes('hai bà trưng')) tags.push('Showroom');
  if (textToScan.includes('golf') || textToScan.includes('sự kiện') || textToScan.includes('triển lãm')) tags.push('Sự kiện');
  if (textToScan.includes('giáng sinh') || textToScan.includes('tết') || textToScan.includes('8.3') || textToScan.includes('8/3') || textToScan.includes('20/10')) tags.push('Mùa lễ hội');

  if (tags.length === 0) {
    if (cat === 'kien-thuc-hoa') tags.push('Tri thức hoa', 'Nghệ thuật hoa');
    else if (cat === 'chu-de-san-pham') tags.push('Bộ sưu tập', 'Phong cách');
    else if (cat === 'dich-vu-showroom') tags.push('Trải nghiệm', 'Boutique');
    else tags.push('Tin tức', 'Flower Box');
  }

  const words = b.word_count || 120;
  const readTime = Math.max(1, Math.round(words / 85));

  // Clean title
  let cleanTitle = b.title.replace(/\s+/g, ' ').trim();
  if (cleanTitle.endsWith('.')) cleanTitle = cleanTitle.slice(0, -1);

  // Gallery of images
  const gallery = (b.content_images || []).map(ci => ({
    url: `blogs/${cat}/${b.slug}/images/${ci.filename || path.basename(ci.local_path || '')}`,
    alt: ci.alt || cleanTitle
  }));

  const related = getRelatedProducts(cleanTitle, b.excerpt || '', cat);
  const formattedHtml = formatContentHtml(b.content_markdown, cat, b.slug);

  return {
    id: idx + 1,
    slug: b.slug,
    title: cleanTitle,
    category: cat,
    category_name: meta.name,
    category_short: meta.short,
    category_icon: meta.icon,
    category_badge_class: meta.badgeClass,
    accent_color: meta.accentColor,
    excerpt: (b.excerpt || '').trim(),
    featured_image: featImg,
    image_count: Math.max(1, (b.content_images || []).length + 1),
    word_count: words,
    reading_time_min: readTime,
    tags: tags.slice(0, 3),
    gallery: gallery,
    related_products: related,
    content_html: formattedHtml,
    published_date: 'Lưu trữ Flower Box Archives'
  };
});

// Output files
const outputContent = `// Flower Box - Master Blogs Catalog (77 Articles)
// Auto-generated data file for blogs sharing about flowers
window.FLOWER_BOX_BLOG_CATEGORIES = ${JSON.stringify(categoryMeta, null, 2)};

window.FLOWER_BOX_BLOGS = ${JSON.stringify(processedBlogs, null, 2)};
`;

const targets = [
  path.join(__dirname, '..', 'docs', 'blogs_data.js'),
  path.join(__dirname, '..', 'docs', 'prototype', 'blogs_data.js')
];

targets.forEach(target => {
  fs.writeFileSync(target, outputContent, 'utf8');
  console.log(`Saved blogs data to ${target} (${(outputContent.length / 1024).toFixed(1)} KB)`);
});
