/**
 * CẤU HÌNH THIỆP MỜI KỶ YẾU
 * Bạn chỉ cần sửa thông tin bên dưới theo đúng buổi chụp của mình.
 */
export const INVITATION_CONFIG = Object.freeze({
  // Thông tin chủ nhân thiệp
  ownerName: 'Trang',
  ownerFullName: 'Trịnh Thị Trang',
  monogram: 'TT', // 1-2 chữ cái hiển thị trên con dấu sáp niêm phong
  classAndSchool: 'Lớp 12A6 • THPT Triệu Sơn 1',
  schoolYear: 'Niên khóa 2024 – 2027',

  // Đường dẫn ảnh chân dung của bạn (hãy chép file ảnh của bạn thành assets/img/portrait.jpg)
  portraitSrc: './assets/img/portrait.jpg',
  portraitCandidates: [
    './assets/img/portrait.jpg',
    './assets/img/portrait.jpeg',
    './assets/img/portrait.png',
    './assets/img/portrait.webp',
  ],
  localPreviewKey: 'ky_yeu_portrait_preview',
  portraitFallbackSrc: './assets/img/portrait-placeholder.svg',
  portraitAlt: 'Ảnh chân dung kỷ yếu của chủ thiệp',
  portraitCaption: 'Tuổi 18 rực rỡ • Lưu giữ thanh xuân',

  // Tiêu đề & lời mời mặc định (dùng khi mở link gốc không kèm tên riêng)
  eventTitle: 'Thiệp Mời Chụp Kỷ Yếu',
  eventSubtitle: 'Lưu Bút Ngày Xanh',
  defaultSalutation: 'Thân gửi',
  defaultFriendName: 'Bạn thương mến',
  defaultMessage:
    'Ba năm cấp 3 trôi qua nhanh như một cái chớp mắt, để lại biết bao kỷ niệm dưới mái trường và những buổi chiều nắng vàng sân trường.\n\nMình trân trọng mời bạn đến tham dự và cùng mình lưu giữ những khung hình thanh xuân đẹp nhất trong buổi chụp ảnh kỷ yếu sắp tới. Sự hiện diện của bạn sẽ làm ngày đặc biệt này trọn vẹn hơn rất nhiều!',

  // Thời gian buổi chụp
  eventDateTimeText: '08:00 – 11:30 | Chủ nhật, 09/05/2027',

  // Địa điểm chụp
  locationName: 'Sân trường THPT Triệu Sơn 1',
  locationAddress: 'Đường Triệu Quốc Đạt, Triệu Sơn, Thanh Hóa',
  // Dán link Google Maps địa điểm vào đây (để chuỗi rỗng '' nếu không muốn hiện link bản đồ)
  locationMapUrl: 'https://www.google.com/maps/search/?api=1&query=Tr%C6%B0%E1%BB%9Dng+THPT+Tri%E1%BB%87u+S%C6%A1n+1+Thanh+H%C3%B3a',

  // Câu trích dẫn thanh xuân cấp 3 ở cuối thiệp
  youthQuote:
    '“Thanh xuân giống như một cơn mưa rào, dù cho bạn từng bị cảm lạnh vì tắm mưa, bạn vẫn muốn được đắm mình trong cơn mưa ấy lần nữa.”',
});
