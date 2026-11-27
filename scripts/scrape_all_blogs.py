import os
import sys
import re
import csv
import json
import time
from urllib.parse import urljoin, urlparse, unquote
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests
from bs4 import BeautifulSoup
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "https://flowerbox.com.vn"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

BACKUP_ROOT = os.path.abspath("d:/flower-box/backup")
BLOGS_ROOT = os.path.join(BACKUP_ROOT, "blogs")

def sanitize_filename(name):
    # Remove characters not allowed in Windows filenames
    name = re.sub(r'[\\/*?:"<>|]', "", name)
    name = re.sub(r'\s+', "-", name)
    return name.strip(".-")

def download_binary(url, dest_path, retries=3):
    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 0:
        return True
    
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    for attempt in range(retries):
        try:
            r = requests.get(url, headers=HEADERS, timeout=20)
            if r.status_code == 200:
                with open(dest_path, "wb") as f:
                    f.write(r.content)
                return True
        except Exception as e:
            if attempt == retries - 1:
                print(f"Error downloading {url}: {e}")
            time.sleep(1)
    return False

def html_to_markdown(soup_node, image_map):
    """
    Converts a BeautifulSoup element into clean GitHub-flavored Markdown,
    mapping image URLs to their local downloaded paths.
    """
    lines = []
    
    for elem in soup_node.children:
        if isinstance(elem, str):
            text = elem.strip()
            if text:
                lines.append(text)
            continue
            
        tag = elem.name
        if not tag:
            continue
            
        if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            level = int(tag[1])
            heading_text = elem.get_text(strip=True)
            if heading_text:
                lines.append(f"{'#' * level} {heading_text}\n")
        elif tag == 'p':
            # Check if p contains only an image
            imgs = elem.find_all('img')
            p_text = elem.get_text(strip=True)
            if imgs and not p_text:
                for img in imgs:
                    src = img.get('src', '').strip()
                    alt = img.get('alt', '').strip() or "Hình ảnh"
                    local_path = image_map.get(src, src)
                    lines.append(f"![{alt}]({local_path})\n")
            elif imgs and p_text:
                # Mixed paragraph
                for child in elem.children:
                    if child.name == 'img':
                        src = child.get('src', '').strip()
                        alt = child.get('alt', '').strip() or "Hình ảnh"
                        local_path = image_map.get(src, src)
                        lines.append(f"\n![{alt}]({local_path})\n")
                    elif isinstance(child, str):
                        c_text = child.strip()
                        if c_text:
                            lines.append(c_text)
                    elif child.name in ['strong', 'b']:
                        lines.append(f"**{child.get_text(strip=True)}**")
                    elif child.name in ['em', 'i']:
                        lines.append(f"*{child.get_text(strip=True)}*")
                    elif child.name == 'a':
                        lines.append(f"[{child.get_text(strip=True)}]({child.get('href', '#')})")
                    else:
                        lines.append(child.get_text(strip=True))
                lines.append("\n")
            else:
                formatted_p = format_inline_html(elem)
                if formatted_p:
                    lines.append(f"{formatted_p}\n")
        elif tag == 'img':
            src = elem.get('src', '').strip()
            alt = elem.get('alt', '').strip() or "Hình ảnh"
            local_path = image_map.get(src, src)
            lines.append(f"![{alt}]({local_path})\n")
        elif tag in ['ul', 'ol']:
            for idx, li in enumerate(elem.find_all('li', recursive=False)):
                prefix = f"{idx+1}. " if tag == 'ol' else "- "
                li_text = format_inline_html(li)
                lines.append(f"{prefix}{li_text}")
            lines.append("\n")
        elif tag == 'blockquote':
            bq_text = elem.get_text(strip=True)
            lines.append(f"> {bq_text}\n")
        else:
            # Fallback
            sub_text = format_inline_html(elem)
            if sub_text:
                lines.append(f"{sub_text}\n")

    md_output = "\n".join(lines)
    # Clean up excess consecutive blank lines
    md_output = re.sub(r'\n{3,}', '\n\n', md_output).strip()
    return md_output

def format_inline_html(node):
    res = []
    for c in node.children:
        if isinstance(c, str):
            res.append(c)
        elif c.name in ['strong', 'b']:
            res.append(f"**{c.get_text(strip=True)}**")
        elif c.name in ['em', 'i']:
            res.append(f"*{c.get_text(strip=True)}*")
        elif c.name == 'a':
            text = c.get_text(strip=True)
            href = c.get('href', '#')
            res.append(f"[{text}]({href})")
        elif c.name == 'br':
            res.append("\n")
        else:
            res.append(c.get_text(strip=True))
    return "".join(res).strip()

def discover_all_articles():
    print("Discovering all articles from Flower Box...")
    articles_dict = {} # url -> dict(url, title, section, category)

    # 1. Fetch paginated /blog (Kiến thức và chăm sóc hoa)
    print("Fetching /blog pagination...")
    page = 1
    while True:
        url = f"{BASE_URL}/blog?page={page}" if page > 1 else f"{BASE_URL}/blog"
        try:
            r = requests.get(url, headers=HEADERS, timeout=15)
            if r.status_code != 200: break
            soup = BeautifulSoup(r.text, 'html.parser')
            items = soup.select('.post-item')
            if not items: break
            for it in items:
                a = it.select_one('.post-title a') or it.select_one('a')
                if not a or not a.get('href'): continue
                link = a['href'].strip()
                title = a.get_text(strip=True)
                articles_dict[link] = {
                    "url": link,
                    "title": title,
                    "category": "kien-thuc-hoa",
                    "category_name": "Kiến thức & Chăm sóc hoa"
                }
            pages = [int(p.text) for p in soup.select('.pagination a') if p.text.isdigit()]
            if not pages or page >= max(pages): break
            page += 1
        except Exception as e:
            print(f"Error fetching /blog page {page}: {e}")
            break

    # 2. Fetch paginated /tin-tuc (Tin tức & sự kiện)
    print("Fetching /tin-tuc pagination...")
    page = 1
    while True:
        url = f"{BASE_URL}/tin-tuc?page={page}" if page > 1 else f"{BASE_URL}/tin-tuc"
        try:
            r = requests.get(url, headers=HEADERS, timeout=15)
            if r.status_code != 200: break
            soup = BeautifulSoup(r.text, 'html.parser')
            items = soup.select('.post-item')
            if not items: break
            for it in items:
                a = it.select_one('.post-title a') or it.select_one('a')
                if not a or not a.get('href'): continue
                link = a['href'].strip()
                title = a.get_text(strip=True)
                if link not in articles_dict:
                    articles_dict[link] = {
                        "url": link,
                        "title": title,
                        "category": "tin-tuc-su-kien",
                        "category_name": "Tin tức & Sự kiện"
                    }
            pages = [int(p.text) for p in soup.select('.pagination a') if p.text.isdigit()]
            if not pages or page >= max(pages): break
            page += 1
        except Exception as e:
            print(f"Error fetching /tin-tuc page {page}: {e}")
            break

    # 3. Check sitemap.xml for remaining articles
    print("Fetching sitemap.xml...")
    try:
        r = requests.get(f"{BASE_URL}/sitemap.xml", headers=HEADERS, timeout=15)
        root = ET.fromstring(r.content)
        sitemap_urls = [elem.text for elem in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
        
        ignored = [
            BASE_URL, f"{BASE_URL}/", f"{BASE_URL}/phan-hoi", f"{BASE_URL}/san-pham",
            f"{BASE_URL}/lien-he", f"{BASE_URL}/gioi-thieu", f"{BASE_URL}/blog",
            f"{BASE_URL}/tin-tuc", f"{BASE_URL}/galleries", f"{BASE_URL}/thu-vien"
        ]

        for s_url in sitemap_urls:
            if s_url in ignored or '/gallery/' in s_url:
                continue
            if s_url not in articles_dict:
                slug = s_url.split('/')[-1]
                # Determine category
                if any(x in slug for x in ['pasteur', 'hai-ba-trung', 'workshop', 'sweet-benefit', 'clients']):
                    cat = "dich-vu-showroom"
                    cat_name = "Showroom & Trải nghiệm"
                elif any(x in slug for x in ['hoa-cuoi', 'hoa-su-kien', 'hoa-theo-chu-de', 'hoa-trang-tri', 'chau-hoa', 'lan-ho-diep', 'hoa-cat-canh']):
                    cat = "chu-de-san-pham"
                    cat_name = "Chủ đề & Bộ sưu tập hoa"
                else:
                    cat = "tin-tuc-su-kien"
                    cat_name = "Tin tức & Sự kiện"
                
                articles_dict[s_url] = {
                    "url": s_url,
                    "title": "",
                    "category": cat,
                    "category_name": cat_name
                }
    except Exception as e:
        print(f"Error checking sitemap.xml: {e}")

    print(f"Discovered total {len(articles_dict)} unique articles to scrape!")
    return list(articles_dict.values())

def scrape_single_article(article_meta):
    url = article_meta["url"]
    category_slug = article_meta["category"]
    category_name = article_meta["category_name"]
    slug = url.split('/')[-1]

    try:
        r = requests.get(url, headers=HEADERS, timeout=20)
        if r.status_code != 200:
            print(f"Failed to fetch {url}: status {r.status_code}")
            return None
        
        soup = BeautifulSoup(r.text, 'html.parser')
        
        # Title
        title_el = soup.select_one('h1') or soup.select_one('.post-title')
        title = title_el.get_text(strip=True) if title_el else article_meta.get("title", slug)
        
        # Post description / Excerpt
        desc_el = soup.select_one('meta[property="og:description"]') or soup.select_one('meta[name="description"]')
        excerpt = desc_el.get('content', '').strip() if desc_el else ""

        # Featured image
        og_img_el = soup.select_one('meta[property="og:image"]')
        featured_img_url = og_img_el.get('content') if og_img_el else None
        if featured_img_url:
            featured_img_url = urljoin(BASE_URL, featured_img_url)

        # Content container
        content_el = soup.select_one('.post-content')
        if not content_el:
            content_el = soup.select_one('article') or soup.select_one('.main-content')

        if not content_el:
            print(f"Warning: No content container found for {url}")
            return None

        # Prepare folder structure: backup/blogs/<category>/<slug>/
        post_dir = os.path.join(BLOGS_ROOT, category_slug, slug)
        images_dir = os.path.join(post_dir, "images")
        os.makedirs(images_dir, exist_ok=True)

        # Download featured image
        image_map = {} # original_url -> relative local path
        local_featured_image = None
        if featured_img_url:
            f_ext = os.path.splitext(urlparse(featured_img_url).path)[1] or ".jpg"
            if len(f_ext) > 5 or not f_ext.startswith('.'):
                f_ext = ".jpg"
            local_featured_name = f"featured{f_ext}"
            dest_f = os.path.join(images_dir, local_featured_name)
            if download_binary(featured_img_url, dest_f):
                local_featured_image = f"./images/{local_featured_name}"
                image_map[featured_img_url] = local_featured_image

        # Find and download all images in content
        content_images = []
        raw_imgs = content_el.select('img')
        img_idx = 1
        for im in raw_imgs:
            raw_src = im.get('src')
            if not raw_src:
                continue
            full_src = urljoin(BASE_URL, raw_src.strip())
            
            # Avoid re-downloading featured image if identical
            if full_src in image_map:
                continue
                
            # Derive clean image name
            orig_name = os.path.basename(urlparse(full_src).path)
            orig_name = unquote(orig_name)
            name_part, ext_part = os.path.splitext(orig_name)
            if not ext_part or len(ext_part) > 5:
                ext_part = ".jpg"
            
            clean_name = f"img_{img_idx:02d}_{sanitize_filename(name_part)[:30]}{ext_part}"
            dest_img_path = os.path.join(images_dir, clean_name)
            
            if download_binary(full_src, dest_img_path):
                rel_path = f"./images/{clean_name}"
                image_map[raw_src] = rel_path
                image_map[full_src] = rel_path
                content_images.append({
                    "original_url": full_src,
                    "local_path": rel_path,
                    "alt": im.get('alt', ''),
                    "filename": clean_name
                })
                img_idx += 1

        # Convert content to Markdown
        markdown_body = html_to_markdown(content_el, image_map)

        # Clean HTML (with rewritten image paths)
        content_html_clean = str(content_el)
        for orig, local in image_map.items():
            content_html_clean = content_html_clean.replace(orig, local)

        # Plain text
        plain_text = content_el.get_text(separator="\n", strip=True)
        word_count = len(plain_text.split())

        # Construct frontmatter
        frontmatter = f"""---
title: "{title.replace('"', '\\"')}"
slug: "{slug}"
category: "{category_slug}"
category_name: "{category_name}"
excerpt: "{excerpt.replace('"', '\\"')}"
source_url: "{url}"
featured_image: "{local_featured_image or ''}"
image_count: {len(content_images) + (1 if local_featured_image else 0)}
word_count: {word_count}
scraped_at: "{time.strftime('%Y-%m-%d %H:%M:%S')}"
---

"""
        full_markdown = frontmatter + markdown_body

        # 1. Save article.md
        with open(os.path.join(post_dir, "article.md"), "w", encoding="utf-8") as f:
            f.write(full_markdown)

        # 2. Save content.html
        with open(os.path.join(post_dir, "content.html"), "w", encoding="utf-8") as f:
            f.write(content_html_clean)

        # 3. Save article.json
        article_data = {
            "title": title,
            "slug": slug,
            "category": category_slug,
            "category_name": category_name,
            "excerpt": excerpt,
            "source_url": url,
            "featured_image": {
                "original_url": featured_img_url,
                "local_path": local_featured_image
            },
            "content_images": content_images,
            "image_count": len(content_images) + (1 if local_featured_image else 0),
            "word_count": word_count,
            "content_markdown": markdown_body,
            "content_html": content_html_clean,
            "plain_text": plain_text,
            "scraped_at": time.strftime('%Y-%m-%d %H:%M:%S')
        }
        with open(os.path.join(post_dir, "article.json"), "w", encoding="utf-8") as f:
            json.dump(article_data, f, ensure_ascii=False, indent=2)

        print(f"Scraped [{category_slug}] {title[:40]}... ({len(content_images)} images)")
        return article_data

    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return None

def main():
    start_time = time.time()
    articles = discover_all_articles()

    print(f"\nStarting concurrent backup of {len(articles)} articles with 8 threads...")
    all_results = []
    
    with ThreadPoolExecutor(max_workers=8) as executor:
        future_to_article = {executor.submit(scrape_single_article, a): a for a in articles}
        for future in as_completed(future_to_article):
            res = future.result()
            if res:
                all_results.append(res)

    print(f"\nSuccessfully scraped and backed up {len(all_results)} of {len(articles)} articles!")

    # Sort results by category, then title
    all_results.sort(key=lambda x: (x["category"], x["title"]))

    # 1. Save Master Catalog JSON
    master_catalog_path = os.path.join(BACKUP_ROOT, "all_blogs_catalog.json")
    with open(master_catalog_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)
    print(f"Saved master catalog JSON: {master_catalog_path}")

    # 2. Save Master Catalog CSV
    master_csv_path = os.path.join(BACKUP_ROOT, "all_blogs_catalog.csv")
    with open(master_csv_path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["STT", "Tiêu đề", "Danh mục", "Slug", "Số ảnh", "Số từ", "Đường dẫn bài viết", "URL Gốc", "Tóm tắt"])
        for idx, item in enumerate(all_results, 1):
            writer.writerow([
                idx,
                item["title"],
                item["category_name"],
                item["slug"],
                item["image_count"],
                item["word_count"],
                f"backup/blogs/{item['category']}/{item['slug']}/article.md",
                item["source_url"],
                item["excerpt"]
            ])
    print(f"Saved master catalog CSV: {master_csv_path}")

    # Calculate statistics
    total_images = sum(item["image_count"] for item in all_results)
    total_words = sum(item["word_count"] for item in all_results)
    categories = {}
    for item in all_results:
        cat = item["category_name"]
        categories[cat] = categories.get(cat, 0) + 1

    # 3. Save Summary Markdown
    summary_path = os.path.join(BACKUP_ROOT, "BACKUP_SUMMARY.md")
    with open(summary_path, "w", encoding="utf-8") as f:
        f.write(f"""# Flower Box — Blog & Content Backup Summary

- **Thời gian thực hiện (Timestamp):** {time.strftime('%Y-%m-%d %H:%M:%S')}
- **Tổng số bài viết đã sao lưu (Total Articles):** {len(all_results)}
- **Tổng số hình ảnh đã tải về (Total Images):** {total_images}
- **Tổng số từ vựng (Total Words):** {total_words:,} từ
- **Thời gian hoàn thành:** {round(time.time() - start_time, 2)} giây

---

## 1. Phân Bổ Danh Mục Bài Viết (Category Breakdown)
| Danh mục | Thư mục | Số bài viết |
|---|---|---|
""")
        for cat_name, count in sorted(categories.items(), key=lambda x: -x[1]):
            cat_slug = next(x["category"] for x in all_results if x["category_name"] == cat_name)
            f.write(f"| **{cat_name}** | `blogs/{cat_slug}/` | {count} bài |\n")

        f.write(f"""
---

## 2. Cấu Trúc Thư Mục Sao Lưu Hệ Thống (Systematic Folder Structure)
```
flower-box/
└── backup/
    ├── branding/
    │   ├── logos/
    │   │   ├── logo_header.png        # Logo chính trên thanh điều hướng
    │   │   ├── logo_footer.png        # Logo chân trang (trắng/âm bản)
    │   │   └── favicon.png            # Icon trình duyệt
    │   ├── brand_identity.json        # Dữ liệu JSON thương hiệu (màu sắc, font, showroom, hotline)
    │   └── BRAND_GUIDE.md             # Hướng dẫn phong cách thương hiệu Flower Box
    │
    ├── blogs/
    │   ├── kien-thuc-hoa/             # Các bài chia sẻ kiến thức, ý nghĩa hoa, cách chăm sóc
    │   ├── tin-tuc-su-kien/           # Hoạt động, thiện nguyện, sự kiện, chương trình lễ tết
    │   ├── chu-de-san-pham/           # Định vị phong cách hoa cưới, hoa sự kiện, lan hồ điệp
    │   └── dich-vu-showroom/          # Workshop, showroom Pasteur, Hai Bà Trưng, B2B services
    │       └── [post-slug]/
    │           ├── article.md         # File Markdown đầy đủ frontmatter, link ảnh cục bộ
    │           ├── article.json       # Dữ liệu JSON chuẩn hóa cho CMS/Database seeder
    │           ├── content.html       # Mã nguồn HTML sạch của thân bài
    │           └── images/            # Toàn bộ ảnh bài viết và ảnh đại diện chất lượng cao
    │               ├── featured.jpg
    │               ├── img_01_....jpg
    │               └── ...
    │
    ├── all_blogs_catalog.json         # Danh mục tổng hợp toàn bộ bài viết (JSON)
    ├── all_blogs_catalog.csv          # Bảng tính tổng hợp toàn bộ bài viết (Excel/CSV)
    └── BACKUP_SUMMARY.md              # Báo cáo tổng kết sao lưu
```

---

## 3. Danh Sách Bài Viết Đã Sao Lưu (Scraped Articles Catalog)
| STT | Tiêu Đề Bài Viết | Danh Mục | Số Ảnh | Số Từ | Đường Dẫn Lưu Trữ |
|---|---|---|---|---|---|
""")
        for idx, item in enumerate(all_results, 1):
            f.write(f"| {idx} | {item['title']} | {item['category_name']} | {item['image_count']} | {item['word_count']} | [`blogs/{item['category']}/{item['slug']}/`](blogs/{item['category']}/{item['slug']}/article.md) |\n")

    print(f"Saved backup summary Markdown: {summary_path}")

if __name__ == '__main__':
    main()
