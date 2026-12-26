# Thiệp Mời Chụp Ảnh Kỷ Yếu Online (Classic Luxury & Thanh Xuân)

Website thiệp mời chụp kỷ yếu trang trọng, tối ưu hiển thị trên mọi thiết bị (điện thoại, máy tính bảng, máy tính) và chạy 100% tĩnh trên **GitHub Pages**.

## 1. Cấu trúc dự án

- `index.html` — Trang thiệp mời chính (Phong bì đóng dấu sáp 3D → Khung ảnh chân dung viền vàng + Lời mời cá nhân hóa + Thông tin buổi chụp).
- `tao-thiep.html` — Công cụ nội bộ giúp bạn nhập tên bạn bè & lời mời riêng (đơn lẻ hoặc hàng loạt) để tạo link gửi qua Messenger/Zalo.
- `assets/js/config.js` — Tệp cấu hình trung tâm (tên bạn, lớp/trường/niên khóa, ngày giờ, địa điểm, trích dẫn).
- `assets/img/portrait.jpg` — Ảnh chân dung của bạn đặt trong khung vòm vàng *(nếu chưa có file này, thiệp tự động hiển thị khung mẫu `portrait-placeholder.svg`)*.

## 2. Cách tùy biến thông tin & ảnh của bạn

1. **Đặt ảnh chân dung vào khung thiệp:**
   - Cách nhanh nhất: mở `tao-thiep.html` (mục **3. Đặt ảnh của bạn vào khung vòm vàng**), chọn ảnh từ máy để xem trước trực tiếp trên trình duyệt rồi bấm **Tải file portrait.jpg chuẩn**.
   - Chép file `portrait.jpg` (hoặc `.jpeg`, `.png`, `.webp`) vào thư mục `assets/img/` trong dự án để bạn bè mở link GitHub Pages đều thấy ảnh của bạn.
2. **Sửa thông tin buổi chụp:**
   - Mở `assets/js/config.js` và cập nhật `ownerName`, `ownerFullName`, `monogram`, `classAndSchool`, `schoolYear`, `eventDateTimeText`, `locationName`, `locationAddress`, và `locationMapUrl`.

## 3. Kiểm thử unit test (tuỳ chọn)

```sh
node --test tests/codec.test.mjs
```

## 4. Đưa lên GitHub & bật domain GitHub Pages

1. Repository GitHub: `https://github.com/huysadboizdev/kiyeutrang`
2. Trong thư mục dự án, chạy lần lượt các lệnh sau để đẩy code lên GitHub:
   ```sh
   git init
   git add .
   git commit -m "feat: add classic luxury yearbook invitation site"
   git branch -M main
   git remote add origin https://github.com/huysadboizdev/kiyeutrang.git
   git push -u origin main
   ```
3. Vào trang repository trên GitHub → chọn **Settings** → **Pages**.
4. Ở mục **Build and deployment**:
   - **Source:** chọn `Deploy from a branch`
   - **Branch:** chọn `main` và thư mục `/ (root)` → bấm **Save**.
5. Chờ 1–2 phút, domain chính thức của bạn sẽ chạy online tại:
   - Trang thiệp gốc: `https://huysadboizdev.github.io/kiyeutrang/`
   - Công cụ tạo link cho bạn bè: `https://huysadboizdev.github.io/kiyeutrang/tao-thiep.html`
