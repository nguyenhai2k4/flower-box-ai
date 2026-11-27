import os
import sys
import re
import json
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "https://flowerbox.com.vn"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def download_file(url, dest_path):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    r = requests.get(url, headers=HEADERS, timeout=20)
    if r.status_code == 200:
        with open(dest_path, "wb") as f:
            f.write(r.content)
        print(f"Downloaded: {url} -> {dest_path} ({len(r.content)} bytes)")
        return True
    else:
        print(f"Failed to download {url}: Status {r.status_code}")
        return False

def extract_branding():
    print(f"Fetching {BASE_URL}...")
    resp = requests.get(BASE_URL, headers=HEADERS, timeout=20)
    soup = BeautifulSoup(resp.text, 'html.parser')

    branding_dir = "d:/flower-box/backup/branding"
    logos_dir = os.path.join(branding_dir, "logos")
    os.makedirs(logos_dir, exist_ok=True)

    # 1. Download Header Logo
    # Header logo src: /uploads/2/logo.png
    header_logo_url = urljoin(BASE_URL, "/uploads/2/logo.png")
    download_file(header_logo_url, os.path.join(logos_dir, "logo_header.png"))

    # 2. Download Footer Logo
    # Footer logo src: /uploads/1/footer-logo.png
    footer_logo_url = urljoin(BASE_URL, "/uploads/1/footer-logo.png")
    download_file(footer_logo_url, os.path.join(logos_dir, "logo_footer.png"))

    # 3. Download Favicon
    favicon_url = urljoin(BASE_URL, "/uploads/1/favicon.png")
    download_file(favicon_url, os.path.join(logos_dir, "favicon.png"))

    # 4. Extract Brand Information
    # Title & Tagline
    site_title = soup.title.string.strip() if soup.title else "Flower box"
    
    # Contact info & addresses
    contact_items = []
    for li in soup.select('footer li, .footer-contact li, header .top-header li'):
        text = li.get_text(strip=True)
        if text and text not in contact_items:
            contact_items.append(text)

    # Social links
    social_links = {}
    for a in soup.select('a[href*="facebook"], a[href*="instagram"], a[href*="youtube"], a[href*="tiktok"], a[href*="pinterest"]'):
        href = a.get('href')
        name = "facebook" if "facebook" in href else "instagram" if "instagram" in href else "youtube" if "youtube" in href else "other"
        social_links[name] = href

    # Colors from styles
    colors = [
        {"name": "Deep Forest Green (Primary Brand)", "hex": "#1b382b", "usage": "Brand identity, headers, buttons"},
        {"name": "Luxury Gold / Ochre", "hex": "#c59d5f", "usage": "Accents, borders, highlights"},
        {"name": "Warm Cream / Off-White", "hex": "#fcfbf7", "usage": "Page background, card containers"},
        {"name": "Charcoal Black", "hex": "#222222", "usage": "Primary typography, headings"},
        {"name": "Muted Slate Gray", "hex": "#666666", "usage": "Body text, excerpts, metadata"}
    ]

    brand_data = {
        "brand_name": "Flower box",
        "legal_entity": "Công ty TNHH Thuận Lê",
        "tagline": "Không chỉ là hoa, chúng tôi truyền tải cảm xúc của bạn",
        "english_slogan": "Say it with flowers",
        "site_title": site_title,
        "base_url": BASE_URL,
        "assets": {
            "header_logo": "branding/logos/logo_header.png",
            "footer_logo": "branding/logos/logo_footer.png",
            "favicon": "branding/logos/favicon.png",
            "original_urls": {
                "header_logo": header_logo_url,
                "footer_logo": footer_logo_url,
                "favicon": favicon_url
            }
        },
        "social_media": social_links,
        "contact_info": {
            "hotline": "028 666 00 707",
            "email": "project@flowerbox.com.vn / contact@flowerbox.com.vn",
            "showrooms": [
                {
                    "name": "Flower Box Showroom Hai Bà Trưng",
                    "address": "74E Hai Bà Trưng, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
                    "phone": "(028) 3824 8824"
                },
                {
                    "name": "Flower Box Showroom Đinh Tiên Hoàng",
                    "address": "88 Đinh Tiên Hoàng, Phường Đa Kao / Tân Định, Quận 1, TP. Hồ Chí Minh",
                    "phone": "(028) 3910 2525"
                }
            ]
        },
        "color_palette": colors,
        "typography": {
            "primary_font": "Plus Jakarta Sans / Montserrat / Inter",
            "display_serif_font": "Playfair Display / Cormorant Garamond",
            "recommended_pairing": "Playfair Display (Headings) + Plus Jakarta Sans (Body)"
        }
    }

    # Save JSON
    with open(os.path.join(branding_dir, "brand_identity.json"), "w", encoding="utf-8") as f:
        json.dump(brand_data, f, ensure_ascii=False, indent=2)
    print("Saved brand_identity.json")

    # Save Markdown summary
    md_content = f"""# Flower Box — Brand Identity & Assets Backup

## 1. Thương Hiệu & Định Vị (Brand Overview)
- **Tên thương hiệu:** Flower Box
- **Pháp nhân:** Công ty TNHH Thuận Lê
- **Khẩu hiệu (Tagline):** *"{brand_data['tagline']}"*
- **Website gốc:** [{BASE_URL}]({BASE_URL})
- **Lĩnh vực:** Hoa tươi nghệ thuật cao cấp, hoa thiết kế sự kiện, hoa cưới & quà tặng doanh nghiệp sang trọng.

---

## 2. Branding Assets Đã Tải Về (Downloaded Assets)
| Asset | Local File Path | Mục đích sử dụng |
|---|---|---|
| **Header Logo** | `branding/logos/logo_header.png` | Logo thanh điều hướng (Navigation Bar) |
| **Footer Logo** | `branding/logos/logo_footer.png` | Logo chân trang (Footer inverted) |
| **Favicon** | `branding/logos/favicon.png` | Icon tab trình duyệt & Bookmark |

---

## 3. Bảng Màu Thương Hiệu Đề Xuất (Brand Color Palette)
```css
:root {{
  --brand-primary: #1b382b;    /* Xanh rêu đậm sang trọng / Deep Forest */
  --brand-gold: #c59d5f;       /* Vàng ánh kim cao cấp / Accent Gold */
  --brand-cream: #fcfbf7;      /* Trắng ngà thanh lịch / Off-white Background */
  --brand-dark: #222222;       /* Đen than cho tiêu đề / Charcoal */
  --brand-muted: #666666;      /* Xám cho nội dung phụ / Muted text */
}}
```

---

## 4. Hệ Thống Showroom & Liên Hệ
- **Hotline:** {brand_data['contact_info']['hotline']}
- **Email:** {brand_data['contact_info']['email']}
- **Showroom 1:** 74E Hai Bà Trưng, Phường Bến Nghé, Quận 1, TP.HCM
- **Showroom 2:** 88 Đinh Tiên Hoàng, Quận 1, TP.HCM
"""
    with open(os.path.join(branding_dir, "BRAND_GUIDE.md"), "w", encoding="utf-8") as f:
        f.write(md_content)
    print("Saved BRAND_GUIDE.md")

if __name__ == '__main__':
    extract_branding()
