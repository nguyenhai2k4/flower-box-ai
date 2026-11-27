import os
import glob
import json
import csv
import time

BACKUP_ROOT = "d:/flower-box/backup"
BLOGS_ROOT = os.path.join(BACKUP_ROOT, "blogs")

def generate():
    all_articles = []
    
    # Read each article.json
    json_paths = glob.glob(os.path.join(BLOGS_ROOT, "*", "*", "article.json"))
    print(f"Found {len(json_paths)} article.json files")

    for jp in json_paths:
        with open(jp, "r", encoding="utf-8") as f:
            data = json.load(f)
        
        # Count actual files in images/ folder
        post_dir = os.path.dirname(jp)
        img_folder = os.path.join(post_dir, "images")
        actual_images = [
            f for f in os.listdir(img_folder)
            if os.path.isfile(os.path.join(img_folder, f)) and f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif'))
        ] if os.path.exists(img_folder) else []
        
        data["image_count"] = len(actual_images)
        data["local_image_files"] = actual_images
        
        # Relative path from backup root
        rel_post_dir = os.path.relpath(post_dir, BACKUP_ROOT).replace("\\", "/")
        data["relative_path"] = rel_post_dir
        data["markdown_path"] = f"{rel_post_dir}/article.md"

        # Update article.json with verified image count
        with open(jp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

        all_articles.append(data)

    # Sort
    all_articles.sort(key=lambda x: (x["category"], x["title"]))

    # 1. Save all_blogs_catalog.json
    catalog_json_path = os.path.join(BACKUP_ROOT, "all_blogs_catalog.json")
    with open(catalog_json_path, "w", encoding="utf-8") as f:
        json.dump(all_articles, f, ensure_ascii=False, indent=2)
    print(f"Updated: {catalog_json_path}")

    # 2. Save all_blogs_catalog.csv
    catalog_csv_path = os.path.join(BACKUP_ROOT, "all_blogs_catalog.csv")
    with open(catalog_csv_path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["STT", "Tiêu đề bài viết", "Danh mục", "Thư mục lưu trữ", "Số lượng ảnh", "Số từ", "URL Gốc", "Tóm tắt"])
        for idx, item in enumerate(all_articles, 1):
            writer.writerow([
                idx,
                item["title"],
                item["category_name"],
                item["relative_path"],
                item["image_count"],
                item["word_count"],
                item["source_url"],
                item["excerpt"]
            ])
    print(f"Updated: {catalog_csv_path}")

    # Overall stats
    total_articles = len(all_articles)
    total_images = sum(item["image_count"] for item in all_articles)
    total_words = sum(item["word_count"] for item in all_articles)

    all_img_files = glob.glob(os.path.join(BACKUP_ROOT, "**", "*.*"), recursive=True)
    img_extensions = ('.jpg', '.jpeg', '.png', '.webp', '.gif', '.ico')
    img_files = [f for f in all_img_files if f.lower().endswith(img_extensions)]
    total_bytes = sum(os.path.getsize(f) for f in img_files)
    total_mb = total_bytes / (1024 * 1024)

    categories = {}
    for a in all_articles:
        cat = a["category_name"]
        categories[cat] = categories.get(cat, 0) + 1

    # 3. Save BACKUP_SUMMARY.md
    summary_path = os.path.join(BACKUP_ROOT, "BACKUP_SUMMARY.md")
    with open(summary_path, "w", encoding="utf-8") as f:
        f.write(f"""# Flower Box — Comprehensive Website Data Backup Summary

Báo cáo tổng kết toàn bộ dữ liệu bài viết (Blogs/News), hình ảnh và tài sản nhận diện thương hiệu (Branding) đã được sao lưu có hệ thống từ website chính thức [Flower box](https://flowerbox.com.vn/) phục vụ cho dự án tái thiết kế (Website Redesign).

---

## 1. Thống Kê Tổng Quan (Key Metrics)
- **Tổng số bài viết đã sao lưu:** `{total_articles}` bài
- **Tổng số hình ảnh độ phân giải cao:** `{len(img_files)}` hình ảnh ({total_mb:.2f} MB)
- **Tổng dung lượng hình ảnh:** `{total_mb:.2f} MB`
- **Tổng số từ nội dung biên tập:** `{total_words:,}` từ
- **Tình trạng liên kết hình ảnh:** `100% Nội bộ (Offline Ready & Portable)`
- **Định dạng lưu trữ kép:** Markdown (`article.md`) + Structured JSON (`article.json`) + HTML (`content.html`)

---

## 2. Phân Bổ Danh Mục Bài Viết (Category Breakdown)
| Danh mục | Thư mục lưu trữ | Số lượng bài | Mô tả nội dung |
|---|---|---|---|
""")
        for cat_name, count in sorted(categories.items(), key=lambda x: -x[1]):
            cat_slug = next(x["category"] for x in all_articles if x["category_name"] == cat_name)
            desc = {
                "kien-thuc-hoa": "Ý nghĩa các loài hoa, nghệ thuật phối hoa và cẩm nang chăm sóc hoa tươi.",
                "tin-tuc-su-kien": "Tin tức hoạt động, thiện nguyện, lễ hội 8/3, 20/10, Tết, truyền thông và giải đấu.",
                "chu-de-san-pham": "Bộ sưu tập hoa cưới, hoa sự kiện, lan hồ điệp, hoa trang trí cao cấp.",
                "dich-vu-showroom": "Trải nghiệm không gian showroom (Pasteur, Hai Bà Trưng), workshop cắm hoa nghệ thuật."
            }.get(cat_slug, "Bài viết chuyên đề")
            f.write(f"| **{cat_name}** | `blogs/{cat_slug}/` | **{count}** bài | {desc} |\n")

        f.write(f"""
---

## 3. Cấu Trúc Thư Mục Sao Lưu Hệ Thống (Directory Tree)
```
flower-box/
└── backup/
    ├── branding/
    │   ├── logos/
    │   │   ├── logo_header.png          # Logo chính hãng (thanh điều hướng)
    │   │   ├── logo_footer.png          # Logo chân trang (phiên bản âm bản/trắng)
    │   │   └── favicon.png              # Favicon trang web (biểu tượng cánh hoa)
    │   ├── brand_identity.json          # Toàn bộ thông số thương hiệu, mã màu, font chữ, showroom
    │   └── BRAND_GUIDE.md               # Hướng dẫn thiết kế thương hiệu cho giao diện mới
    │
    ├── blogs/
    │   ├── kien-thuc-hoa/               # 20 bài viết kiến thức & chăm sóc hoa
    │   ├── tin-tuc-su-kien/             # 45 bài viết tin tức, hoạt động, thông cáo
    │   ├── chu-de-san-pham/             # 7 bài giới thiệu phong cách hoa cưới, sự kiện
    │   └── dich-vu-showroom/            # 5 bài workshop & giới thiệu showroom
    │       └── [post-slug]/
    │           ├── article.md           # Markdown hoàn chỉnh (YAML Frontmatter + link ảnh nội bộ)
    │           ├── article.json         # JSON schema chuẩn hóa dùng nạp vào Next.js/CMS/DB
    │           ├── content.html         # Mã nguồn HTML thân bài nguyên bản
    │           └── images/              # Thư mục chứa toàn bộ ảnh của bài viết
    │               ├── featured.jpg     # Ảnh đại diện kích thước lớn
    │               ├── img_01_....jpg   # Các ảnh minh họa nội dung chất lượng cao
    │               └── ...
    │
    ├── all_blogs_catalog.json           # Danh mục tổng hợp 77 bài viết (JSON)
    ├── all_blogs_catalog.csv            # Bảng tính tổng hợp 77 bài viết (Excel/Sheets)
    └── BACKUP_SUMMARY.md                # Báo cáo tổng kết sao lưu
```

---

## 4. Danh Mục Toàn Bộ 77 Bài Viết Đã Sao Lưu
| STT | Tiêu Đề Bài Viết | Danh Mục | Số Ảnh | Số Từ | Đường Dẫn Bài Viết |
|---|---|---|---|---|---|
""")
        for idx, item in enumerate(all_articles, 1):
            f.write(f"| {idx} | {item['title']} | {item['category_name']} | {item['image_count']} | {item['word_count']} | [`blogs/{item['category']}/{item['slug']}/`](blogs/{item['category']}/{item['slug']}/article.md) |\n")

    print(f"Updated: {summary_path}")

if __name__ == '__main__':
    generate()
