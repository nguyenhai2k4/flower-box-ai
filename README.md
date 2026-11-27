# Flower Box — Website Backup & Redesign Repository

Kho lưu trữ và bản sao lưu toàn diện dữ liệu bài viết (Blogs/Tin tức), danh mục sản phẩm (Products/Shop), tài nguyên đồ họa trang chủ (Hero Banners & Membership Section) và tài sản nhận diện thương hiệu (Branding Assets) từ website chính thức [Flower box](https://flowerbox.com.vn/) phục vụ cho công tác tái thiết kế (Redesign).

---

## 📊 1. Thống Kê Tổng Thể Dữ Liệu Đã Sao Lưu (Grand Total Metrics)

| Hạng mục sao lưu | Số lượng | Dung lượng | Ghi chú |
|---|---|---|---|
| **Sản phẩm (Products/Shop)** | **679 sản phẩm** | **409.22 MB** | Đầy đủ toàn bộ 29 trang sản phẩm `/products` |
| **Bài viết Blog & Tin tức** | **77 bài viết** | **269.43 MB** | Đầy đủ 100% từ `/blog`, `/tin-tuc` & sitemap (kèm 350 ảnh trong bài) |
| **Hero Banners Trang Chủ** | **17 banners lớn** | **67.98 MB** | Toàn bộ ảnh khổ lớn (2235x848 px / Full HD) trên slider đầu trang |
| **Khu Vực Hội Viên (Membership)** | **3 assets** | **3.86 MB** | Tranh hoa minh họa background lớn + VIP Member banner + Title accent |
| **Dịch Vụ & Nhận Diện (Services/Logo)**| **6 logos & icons** | **0.04 MB** | Header logo, Footer logo, Favicon, 3 Badge dịch vụ trang chủ |
| **TỔNG HÌNH ẢNH TOÀN DỰ ÁN** | **1.055 hình ảnh** | **750.54 MB** | 100% ảnh Master Full-Resolution không nén |
| **Trạng thái liên kết** | **100% Offline-Ready** | — | Đã ánh xạ toàn bộ đường dẫn về thư mục cục bộ |

---

## 🗂️ 2. Cấu Trúc Thư Mục Hệ Thống (Systematic Folder Structure)

```
flower-box/
├── backup/
│   ├── landing-page/                            # TÀI NGUYÊN ĐỒ HỌA TRANG CHỦ
│   │   ├── hero-banners/                        # 17 BANNER KHỔ LỚN (2235x848 px) ĐẦU TRANG
│   │   ├── membership/                          # HÌNH ẢNH KHU VỰC HỘI VIÊN (Background hoa + VIP banner)
│   │   ├── services/                            # 3 BIỂU TƯỢNG DỊCH VỤ TRANG CHỦ
│   │   ├── landing_page_catalog.json            # Master JSON catalog đồ họa trang chủ
│   │   └── LANDING_PAGE_SUMMARY.md              # Báo cáo chi tiết đồ họa trang chủ
│   │
│   ├── products/                                # TOÀN BỘ 679 SẢN PHẨM (29 trang /products)
│   │   ├── lan-ho-diep/                         # 103 ảnh: Lan hồ điệp cao cấp, tiểu cảnh
│   │   ├── hop-hoa/                             # 89 ảnh: Hộp hoa, hộp quà, hộp gỗ sang trọng
│   │   ├── binh-hoa/                            # 86 ảnh: Bình hoa nghệ thuật
│   │   ├── bo-hoa/                              # 56 ảnh: Bó hoa tươi tặng sinh nhật, kỷ niệm
│   │   ├── ke-hoa/                              # 52 ảnh: Kệ hoa chúc mừng, khai trương, chia buồn
│   │   ├── hoa-tet/                             # 38 ảnh: Bộ sưu tập Hoa Tết & Xuân
│   │   ├── hoa-thiet-ke-khac/                   # 35 ảnh: Hoa thiết kế đặc biệt
│   │   ├── giang-sinh/                          # 29 ảnh: Cây thông, hoa Noel & Giáng sinh
│   │   ├── hoa-cuoi/                            # 28 ảnh: Hoa cưới cầm tay cô dâu
│   │   ├── dip-le-20-10/                        # 24 ảnh: Bộ sưu tập Ngày Phụ nữ VN
│   │   ├── dip-le-8-3/                          # 23 ảnh: Bộ sưu tập Ngày Quốc tế Phụ nữ
│   │   ├── valentine/                           # 20 ảnh: Bộ sưu tập Lễ Tình nhân
│   │   ├── hoa-su-kien/                         # 20 ảnh: Hoa trang trí sự kiện, tiệc
│   │   ├── gio-hoa/                             # 19 ảnh: Giỏ hoa tươi nghệ thuật
│   │   ├── ngay-nha-giao-20-11/                 # 18 ảnh: Bộ sưu tập Tri ân Thầy Cô
│   │   ├── ngay-cua-me/                         # 17 ảnh: Bộ sưu tập Ngày của Mẹ
│   │   ├── ngay-be-giang/                       # 16 ảnh: Hoa bế giảng, tốt nghiệp
│   │   ├── chau-hoa/                            # 6 ảnh: Chậu hoa thiết kế
│   │   ├── all_products_catalog.json            # Master JSON catalog của toàn bộ 679 sản phẩm
│   │   ├── all_products_catalog.csv             # Bảng tính tổng hợp 679 sản phẩm (Excel/Sheets)
│   │   └── PRODUCTS_SUMMARY.md                  # Báo cáo chi tiết danh mục sản phẩm
│   │
│   ├── blogs/                                   # TOÀN BỘ 77 BÀI VIẾT (Blogs & Tin tức)
│   │   ├── kien-thuc-hoa/                       # 20 bài: Ý nghĩa, cẩm nang chăm sóc hoa
│   │   ├── tin-tuc-su-kien/                     # 45 bài: Tin tức, sự kiện, thiện nguyện, lễ hội
│   │   ├── chu-de-san-pham/                     # 7 bài: Phong cách hoa cưới, sự kiện, lan hồ điệp
│   │   └── dich-vu-showroom/                    # 5 bài: Showroom Pasteur, Hai Bà Trưng, workshop
│   │       └── [slug-bai-viet]/                 # Mỗi bài viết trong 1 thư mục riêng
│   │           ├── article.md                   # Markdown hoàn chỉnh (Frontmatter + link ảnh nội bộ)
│   │           ├── article.json                 # JSON schema chuẩn hóa dùng nạp CMS/DB
│   │           ├── content.html                 # HTML thân bài nguyên bản
│   │           └── images/                      # Thư mục ảnh cục bộ chất lượng cao
│   │
│   ├── branding/                                # TÀI SẢN NHẬN DIỆN THƯƠNG HIỆU
│   │   ├── logos/
│   │   │   ├── logo_header.png                  # Logo chính thức trên Navigation Bar
│   │   │   ├── logo_footer.png                  # Logo chân trang (phiên bản âm bản/trắng)
│   │   │   └── favicon.png                      # Biểu tượng tab trình duyệt
│   │   ├── brand_identity.json                  # Cấu hình màu sắc (#1b382b, #c59d5f...), typography, showroom, hotline
│   │   └── BRAND_GUIDE.md                       # Hướng dẫn quy chuẩn thương hiệu cho website mới
│   │
│   ├── all_blogs_catalog.json                   # Danh mục tổng hợp 77 bài viết (JSON)
│   ├── all_blogs_catalog.csv                    # Bảng tính tổng hợp 77 bài viết (CSV)
│   └── BACKUP_SUMMARY.md                        # Báo cáo tổng quan chi tiết bài viết
├── docs/                                        # GIAO DIỆN NỀN TẢNG WEB TÁI THIẾT KẾ (PROTOTYPE)
│   ├── flora_website_prototype.html             # Trang chủ tương tác: 3D Coverflow, AI Studio, Bento Grid
│   ├── products.html                            # Danh mục 679 sản phẩm hoa tươi với 18 bộ lọc và giỏ hàng
│   ├── products_data.js                         # Dữ liệu sản phẩm 679 items nạp động
│   ├── blogs.html                               # Trang Tri Thức Hoa: 77 bài viết, bộ lọc 4 chuyên đề, Modal Reader
│   ├── blogs_data.js                            # Dữ liệu bài viết 77 items nạp động & gợi ý sản phẩm
│   └── index.html                               # Trang điều hướng chính
```

---

## 🌸 3. Các Trang Giao Diện Website Mới (Redesign Pages)

1. **Trang Chủ (`docs/flora_website_prototype.html`)**:
   - Header Glassmorphism sang trọng với nhận diện thương hiệu Flower Box.
   - 3D Perspective Coverflow 13 lát cắt hoa nghệ thuật tự động chuyển động.
   - AI Florist Studio tư vấn phối hoa thông minh theo cảm xúc và ngân sách.
   - Form tư vấn & hợp đồng hoa với video nền slow-motion và viền hoa dệt tinh xảo.

2. **Danh Mục Sản Phẩm (`docs/products.html`)**:
   - Trực quan hóa 679 sản phẩm từ 18 bộ sưu tập (Lan hồ điệp, Bình hoa, Hộp hoa, Hoa cưới, Hoa sự kiện...).
   - Bộ lọc đa tiêu chí: Danh mục, khoảng giá, sắp xếp giá, tìm kiếm từ khóa tức thì.
   - Modal chi tiết sản phẩm, giỏ hàng tương tác (Cart Drawer) và lưu trữ đơn hàng.

3. **Góc Nhìn & Tri Thức Hoa (`docs/blogs.html`)**:
   - Khai thác trọn vẹn dữ liệu từ thư mục `backup/blogs` gồm **77 bài viết chuyên sâu**:
     - **Kiến Thức & Chăm Sóc Hoa (19 bài)**: Bí quyết chăm sóc Lan hồ điệp, ý nghĩa hoa Mẫu đơn, Allium, Lavender, Cẩm tú cầu, Protea...
     - **Chủ Đề & Phong Cách Thiết Kế (7 bài)**: Xu hướng hoa cưới, hoa cắt cành, nghệ thuật chậu hoa...
     - **Tin Tức, Sự Kiện & Lễ Hội (46 bài)**: Dấu ấn triển lãm quốc tế, giải đấu golf, hoa hòa bình, mùa lễ Tết, 8/3, 20/10...
     - **Showroom & Trải Nghiệm (5 bài)**: Không gian boutique Pasteur, Hai Bà Trưng, Floral Art Workshop...
   - **Tính năng nổi bật**:
     - *Spotlight Hero Card*: Bài viết nổi bật của tuần với giao diện tạp chí nghệ thuật.
     - *Bộ lọc thông minh*: Lọc 4 chuyên đề, tìm kiếm thời gian thực, thanh lọc theo thẻ hashtag (#LanHồĐiệp, #HoaCưới, #MẫuĐơn, #ChămSócHoa...).
     - *Chế độ xem linh hoạt*: Chuyển đổi giữa Grid View (3 cột) và Editorial List View (tạp chí).
     - *In-Depth Reader Modal*: Trình đọc bài viết toàn màn hình phân bổ bố cục sang trọng, hiển thị toàn bộ nội dung markdown & hình ảnh nguyên bản, có thanh mục lục, tính toán thời gian đọc và số lượng hình ảnh.
     - *Photo Lightbox*: Bấm vào bất kỳ ảnh nào trong bài viết để xem phóng to với nền tối mờ.
     - *Commercial Bridge*: Gợi ý danh mục hoa tươi cùng phong cách liên kết trực tiếp sang `products.html` biến độc giả thành khách mua hoa.
     - *Bookmarks*: Lưu bài viết yêu thích vào `localStorage` kèm Drawer quản lý bài viết đã lưu.
