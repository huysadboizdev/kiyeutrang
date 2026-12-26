# Kỷ Yếu Invitation Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây dựng website thiệp mời chụp kỷ yếu online phong cách Classic Luxury kết hợp thanh xuân cấp 3, có khung ảnh chân dung, hiệu ứng động 60fps, trang tạo link cá nhân hóa `tao-thiep.html`, chạy zero-build trên GitHub Pages.

**Architecture:** Thuần HTML5 + CSS3 (`@layer`, fluid `clamp()`, `@container`/media responsive, compositor animations, `prefers-reduced-motion`) + ES Modules (`config.js`, `codec.js`, `invitation.js`, `studio.js`). Dữ liệu cá nhân hóa đóng gói UTF-8 Base64URL (`?i=...`) với fallback an toàn và render qua `textContent`.

**Tech Stack:** HTML5, CSS3, Vanilla ES2023+ Modules, Node.js `node:test` (unit tests), GitHub Pages.

**Spec:** [2026-12-26-ky-yeu-invitation-design.md](../specs/2026-12-26-ky-yeu-invitation-design.md)

## Global Constraints
- Không dùng `innerHTML` cho dữ liệu từ URL; luôn dùng `textContent` / `replaceChildren()`.
- Tôn trọng `prefers-reduced-motion` và giữ trạng thái cuối luôn hiển thị rõ ràng.
- Font tiếng Việt sắc nét (`Cormorant Garamond`, `Be Vietnam Pro`, `Dancing Script`), không vỡ dấu.
- Tap target tối thiểu `48px` trên control tương tác, `font-size >= 1rem` trên input/textarea để tránh iOS zoom.

---

### Task 1: URL Codec & Batch Parser (`assets/js/codec.js`) — TDD
**Files:**
- Create: `assets/js/codec.js`
- Test: `tests/codec.test.mjs`

- [ ] **Step 1:** Viết unit tests trong `tests/codec.test.mjs` cho `encodeInvitation`, `decodeInvitation`, `buildInvitationUrl`, `parseBatchEntries`.
- [ ] **Step 2:** Chạy `node --test tests/codec.test.mjs` để xác nhận fail (RED).
- [ ] **Step 3:** Implement `assets/js/codec.js` bằng `TextEncoder`/`TextDecoder` + Base64URL + `URLSearchParams`.
- [ ] **Step 4:** Chạy `node --test tests/codec.test.mjs` xác nhận PASS (GREEN).

### Task 2: Owner Config & Design Tokens (`assets/js/config.js`, `assets/css/tokens.css`, `assets/img/portrait-placeholder.svg`)
**Files:**
- Create: `assets/js/config.js`
- Create: `assets/css/tokens.css`
- Create: `assets/img/portrait-placeholder.svg`

- [ ] **Step 1:** Tạo `config.js` chứa toàn bộ thông tin cấu hình dễ chỉnh sửa (tên chủ thiệp, monogram, lớp/trường/niên khóa, ngày giờ chụp ISO để đếm ngược, địa điểm, dress code, trích dẫn thanh xuân, đường dẫn ảnh).
- [ ] **Step 2:** Tạo `tokens.css` định nghĩa bảng màu Classic Luxury, typography scale, spacing và radii.
- [ ] **Step 3:** Tạo `portrait-placeholder.svg` nghệ thuật để khung ảnh hiển thị đẹp ngay cả trước khi người dùng chép ảnh thật `portrait.jpg`.

### Task 3: Main Invitation Page (`index.html`, `assets/css/main.css`, `assets/js/invitation.js`)
**Files:**
- Create: `index.html`
- Create: `assets/css/main.css`
- Create: `assets/js/invitation.js`

- [ ] **Step 1:** Xây dựng `index.html` chuẩn semantic, Open Graph tags, SVG hoa phượng thanh xuân, Màn 1 Phong bì sáp 3D, Màn 2 Thiệp mời + Khung ảnh vòm vàng + Thông tin + Đếm ngược.
- [ ] **Step 2:** Viết `main.css` theo `@layer`, layout 2 cột desktop / 1 cột mobile, animation compositor 60fps, scroll-entry effects có `@supports` và `prefers-reduced-motion`.
- [ ] **Step 3:** Viết `invitation.js` giải mã lời mời, render an toàn, điều khiển mở phong bì, hạt nắng/cánh phượng tinh tế, bộ đếm ngược, và fallback ảnh chân dung.

### Task 4: Link Generator Studio (`tao-thiep.html`, `assets/css/studio.css`, `assets/js/studio.js`)
**Files:**
- Create: `tao-thiep.html`
- Create: `assets/css/studio.css`
- Create: `assets/js/studio.js`

- [ ] **Step 1:** Xây dựng `tao-thiep.html` với form tạo đơn lẻ, form tạo hàng loạt, nút copy chuẩn Invoker Commands (`command="--copy"`) + live region `role="status"`, và tính năng thử ảnh khung vòm.
- [ ] **Step 2:** Viết `studio.css` và `studio.js` đồng bộ thẩm mỹ Classic Luxury và kiểm thử đầy đủ.

### Task 5: End-to-End Verification & GitHub Pages Guide (`README.md`)
**Files:**
- Create: `README.md`

- [ ] **Step 1:** Viết `README.md` hướng dẫn thay ảnh, chỉnh `config.js`, dùng `tao-thiep.html` và các bước đẩy lên GitHub Pages.
- [ ] **Step 2:** Chạy lại toàn bộ unit test `node --test`, khởi chạy static server tạm và dùng `browser` subagent kiểm tra trực quan giao diện trên mobile & desktop.
