# Thiết kế chuyển động

- **GSAP** tải riêng cho trang chủ và điều khiển reveal của từng dòng chữ, chuyển động theo viewport và vệt hút nhẹ của CTA. `useGSAP` và `gsap.matchMedia()` dọn timeline, tween tương tác, listener và ScrollTrigger khi rời trang. Nếu module tải muộn, chữ mở đầu giữ nguyên trạng thái đã đọc được.
- **Motion** điều khiển trạng thái vào trang, reveal đáp án, chuyển câu khảo sát và vòng điểm. Chuyển động GSAP và Motion tác động lên các phần tử riêng.
- **Three.js** điều khiển góc nghiêng, drag, độ trôi và khoảng cách camera. Cảnh lazy-load, hạn chế DPR, dùng studio environment nhỏ, tắt render ngoài viewport và khi tab ẩn. Trình duyệt thiếu WebGL 2, thiết bị có ít lõi, lỗi ngữ cảnh và chế độ giảm chuyển động hiển thị poster.
- Các ảnh thay đổi tỷ lệ khi hover nhẹ và dùng scroll snap cho gallery. Cuộn trang vẫn dùng hành vi gốc của trình duyệt. Không có nhạc, ép cuộn hay màn hình chờ giả.
- Không dùng Lenis vì native scroll hỗ trợ bàn phím, trackpad và cuộn dọc ổn định. Các hiệu ứng được triển khai bằng GSAP, Motion và CSS nên không cần thêm thành phần React Bits.
