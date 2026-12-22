# MeoU Studio — Website

Website giới thiệu dạng static SPA (HTML/CSS/JS thuần, không cần bước build), tách biệt hoàn toàn giữa giao diện (UI), dữ liệu cấu trúc (`data/`) và nội dung đa ngôn ngữ (`locales/`).

## Cấu trúc thư mục

```text
website/
├── index.html
├── assets/
│   └── icons/
├── talent/
│   └── huy.webp
├── data/
│   ├── studio.js
│   ├── projects.js
│   └── talent.js
├── locales/
│   ├── vi.js
│   ├── en.js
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

Mỗi tệp lưu trong `window.MEOU_LOCALES["<code>"]`. Khi thêm hoặc chỉnh sửa nội dung, chỉ cần sửa trực tiếp tệp ngôn ngữ tương ứng.

## Cập nhật dự án

- Thông tin cấu trúc (ID, tên, phiên bản, icon, tags, link tải, email, ngày cập nhật): chỉnh tại `data/projects.js` và `data/studio.js`.
- Mô tả, điểm nổi bật và hồ sơ pháp lý theo từng ngôn ngữ: chỉnh khóa `projects.<id>` trong các tệp `locales/*.js`.

## Chạy thử & Deploy

- **Chạy cục bộ:** Dùng static server có hỗ trợ SPA fallback trỏ vào thư mục `website/` (ví dụ `npx serve -s website`). Lưu ý: mở trực tiếp `file://` hoặc Live Server mặc định không có SPA fallback sẽ không reload thẳng các URL con dạng `/en-us/talent` được.
- **Cloudflare Workers (Static Assets):** đặt `assets.directory` là `.` (hoặc `./website`) kèm `"not_found_handling": "single-page-application"`.
- **Vercel / Render (Static Site) / Cloudflare Pages:** đặt **Root Directory** là `website`, không cần build command, **Publish directory** là `.` (`vercel.json` và `_redirects` đã cấu hình sẵn rewrite cho `/en-us/*`, `/vi-vn/*`, ...).
