# MeoU Studio — Website

Website giới thiệu dạng static SPA (HTML/CSS/JS thuần, không cần bước build), tách biệt hoàn toàn giữa giao diện (UI), dữ liệu cấu trúc (`data/`) và nội dung đa ngôn ngữ (`locales/`). Gói ngôn ngữ được tải theo nhu cầu (lazy-load) theo đúng ngôn ngữ người dùng truy cập.

## Cấu trúc thư mục

```text
website/
├── index.html
├── 404.html
├── sitemap.xml
├── robots.txt
├── assets/
│   ├── icons/
│   └── screens/
├── data/
│   ├── studio.js
│   └── projects.js
├── locales/
│   ├── en.js
│   ├── vi.js
│   ├── zh-CN.js
│   ├── ru.js
│   ├── th.js
│   └── fr.js
├── styles/
│   ├── tokens.css
│   ├── base.css
│   ├── components.css
│   └── views.css
└── js/
    ├── i18n.js
    ├── icons.js
    ├── views.js
    ├── modal.js
    └── app.js
```

## Đa ngôn ngữ (`locales/`) & URL

Mặc định website ưu tiên **English** (`/en-us`). URL tự đồng bộ theo ngôn ngữ đang chọn (hỗ trợ sẵn cấu hình rewrite trong `vercel.json` và `_redirects`):

- `/en-us` — `locales/en.js` (English — mặc định)
- `/vi-vn` — `locales/vi.js` (Tiếng Việt)
- `/zh-cn` — `locales/zh-CN.js` (简体中文)
- `/ru-ru` — `locales/ru.js` (Русский)
- `/th-th` — `locales/th.js` (ไทย)
- `/fr-fr` — `locales/fr.js` (Français)

Mỗi tệp lưu trong `window.MEOU_LOCALES["<code>"]` và chỉ được tải khi người dùng chọn hoặc truy cập URL ngôn ngữ tương ứng.

## Các tuyến trang chính

- **Trang chủ:** `/:lang`
- **Danh mục sản phẩm (phân nhóm Bộ Văn phòng & Tiện ích):** `/:lang/products`
- **Trang chi tiết sản phẩm:** `/:lang/products/:id` (ví dụ `/en-us/products/slidex`, `/vi-vn/products/exgrid`) — gồm ảnh chụp (lightbox hỗ trợ chuyển ảnh), tính năng, hướng dẫn cài đặt, ghi chú phát hành và thông tin nhanh.
- **Hỗ trợ & Cấp phép thương mại:** `/:lang/support` — so sánh giấy phép cá nhân/thương mại, hướng dẫn SmartScreen & extension `.zip`, FAQ.
- **Chính sách bảo mật:** `/:lang/privacy`
- **Điều khoản & Điều kiện:** `/:lang/terms`
- **Pháp lý từng sản phẩm:** `/:lang/legal` và `/:lang/legal/:id`
- **Giới thiệu & Liên hệ:** `/:lang/about`
- **Trang cảm ơn khi gỡ ứng dụng (ẩn, `noindex, nofollow`):** `/:lang/uninstall/:id`

## Cập nhật sản phẩm

- Thông tin cấu trúc (ID, tên, danh mục, phiên bản, ngày phát hành, kiểu cài đặt, icon, ảnh minh họa, link tải, email `<tênsp>@meou.com`): chỉnh tại `data/projects.js` và `data/studio.js`.
- Mô tả, điểm nổi bật, tính năng, ghi chú phát hành, thông số và hồ sơ pháp lý theo từng ngôn ngữ: chỉnh khóa `projects.<id>` trong các tệp `locales/*.js`.

## Chạy thử & Deploy

- **Chạy cục bộ:** Dùng static server có hỗ trợ SPA fallback trỏ vào thư mục `website/` (ví dụ `npx serve -s .`).
- **Cloudflare Workers (Static Assets):** đặt `assets.directory` là `.` kèm `"not_found_handling": "single-page-application"`.
- **Render (Static Site):** đặt **Publish directory** là `.`, bỏ trống Build Command, và thêm **Rewrite** rule `/*` → `/index.html` trong mục *Redirects/Rewrites* trên Render Dashboard.
- **Vercel / Cloudflare Pages:** đặt **Root Directory** là `website`, không cần build command, **Publish directory** là `.` (`vercel.json` và `_redirects` đã cấu hình sẵn rewrite).
