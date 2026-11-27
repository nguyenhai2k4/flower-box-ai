import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function loadBrowserScript(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: filePath });
  return sandbox.window;
}

function prefixMediaPath(value) {
  if (!value || typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return '/' + trimmed.replace(/^\.\//, '');
}

const LEGACY_MEDIA_PATH_FIXES = {
  // Fix broken related_products paths
  '/products/bo-hoa/bo-hoa-hong-pastel-fbb-12-1.jpg': '/products/bo-hoa/bo-hoa-chuc-mung-fbbo-001.jpg',
  '/products/lan-ho-diep/chau-lan-ho-diep-20-canh-sang-trong-fbch-09-1.jpg':
    '/products/lan-ho-diep/lan-ho-diep-trang-1-canh-fbor-004.jpg',
  '/products/hop-hoa/hop-hoa-hong-ecuador-fbb-01-1.jpg': '/products/hop-hoa/hop-da-hoa-fbtb-003.JPG',
  '/products/hoa-cuoi/bo-hoa-cuoi-tinh-yeu-vinh-cuu-fbw-01-1.jpg': '/products/hoa-cuoi/bo-hoa-cuoi-fbwd-001.jpg',
  '/products/ke-hoa/ke-hoa-khai-truong-hong-phat-fbk-01-1.jpg': '/products/ke-hoa/ke-hoa-chuc-mung-cfpe-002.jpg',
  '/products/chau-hoa/chau-hoa-thiet-ke-dac-biet-fbc-01-1.jpg': '/products/chau-hoa/mau-don-chau-fbfp-005.jpg',
  // Map removed legacy docs/blogs/*.jpg duplicates to canonical backup/blogs/... paths
  '/blogs/event_wedding.jpg':
    '/blogs/tin-tuc-su-kien/tiec-cuoi-ngoai-troi-xu-huong-dam-cuoi-mua-he-2015/images/featured.jpg',
  '/blogs/event_golf.jpg':
    '/blogs/tin-tuc-su-kien/flower-box-tai-tro-ky-niem-100-golflife-magazine/images/featured.JPG',
  '/blogs/event_malaysia.jpg':
    '/blogs/tin-tuc-su-kien/phu-nhan-cua-cuu-thu-tuong-malaysia-den-tham-flower-box/images/featured.jpg',
  '/blogs/event_xmas.jpg':
    '/blogs/tin-tuc-su-kien/chuong-trinh-giang-sinh-hanh-phuc-cho-tre-em-hivaids/images/featured.jpg',
  '/blogs/blog_mau_don.jpg':
    '/blogs/kien-thuc-hoa/hoa-mau-don-hien-than-cua-hanh-phuc/images/featured.jpg',
  '/blogs/blog_cam_tu_cau.jpg':
    '/blogs/kien-thuc-hoa/cam-tu-cau-sac-may-bong-benh/images/featured.JPG',
  '/blogs/blog_lan_ho_diep.jpg':
    '/blogs/kien-thuc-hoa/bi-quyet-cham-soc-lan-ho-diep/images/featured.jpg',
  '/blogs/blog_workshop.jpg':
    '/blogs/dich-vu-showroom/floral-art-workshop/images/featured.jpg',
  '/blogs/blog_hoa_cuoi.jpg':
    '/blogs/chu-de-san-pham/hoa-cuoi/images/featured.JPG',
  '/blogs/blog_phi_yen.jpg':
    '/blogs/kien-thuc-hoa/hoa-phi-yen-duyen-dang-thang-7/images/featured.jpg',
  '/blogs/blog_allium.jpg':
    '/blogs/kien-thuc-hoa/allium-qua-cau-uoc-mo/images/featured.JPG',
  '/blogs/blog_thanh_lieu.jpg':
    '/blogs/kien-thuc-hoa/hoa-thanh-lieu-ve-dep-hoa-dong-noi/images/featured.jpg',
  '/blogs/blog_arapang.jpg':
    '/blogs/kien-thuc-hoa/arapang-thien-than-dang-yeu/images/featured.jpg',
};

function resolveCanonicalMediaPath(value) {
  const prefixed = prefixMediaPath(value);
  return LEGACY_MEDIA_PATH_FIXES[prefixed] || prefixed;
}

function normalizeBlogHtml(html) {
  if (!html || typeof html !== 'string') return '';

  let result = html;

  // Prefix relative src="blogs/..." and src="products/..."
  result = result.replace(/src="(blogs|products)\//g, 'src="/$1/');

  // Replace inline onclick="openLightbox('url', 'caption')" with data attributes for React delegation
  // Supports escaped quotes inside the single-quoted arguments
  result = result.replace(
    /onclick="openLightbox\('((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\)"/g,
    (_match, url, caption) => {
      const normalizedUrl = prefixMediaPath(url.replace(/\\'/g, "'"));
      const cleanCaption = caption
        .replace(/\\'/g, "'")
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;');
      return `data-lightbox-src="${normalizedUrl}" data-lightbox-caption="${cleanCaption}"`;
    }
  );

  // Also rewrite any products.html# links inside article HTML if present
  result = result.replace(/href="products\.html#([^"]*)"/g, 'href="/products#$1"');

  return result;
}

function main() {
  const outDir = path.join(ROOT, 'src', 'data');
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Process products_data.js
  const productsWin = loadBrowserScript(path.join(ROOT, 'docs', 'products_data.js'));
  const rawCategories = productsWin.FLOWER_BOX_CATEGORIES || [];
  const rawProducts = productsWin.FLOWER_BOX_PRODUCTS || [];

  const products = rawProducts.map((p) => ({
    ...p,
    image: prefixMediaPath(p.image),
  }));

  const productsOut = {
    categories: rawCategories,
    products,
  };

  fs.writeFileSync(
    path.join(outDir, 'products.json'),
    JSON.stringify(productsOut, null, 2),
    'utf8'
  );

  // 2. Process blogs_data.js
  const blogsWin = loadBrowserScript(path.join(ROOT, 'docs', 'blogs_data.js'));
  const rawBlogCategories = blogsWin.FLOWER_BOX_BLOG_CATEGORIES || {};
  const rawBlogs = blogsWin.FLOWER_BOX_BLOGS || [];

  const articles = rawBlogs.map((b) => ({
    ...b,
    featured_image: resolveCanonicalMediaPath(b.featured_image),
    gallery: (b.gallery || []).map((g) => ({
      ...g,
      url: resolveCanonicalMediaPath(g.url),
    })),
    related_products: (b.related_products || []).map((rp) => ({
      ...rp,
      img: resolveCanonicalMediaPath(rp.img),
      link: (rp.link || '').replace(/^products\.html#/, '/products#').replace(/^products\.html$/, '/products'),
    })),
    content_html: normalizeBlogHtml(b.content_html),
  }));

  const blogsOut = {
    categories: rawBlogCategories,
    articles,
  };

  const blogsJsonStr = JSON.stringify(blogsOut, null, 2);
  fs.writeFileSync(path.join(outDir, 'blogs.json'), blogsJsonStr, 'utf8');

  // Assertions
  console.log(`Product categories: ${rawCategories.length}`);
  console.log(`Products exported: ${products.length}`);
  console.log(`Blog categories: ${Object.keys(rawBlogCategories).length}`);
  console.log(`Blog articles exported: ${articles.length}`);

  if (rawCategories.length !== 18) throw new Error(`Expected 18 product categories, got ${rawCategories.length}`);
  if (products.length !== 679) throw new Error(`Expected 679 products, got ${products.length}`);
  if (Object.keys(rawBlogCategories).length !== 4) throw new Error(`Expected 4 blog categories, got ${Object.keys(rawBlogCategories).length}`);
  if (articles.length !== 77) throw new Error(`Expected 77 articles, got ${articles.length}`);
  if (blogsJsonStr.includes('products.html#')) throw new Error('Found leftover products.html# in blogs.json');
  if (blogsJsonStr.includes('openLightbox(')) throw new Error('Found leftover openLightbox( in blogs.json');

  console.log('Data export and verification succeeded.');
}

main();
