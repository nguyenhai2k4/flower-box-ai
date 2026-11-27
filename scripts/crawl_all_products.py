import os
import sys
import re
import json
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "https://flowerbox.com.vn"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def crawl_products_list():
    all_products = []
    seen_urls = set()

    for page in range(1, 35):
        url = f"{BASE_URL}/products?page={page}" if page > 1 else f"{BASE_URL}/products"
        print(f"Crawling page {page}: {url}...")
        try:
            r = requests.get(url, headers=HEADERS, timeout=15)
            if r.status_code != 200:
                print(f"Page {page} returned status {r.status_code}, stopping.")
                break
            soup = BeautifulSoup(r.text, 'html.parser')
            items = soup.select('.product-item-wrap')
            if not items:
                print(f"No product items found on page {page}, stopping.")
                break

            print(f"  Found {len(items)} products on page {page}")
            for it in items:
                link_el = it.select_one('.product-info .name a') or it.select_one('a')
                img_el = it.select_one('img')

                title = link_el.get_text(strip=True) if link_el else (img_el.get('alt', '').strip() if img_el else "")
                product_url = link_el['href'].strip() if link_el and link_el.get('href') else ""
                thumb_src = img_el.get('src', '').strip() if img_el else ""

                if not thumb_src and not product_url:
                    continue

                full_thumb_url = urljoin(BASE_URL, thumb_src)
                
                # Derive full-res image URL by removing -300x300, -310x210, etc.
                full_res_url = re.sub(r'-\d+x\d+(\.[a-zA-Z0-9]+)$', r'\1', full_thumb_url)

                # Extract category folder from URL path (e.g. /uploads/3/ngay-cua-me/...)
                parsed_path = urlparse(full_res_url).path
                path_parts = [p for p in parsed_path.split('/') if p]
                # typically ['uploads', '3', 'category_name', 'filename.jpg']
                category = "general"
                if len(path_parts) >= 3 and path_parts[0] == 'uploads':
                    category = path_parts[2] if len(path_parts) >= 4 else path_parts[1]

                slug = product_url.split('/')[-1] if product_url else re.sub(r'[^\w\-]', '_', title)

                item_data = {
                    "title": title,
                    "slug": slug,
                    "product_url": product_url,
                    "category": category,
                    "thumb_url": full_thumb_url,
                    "full_res_url": full_res_url,
                    "page": page
                }
                
                # Deduplicate by product_url or full_res_url
                key = product_url or full_res_url
                if key not in seen_urls:
                    seen_urls.add(key)
                    all_products.append(item_data)

        except Exception as e:
            print(f"Error crawling page {page}: {e}")
            break

    print(f"\nTotal unique products discovered across all pages: {len(all_products)}")
    
    # Category summary
    cat_counts = {}
    for p in all_products:
        cat_counts[p['category']] = cat_counts.get(p['category'], 0) + 1
    
    print("\nProducts breakdown by category:")
    for cat, count in sorted(cat_counts.items(), key=lambda x: -x[1]):
        print(f"  {cat}: {count} products")

    with open("d:/flower-box/scripts/all_crawled_products.json", "w", encoding="utf-8") as f:
        json.dump(all_products, f, ensure_ascii=False, indent=2)
    print("Saved all_crawled_products.json")

if __name__ == '__main__':
    crawl_products_list()
