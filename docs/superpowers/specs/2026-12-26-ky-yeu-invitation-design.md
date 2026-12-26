# Spec: Website Thiệp Mời Chụp Kỷ Yếu Online (Classic Luxury & Thanh Xuân)

**Ngày:** 2026-12-26  
**Kiến trúc:** Modern Vanilla Web (HTML5 + CSS3 + ES Modules, Zero-Build), tối ưu cho GitHub Pages.

## 1. Mục tiêu & Phạm vi
- Xây dựng trang web thiệp mời chụp kỷ yếu online trang trọng, sắc nét, responsive mọi thiết bị (`320px` đến `1440px+`), tối ưu ưu tiên cho trải nghiệm mở link từ Messenger/Zalo trên điện thoại.
- Cá nhân hóa tên bạn bè và lời mời riêng ngay trên URL tĩnh không cần backend hay sửa code mỗi lần thêm khách mời.
- Có khung ảnh chân dung trang trọng để chủ thiệp đặt ảnh cá nhân vào làm tâm điểm.
- Phong cách **Classic Luxury** kết hợp tinh tế dấu ấn **Thanh xuân cấp 3** (nền giấy kem mỹ thuật Ivory, chữ đen than ấm, viền vàng đồng Champagne, dấu sáp niêm phong, nhành hoa phượng nét mảnh và ánh nắng sân trường).
- Không sử dụng form RSVP; tập trung hoàn toàn vào cảm xúc mở thiệp, ảnh chân dung, lời mời cá nhân và thông tin thời gian/địa điểm.

## 2. Cấu trúc trang & Luồng người dùng
1. **Trang Thiệp Mời (`index.html`):**
   - **Màn 1 — Phong bì Niêm phong Dấu sáp:** Hiển thị tên người nhận (*"Trân trọng kính gửi: [Tên bạn]"*) và nút mở dấu sáp 3D. Chạm để mở nắp phong bì, trượt thiệp lên mượt mà, thả cánh hoa phượng/hạt nắng nhẹ (`prefers-reduced-motion` compliant).
   - **Màn 2 — Nội dung Thiệp:**
     - Header niên khóa & dấu ấn thanh xuân cấp 3.
     - **Khung ảnh chân dung trung tâm:** Khung vòm cổ điển viền vàng đồng kép + lề bo giấy trắng (matboard), tỷ lệ `3:4`, hỗ trợ `assets/img/portrait.jpg` với fallback SVG thanh lịch nếu chưa đặt ảnh.
     - **Lời mời cá nhân hóa:** Danh xưng + Tên bạn bè, lời mời riêng giữ nguyên xuống dòng, chữ ký tay chủ thiệp.
     - **Thông tin buổi chụp:** Thời gian, Địa điểm (kèm link Google Maps tùy chọn), Trang phục gợi ý (Dress code), và đồng hồ đếm ngược tự động đến ngày chụp.
     - **Lời kết thanh xuân:** Trích dẫn nhẹ nhàng + lời cảm ơn.
   - Trên Desktop (`>= 960px`), lá thiệp mở rộng thành bố cục 2 trang đối xứng như thiệp gập cao cấp (Trái: Khung ảnh & Niên khóa; Phải: Lời mời & Thông tin).

2. **Trang Công Cụ Tạo Link (`tao-thiep.html`):**
   - **Chế độ tạo lẻ:** Nhập danh xưng (mặc định *"Thân gửi"*), Tên bạn bè, Lời mời riêng → sinh link ngay tức thì + nút Copy chuẩn Clipboard API + nút Mở xem thử.
   - **Chế độ tạo hàng loạt:** Dán danh sách nhiều bạn theo định dạng `Tên bạn | Lời mời riêng` (mỗi dòng 1 người; nếu bỏ qua `| ...` sẽ dùng lời mời mặc định) → tạo bảng kết quả kèm nút Copy từng dòng.
   - **Thử ảnh khung thiệp:** Cho phép chọn ảnh tạm từ máy để xem thử bố cục trong khung vòm vàng trước khi lưu file thật vào `assets/img/portrait.jpg`.

## 3. Mã hóa URL & Xử lý lỗi
- Tham số chính: `?i=<base64url(JSON UTF-8)>` với payload gọn `{ t: to, m: msg, s: salutation }`.
- Fallback tham số đọc trực tiếp: `?to=...&msg=...&s=...`.
- Nếu URL thiếu tham số hoặc chuỗi `?i=` bị cắt/lỗi giải mã: không báo lỗi kỹ thuật; tự động dùng `{ to: "Bạn thương mến", msg: CONFIG.defaultMessage, salutation: CONFIG.defaultSalutation }`.
- Toàn bộ dữ liệu từ URL được render bằng `textContent` và `replaceChildren()`, tuyệt đối không dùng `innerHTML`.

## 4. Kiểm thử & Triển khai
- Unit tests (`tests/codec.test.mjs`) chạy bằng `node --test` kiểm tra mã hóa/giải mã tiếng Việt có dấu, xuống dòng, URL Base64URL, fallback khi URL lỗi, và bộ phân tích danh sách hàng loạt.
- Kiểm thử trình duyệt trực tiếp trên desktop và mobile viewport (`390x844` và `1280x800`).
- Triển khai qua GitHub repository và GitHub Pages (`main` branch / root `/`).
