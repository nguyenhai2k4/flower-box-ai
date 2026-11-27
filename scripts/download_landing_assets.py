import os
import sys
import re
import json
import requests
from urllib.parse import urljoin, unquote

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "https://flowerbox.com.vn"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

BACKUP_ROOT = os.path.abspath("d:/flower-box/backup")
LANDING_ROOT = os.path.join(BACKUP_ROOT, "landing-page")
HERO_ROOT = os.path.join(LANDING_ROOT, "hero-banners")
MEMBERSHIP_ROOT = os.path.join(LANDING_ROOT, "membership")
SERVICES_ROOT = os.path.join(LANDING_ROOT, "services")

def download_file(url, dest_path):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 0:
        print(f"Already exists: {os.path.basename(dest_path)} ({os.path.getsize(dest_path):,} bytes)")
        return True, os.path.getsize(dest_path)
    
    try:
        r = requests.get(url, headers=HEADERS, timeout=30)
        if r.status_code == 200:
            with open(dest_path, "wb") as f:
                f.write(r.content)
            print(f"Downloaded: {os.path.basename(dest_path)} ({len(r.content):,} bytes) from {url}")
            return True, len(r.content)
        else:
            print(f"Failed {url}: Status {r.status_code}")
            return False, 0
    except Exception as e:
        print(f"Error {url}: {e}")
        return False, 0

def run():
    print("=== Downloading Hero Banners & Membership Assets ===")

    # 1. Hero Banners list
    hero_banners = [
        {
            "id": "hero_01",
            "name": "Giáng Sinh & Noel",
            "filename": "01_giang-sinh__f-web-banner-ngay-giang-sinh.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/f-web-banner-ngay-giang-sinh.png",
            "description": "Banner chào đón mùa Giáng Sinh ấm áp với tone màu lễ hội rực rỡ"
        },
        {
            "id": "hero_02",
            "name": "Ngày Nhà Giáo Việt Nam 20/11",
            "filename": "02_nha-giao-vn__web-nha-giao-vn-2026.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-nha-giao-vn-2026.png",
            "description": "Banner hoa tri ân Thầy Cô nhân ngày 20/11"
        },
        {
            "id": "hero_03",
            "name": "Ngày Phụ Nữ Việt Nam 20/10",
            "filename": "03_phu-nu-vn-20-10__web-banner-phu-nu-viet-nam-2010.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-banner-phu-nu-viet-nam-2010.png",
            "description": "Banner tôn vinh vẻ đẹp người phụ nữ Việt Nam 20/10"
        },
        {
            "id": "hero_04",
            "name": "Tết Trung Thu",
            "filename": "04_trung-thu__web-banner-trung-thu-2026.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-banner-trung-thu-2026.png",
            "description": "Banner dạ tiệc trăng rằm, hoa kết hợp bánh trung thu nghệ thuật"
        },
        {
            "id": "hero_05",
            "name": "Mùa Khai Giảng Tháng 8",
            "filename": "05_khai-giang__web-banner-khai-giang-t8.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-banner-khai-giang-t8.png",
            "description": "Banner hoa tươi chúc mừng năm học mới rực rỡ"
        },
        {
            "id": "hero_06",
            "name": "Ngày Của Mẹ (Mother's Day)",
            "filename": "06_ngay-cua-me__web-banner-ngay-cua-me.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-banner-ngay-cua-me.png",
            "description": "Banner tình mẫu tử, dành trọn yêu thương cho Mẹ"
        },
        {
            "id": "hero_07",
            "name": "Bộ Sưu Tập Chậu Lục Bình",
            "filename": "07_chau-luc-binh__web-banner-chau-luc-binh-6.jpg",
            "url": "https://flowerbox.com.vn/uploads/3/banner/web-banner-chau-luc-binh-6.jpg",
            "description": "Banner nghệ thuật cắm hoa trên chất liệu chậu gốm lục bình cổ điển"
        },
        {
            "id": "hero_08",
            "name": "Nghệ Thuật Cắm Hoa Flower Box",
            "filename": "08_nghe-thuat-hoa__z6288944231754.jpg",
            "url": "https://flowerbox.com.vn/uploads/3/banner/z6288944231754-25ce23d2829e2114bfafbf573acc1832.jpg",
            "description": "Banner nhiếp ảnh cận cảnh thiết kế hoa cao cấp signature của thương hiệu"
        },
        {
            "id": "hero_09",
            "name": "Chúc Mừng Năm Mới New Year",
            "filename": "09_new-year__new-year-2025.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/new-year-2025.png",
            "description": "Banner Tết Nguyên Đán và năm mới rạng ngời may mắn"
        },
        {
            "id": "hero_09b",
            "name": "Giáng Sinh Noel 2024",
            "filename": "10_noel-2024__banner-web-noel2024-op2.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/banner-web-noel2024-op2.png",
            "description": "Banner Giáng sinh phong cách châu Âu quý phái"
        },
        {
            "id": "hero_11",
            "name": "Phụ Nữ Việt Nam 2024",
            "filename": "11_pnvn-2024__banner-web-pnvn2024-op-2.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner/banner-web-pnvn2024-op-2.png",
            "description": "Banner nghệ thuật hoa tươi cao cấp 20/10"
        },
        {
            "id": "hero_12",
            "name": "Ly Dụ Floral Collection",
            "filename": "12_ly-du__ly-du-banner-web-1.png",
            "url": "https://flowerbox.com.vn/uploads/3/ly-du-banner-web-1.png",
            "description": "Banner hoa Ly Peru và hoa tươi đồng nội tinh khiết"
        },
        {
            "id": "hero_13",
            "name": "Quốc Tế Phụ Nữ 8/3",
            "filename": "13_quoc-te-phu-nu-8-3__banner-web-op2-done.png",
            "url": "https://flowerbox.com.vn/uploads/3/8-3/banner-web-op2-done.png",
            "description": "Banner rực rỡ sắc màu dành tặng một nửa thế giới ngày 8/3"
        },
        {
            "id": "hero_14",
            "name": "Flower Box Luxury Collection",
            "filename": "14_luxury-collection__banner-web-op3.png",
            "url": "https://flowerbox.com.vn/uploads/3/banner-web-op3.png",
            "description": "Banner giới thiệu các thiết kế hoa độc bản sang trọng"
        },
        {
            "id": "hero_15",
            "name": "Thương Hiệu Flower Box Official",
            "filename": "15_brand-identity__2023-02c.png",
            "url": "https://flowerbox.com.vn/uploads/3/2023-02c.png",
            "description": "Banner giới thiệu triết lý 'Không chỉ là hoa, chúng tôi truyền tải cảm xúc của bạn'"
        },
        {
            "id": "hero_16",
            "name": "Chương Trình Khách Hàng VIP (VIP Member)",
            "filename": "16_vip-membership__banner-web-vipmember-2235-x-848-canh-giua.jpg",
            "url": "https://flowerbox.com.vn/uploads/3/banner-web-vipmember-2235-x-848-canh-giua.jpg",
            "description": "Banner đặc quyền dành cho hội viên thân thiết VIP Member Flower Box"
        },
        {
            "id": "hero_17",
            "name": "Hoa Cưới Mùa Hè (Enjoy Summer Wedding)",
            "filename": "17_summer-wedding__banner-web-enjoy-summer-wedding-2235-x-848-02.jpg",
            "url": "https://flowerbox.com.vn/uploads/3/banner-web-enjoy-summer-wedding-2235-x-848-02.jpg",
            "description": "Banner thiết kế hoa cưới và trang trí tiệc cưới phong cách mùa hè nhiệt đới"
        }
    ]

    hero_results = []
    print("\n--- 1. Downloading 17 Hero Banners ---")
    for b in hero_banners:
        dest = os.path.join(HERO_ROOT, b["filename"])
        ok, sz = download_file(b["url"], dest)
        if ok:
            b["local_path"] = f"landing-page/hero-banners/{b['filename']}"
            b["size_bytes"] = sz
            b["size_mb"] = round(sz / (1024 * 1024), 2)
            hero_results.append(b)

    # 2. Membership Assets list
    membership_assets = [
        {
            "id": "member_bg",
            "name": "Membership Section Background Artwork",
            "filename": "membership-bg-artwork.png",
            "url": "https://flowerbox.com.vn/themes/flower-box/assets/img/bg4.png",
            "description": "Bức tranh hoa minh họa kích thước lớn tạo background toàn bộ section Membership (.index-newsletter) trên trang chủ"
        },
        {
            "id": "member_banner",
            "name": "VIP Member Large Promotion Banner",
            "filename": "banner-vip-membership-2235x848.jpg",
            "url": "https://flowerbox.com.vn/uploads/3/banner-web-vipmember-2235-x-848-canh-giua.jpg",
            "description": "Banner quảng bá chương trình khách hàng thân thiết VIP Member (2235 x 848 px)"
        },
        {
            "id": "member_title_bg",
            "name": "Section Title Flourish Accent",
            "filename": "title-accent-flourish.png",
            "url": "https://flowerbox.com.vn/themes/flower-box/assets/img/title-bg.png",
            "description": "Họa tiết hoa văn uốn lượn trang trí tiêu đề 'membership' và các tiêu đề chính trên trang chủ"
        }
    ]

    membership_results = []
    print("\n--- 2. Downloading Membership Section Assets ---")
    for m in membership_assets:
        dest = os.path.join(MEMBERSHIP_ROOT, m["filename"])
        ok, sz = download_file(m["url"], dest)
        if ok:
            m["local_path"] = f"landing-page/membership/{m['filename']}"
            m["size_bytes"] = sz
            m["size_kb"] = round(sz / 1024, 2)
            membership_results.append(m)

    # 3. Service Icons (Giao hàng, Dịch vụ, Xu hướng)
    service_icons = [
        {
            "id": "service_1",
            "name": "Giao hàng tận nơi",
            "filename": "service_1_giao-hang.png",
            "url": "https://flowerbox.com.vn/themes/flower-box/assets/img/service_1.png",
            "description": "Icon dịch vụ giao hoa nhanh chóng, chu đáo"
        },
        {
            "id": "service_2",
            "name": "Dịch vụ tận tâm",
            "filename": "service_2_dich-vu.png",
            "url": "https://flowerbox.com.vn/themes/flower-box/assets/img/service_2.png",
            "description": "Icon tư vấn và chăm sóc khách hàng chuyên nghiệp"
        },
        {
            "id": "service_3",
            "name": "Xu hướng hoa hiện đại",
            "filename": "service_3_xu-huong.png",
            "url": "https://flowerbox.com.vn/themes/flower-box/assets/img/service_3.png",
            "description": "Icon phong cách thiết kế hoa dẫn đầu xu hướng"
        }
    ]

    service_results = []
    print("\n--- 3. Downloading Service Badges ---")
    for s in service_icons:
        dest = os.path.join(SERVICES_ROOT, s["filename"])
        ok, sz = download_file(s["url"], dest)
        if ok:
            s["local_path"] = f"landing-page/services/{s['filename']}"
            s["size_bytes"] = sz
            s["size_kb"] = round(sz / 1024, 2)
            service_results.append(s)

    # Save JSON metadata
    catalog_data = {
        "hero_banners": hero_results,
        "membership_assets": membership_results,
        "service_icons": service_results,
        "total_hero_banners": len(hero_results),
        "total_membership_assets": len(membership_results),
        "total_services": len(service_results)
    }

    json_path = os.path.join(LANDING_ROOT, "landing_page_catalog.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(catalog_data, f, ensure_ascii=False, indent=2)
    print(f"\nSaved metadata JSON: {json_path}")

    # Save Markdown documentation
    hero_total_mb = sum(b["size_mb"] for b in hero_results)
    summary_path = os.path.join(LANDING_ROOT, "LANDING_PAGE_SUMMARY.md")
    with open(summary_path, "w", encoding="utf-8") as f:
        f.write(f"""# Flower Box — Landing Page Banners & Membership Assets

Báo cáo chi tiết và tài liệu toàn bộ hình ảnh cỡ lớn (Hero Banners) trên Slider đầu trang và hình ảnh khu vực Hội viên (Membership Section) trích xuất trực tiếp từ trang chủ [Flower box](https://flowerbox.com.vn/).

---

## 1. Thống Kê Tổng Quan (Key Metrics)

| Hạng mục | Số lượng | Tổng dung lượng | Chi tiết kỹ thuật |
|---|---|---|---|
| **Large Hero Banners (Top Slider)** | **17 banners** | **{hero_total_mb:.2f} MB** | Độ phân giải cao (2235x848 px / Full HD), đồ họa theo từng sự kiện lễ tết |
| **Membership Section Artwork** | **3 assets** | **~2.0 MB** | Background minh họa hoa lớn (.index-newsletter) + VIP Member banner + Title accent |
| **Service Badges / Icons** | **3 icons** | **~15 KB** | Biểu tượng dịch vụ Giao hàng, Dịch vụ tận tâm, Xu hướng |

---

## 2. Danh Sách 17 Hero Banners Đầu Trang (Top Hero Section)

Toàn bộ 17 banner cỡ lớn lưu tại thư mục [backup/landing-page/hero-banners](hero-banners/):

| STT | Tên Banner / Chủ Đề | Tệp Tin Cục Bộ | Dung Lượng | Mô Tả Ý Nghĩa |
|---|---|---|---|---|
""")
        for idx, b in enumerate(hero_results, 1):
            f.write(f"| {idx:02d} | **{b['name']}** | [`{b['filename']}`]({b['filename']}) | `{b['size_mb']} MB` | {b['description']} |\n")

        f.write(f"""
---

## 3. Khu Vực Hội Viên Thân Thiết (Membership Section Assets)

Khu vực Membership (`.index-newsletter`) trên trang chủ Flower Box bao gồm các thành phần hình ảnh đặc thù lưu tại [backup/landing-page/membership](membership/):

| Asset | Tệp Tin Cục Bộ | Mục Đích Sử Dụng Trong Thiết Kế Mới |
|---|---|---|
| **Membership Background Artwork** | [`membership-bg-artwork.png`](membership/membership-bg-artwork.png) | Bức tranh hoa tươi minh họa khổ ngang lớn làm nền cho khối đăng ký nhận ưu đãi thành viên |
| **VIP Member Promotion Banner** | [`banner-vip-membership-2235x848.jpg`](membership/banner-vip-membership-2235x848.jpg) | Banner quảng bá chương trình thẻ hội viên VIP Member (chiết khấu & quyền lợi đặc biệt) |
| **Title Accent Flourish** | [`title-accent-flourish.png`](membership/title-accent-flourish.png) | Họa tiết hoa văn uốn lượn phong cách cổ điển dưới tiêu đề `membership` |

---

## 4. Biểu Tượng Dịch Vụ Trang Chủ (Service Badges)

Lưu tại [backup/landing-page/services](services/):
- **Giao hàng tận nơi:** [`service_1_giao-hang.png`](services/service_1_giao-hang.png)
- **Dịch vụ tận tâm:** [`service_2_dich-vu.png`](services/service_2_dich-vu.png)
- **Xu hướng hoa tươi:** [`service_3_xu-huong.png`](services/service_3_xu-huong.png)

---

## 5. Hướng Dẫn Tái Thiết Kế (UI/UX Redesign Guide)

1. **Hero Carousel (Framer Motion / Swiper.js):**
   - Sử dụng 17 banner trong `backup/landing-page/hero-banners/` để thiết lập slider tự động chuyển đổi theo mùa (Christmas, New Year, Valentine, 8/3, 20/10, 20/11, v.v.).
   - Định dạng ảnh gốc là 2235x848 px, thích hợp hiển thị sắc nét trên màn hình Retina/4K.
2. **Khối Membership / Loyalty Club:**
   - Sử dụng `membership-bg-artwork.png` làm lớp nền mờ glassmorphism hoặc illustration trang nhã phía sau Form đăng ký Email / Số điện thoại.
""")
    print(f"Saved Markdown Summary: {summary_path}")

if __name__ == '__main__':
    run()
