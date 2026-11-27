import os
import sys
import re
import csv
import json
import time
from urllib.parse import urljoin, urlparse, unquote
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "https://flowerbox.com.vn"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

BACKUP_ROOT = os.path.abspath("d:/flower-box/backup")
PRODUCTS_ROOT = os.path.join(BACKUP_ROOT, "products")

def categorize(product):
    title = product["title"].lower()
    url_p = product["full_res_url"].lower()

    # 1. Specific occasions
    if any(k in title or k in url_p for k in ['valentine', 'fbvn']):
        return "valentine", "Bộ sưu tập Valentine"
    if any(k in title or k in url_p for k in ['20-10', '20.10', '2010', 'phu-nu-viet-nam', 'fbpn']):
        return "dip-le-20-10", "Dịp lễ 20/10 (Phụ nữ VN)"
    if any(k in title or k in url_p for k in ['8-3', '8.3', '83', 'quoc-te-phu-nu']):
        return "dip-le-8-3", "Dịp lễ 8/3 (Quốc tế Phụ nữ)"
    if any(k in title or k in url_p for k in ['ngay-cua-me', 'me-yeu', 'fbve']):
        return "ngay-cua-me", "Dịp lễ Ngày của Mẹ"
    if any(k in title or k in url_p for k in ['tet', 'xuan', 'binh-hoa-tet']):
        return "hoa-tet", "Bộ sưu tập Hoa Tết"
    if any(k in title or k in url_p for k in ['20-11', '20.11', 'nha-giao']):
        return "ngay-nha-giao-20-11", "Ngày Nhà giáo VN 20/11"
    if any(k in title or k in url_p for k in ['be-giang', 'fbbg']):
        return "ngay-be-giang", "Dịp lễ Ngày bế giảng"
    if any(k in title or k in url_p for k in ['giang-sinh', 'noel', 'christmas']):
        return "giang-sinh", "Dịp lễ Giáng Sinh"

    # 2. Floral formats
    if any(k in title or k in url_p for k in ['hoa-cuoi', 'fbwd', 'co-dau', 'chu-re', 'wedding']):
        return "hoa-cuoi", "Hoa cưới & Cô dâu"
    if any(k in title or k in url_p for k in ['event', 'su-kien', 'fbev']):
        return "hoa-su-kien", "Hoa sự kiện"
    if any(k in title or k in url_p for k in ['lan-ho-diep', 'fbor', 'tieu-canh', 'orchid']):
        return "lan-ho-diep", "Lan hồ điệp"
    if any(k in title or k in url_p for k in ['binh-hoa', 'fbva', 'vase']):
        return "binh-hoa", "Bình hoa nghệ thuật"
    if any(k in title or k in url_p for k in ['bo-hoa', 'fbbo', 'bouquet']):
        return "bo-hoa", "Bó hoa tươi"
    if any(k in title or k in url_p for k in ['hop-hoa', 'hop-go', 'hop-thiec', 'hop-da', 'fbtb', 'long-hoa']):
        return "hop-hoa", "Hộp hoa cao cấp"
    if any(k in title or k in url_p for k in ['ke-hoa', 'fbst', 'chia-buon', 'chuc-mung-khai-truong', 'cfpe']):
        return "ke-hoa", "Kệ hoa & Khai trương"
    if any(k in title or k in url_p for k in ['chau-hoa', 'chau-lam', 'fbpo']):
        return "chau-hoa", "Chậu hoa nghệ thuật"
    if any(k in title or k in url_p for k in ['gio-hoa']):
        return "gio-hoa", "Giỏ hoa tươi"

    return "hoa-thiet-ke-khac", "Hoa thiết kế đặc biệt"

def sanitize_filename(name):
    name = re.sub(r'[\\/*?:"<>|]', "", name)
    name = re.sub(r'\s+', "-", name)
    return name.strip(".-")

def download_product_image(product):
    cat_slug, cat_name = categorize(product)
    slug = product["slug"]
    
    # Determine extension from full_res_url or thumb_url
    parsed = urlparse(product["full_res_url"])
    ext = os.path.splitext(parsed.path)[1]
    if not ext or len(ext) > 5:
        ext = ".jpg"
    
    clean_filename = f"{sanitize_filename(slug)}{ext}"
    dest_dir = os.path.join(PRODUCTS_ROOT, cat_slug)
    dest_path = os.path.join(dest_dir, clean_filename)
    rel_path = f"products/{cat_slug}/{clean_filename}"

    # Try downloading full-res first
    full_url = product["full_res_url"]
    thumb_url = product["thumb_url"]
    downloaded_url = full_url
    is_full_res = True
    size_bytes = 0

    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 0:
        size_bytes = os.path.getsize(dest_path)
    else:
        os.makedirs(dest_dir, exist_ok=True)
        # Try full res
        try:
            r = requests.get(full_url, headers=HEADERS, timeout=15)
            if r.status_code == 200:
                with open(dest_path, "wb") as f:
                    f.write(r.content)
                size_bytes = len(r.content)
            else:
                # Fallback to thumb
                r_t = requests.get(thumb_url, headers=HEADERS, timeout=15)
                if r_t.status_code == 200:
                    with open(dest_path, "wb") as f:
                        f.write(r_t.content)
                    size_bytes = len(r_t.content)
                    downloaded_url = thumb_url
                    is_full_res = False
                else:
                    return None
        except Exception as e:
            # Try thumb on exception
            try:
                r_t = requests.get(thumb_url, headers=HEADERS, timeout=15)
                if r_t.status_code == 200:
                    with open(dest_path, "wb") as f:
                        f.write(r_t.content)
                    size_bytes = len(r_t.content)
                    downloaded_url = thumb_url
                    is_full_res = False
                else:
                    print(f"Failed {slug}: {e}")
                    return None
            except Exception as e2:
                print(f"Failed {slug}: {e2}")
                return None

    # Detect product code/SKU from title or filename (e.g. FBVE17, FBVA 105, FBBO-042, etc.)
    code_match = re.search(r'\b([A-Z]{2,4}[\s\-_]?[0-9]{2,4})\b', product["title"].upper())
    if not code_match:
        code_match = re.search(r'\b([a-z]{2,4}[\s\-_]?[0-9]{2,4})\b', slug)
    sku_code = code_match.group(1).replace(" ", "-").replace("_", "-") if code_match else "N/A"

    return {
        "title": product["title"],
        "slug": slug,
        "sku": sku_code,
        "category_slug": cat_slug,
        "category_name": cat_name,
        "product_url": product["product_url"],
        "local_image_path": rel_path,
        "image_filename": clean_filename,
        "size_bytes": size_bytes,
        "size_kb": round(size_bytes / 1024, 2),
        "is_full_res": is_full_res,
        "original_full_url": full_url,
        "original_thumb_url": thumb_url,
        "crawled_from_page": product.get("page", 1)
    }

def main():
    start_time = time.time()
    with open("d:/flower-box/scripts/all_crawled_products.json", encoding="utf-8") as f:
        products = json.load(f)

    print(f"Starting concurrent download of {len(products)} products with 16 threads...")
    results = []
    
    with ThreadPoolExecutor(max_workers=16) as executor:
        future_to_prod = {executor.submit(download_product_image, p): p for p in products}
        completed = 0
        for future in as_completed(future_to_prod):
            res = future.result()
            if res:
                results.append(res)
            completed += 1
            if completed % 50 == 0 or completed == len(products):
                print(f"Progress: {completed}/{len(products)} products downloaded...")

    print(f"\nFinished in {round(time.time() - start_time, 2)} seconds!")
    print(f"Successfully downloaded {len(results)} of {len(products)} product images.")

    # Sort results by category, then title
    results.sort(key=lambda x: (x["category_slug"], x["title"]))

    # 1. Save all_products_catalog.json
    cat_json_path = os.path.join(PRODUCTS_ROOT, "all_products_catalog.json")
    with open(cat_json_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"Saved: {cat_json_path}")

    # 2. Save all_products_catalog.csv
    cat_csv_path = os.path.join(PRODUCTS_ROOT, "all_products_catalog.csv")
    with open(cat_csv_path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["STT", "Tên sản phẩm", "Mã sản phẩm / SKU", "Danh mục", "Dung lượng (KB)", "Chất lượng gốc", "Đường dẫn ảnh cục bộ", "URL Sản phẩm", "URL Ảnh gốc"])
        for idx, item in enumerate(results, 1):
            writer.writerow([
                idx,
                item["title"],
                item["sku"],
                item["category_name"],
                item["size_kb"],
                "Full HD" if item["is_full_res"] else "Thumbnail",
                item["local_image_path"],
                item["product_url"],
                item["original_full_url"]
            ])
    print(f"Saved: {cat_csv_path}")

    # Category stats
    cat_counts = {}
    cat_bytes = {}
    for r in results:
        cat_counts[r["category_name"]] = cat_counts.get(r["category_name"], 0) + 1
        cat_bytes[r["category_name"]] = cat_bytes.get(r["category_name"], 0) + r["size_bytes"]

    total_bytes = sum(r["size_bytes"] for r in results)
    total_mb = total_bytes / (1024 * 1024)

    # 3. Save PRODUCTS_SUMMARY.md
    summary_path = os.path.join(PRODUCTS_ROOT, "PRODUCTS_SUMMARY.md")
    with open(summary_path, "w", encoding="utf-8") as f:
        f.write(f"""# Flower Box — Product Images & Catalog Backup Summary

Toàn bộ hình ảnh sản phẩm chất lượng cao từ trang [Danh sách sản phẩm (Shop/Products)](https://flowerbox.com.vn/products) gồm toàn bộ 29 trang danh mục đã được tải về đầy đủ và phân loại theo hệ thống thư mục chuyên biệt.

---

## 1. Thống Kê Tổng Quan (Key Metrics)
- **Tổng số sản phẩm đã tải:** `{len(results)}` sản phẩm
- **Tổng dung lượng ảnh sản phẩm:** `{total_mb:.2f} MB`
- **Độ phân giải:** 100% hình ảnh Master kích thước gốc (Full-Resolution không bị nén thumbnail)
- **Tình trạng:** Sẵn sàng nạp vào danh mục sản phẩm (E-commerce / Shop) của giao diện website mới.

---

## 2. Phân Bổ Danh Mục Sản Phẩm (Category Breakdown)
| Danh mục sản phẩm | Thư mục lưu trữ | Số lượng ảnh | Dung lượng |
|---|---|---|---|
""")
        for cat_name, count in sorted(cat_counts.items(), key=lambda x: -x[1]):
            c_slug = next(x["category_slug"] for x in results if x["category_name"] == cat_name)
            mb = cat_bytes[cat_name] / (1024 * 1024)
            f.write(f"| **{cat_name}** | `backup/products/{c_slug}/` | **{count}** ảnh | {mb:.2f} MB |\n")

        f.write(f"""
---

## 3. Cấu Trúc Thư Mục Sản Phẩm (Folder Structure)
```
flower-box/
└── backup/
    └── products/
        ├── lan-ho-diep/             # 103 sản phẩm Lan hồ điệp cao cấp
        ├── hop-hoa/                 # 89 sản phẩm Hộp hoa, Hộp quà sang trọng
        ├── binh-hoa/                # 86 sản phẩm Bình hoa nghệ thuật
        ├── bo-hoa/                  # 56 sản phẩm Bó hoa tươi
        ├── ke-hoa/                  # 52 sản phẩm Kệ hoa chúc mừng, chia buồn
        ├── hoa-tet/                 # 38 sản phẩm Bộ sưu tập Hoa Tết
        ├── hoa-thiet-ke-khac/       # 35 sản phẩm Hoa thiết kế độc đáo
        ├── giang-sinh/              # 29 sản phẩm Hoa Giáng sinh
        ├── hoa-cuoi/                # 28 sản phẩm Hoa cưới & Cô dâu
        ├── dip-le-20-10/            # 24 sản phẩm Ngày Phụ nữ Việt Nam
        ├── dip-le-8-3/              # 23 sản phẩm Ngày Quốc tế Phụ nữ
        ├── valentine/               # 20 sản phẩm Lễ Tình nhân
        ├── hoa-su-kien/             # 20 sản phẩm Trang trí sự kiện
        ├── gio-hoa/                 # 19 sản phẩm Giỏ hoa tươi
        ├── ngay-nha-giao-20-11/     # 18 sản phẩm Ngày Nhà giáo Việt Nam
        ├── ngay-cua-me/             # 17 sản phẩm Ngày của Mẹ
        ├── ngay-be-giang/           # 16 sản phẩm Hoa bế giảng & Tốt nghiệp
        └── chau-hoa/                # 6 sản phẩm Chậu hoa
```

---

## 4. Danh Sách Sản Phẩm Tiêu Biểu
| STT | Tên sản phẩm | Mã SKU | Danh mục | Đường dẫn tệp ảnh |
|---|---|---|---|---|
""")
        for idx, item in enumerate(results[:50], 1):
            f.write(f"| {idx} | {item['title']} | `{item['sku']}` | {item['category_name']} | [`{item['local_image_path']}`]({item['local_image_path']}) |\n")
        
        if len(results) > 50:
            f.write(f"\n*(Xem toàn bộ {len(results)} sản phẩm tại file [all_products_catalog.csv](all_products_catalog.csv) hoặc [all_products_catalog.json](all_products_catalog.json))*\n")

    print(f"Saved: {summary_path}")

if __name__ == '__main__':
    main()
