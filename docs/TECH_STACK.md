# Công nghệ

React 19, TypeScript, Vite và React Router chạy SPA. Tailwind CSS cung cấp tiện ích bố cục bên cạnh CSS riêng. GSAP, ScrollTrigger và `@gsap/react` điều phối timeline. Motion cung cấp hiệu ứng giao diện và phát hiện cài đặt giảm chuyển động. AI Drive dùng Three.js, React Three Fiber và Drei để hiển thị xe, đường đua và ánh sáng môi trường qua WebGL 2. Lucide React cung cấp biểu tượng. CSS và SVG hiển thị điểm tự đánh giá.

Fiber 9 khớp React 19. Drei 10 tương thích Fiber 9. Các phiên bản cụ thể được ghi trong `package-lock.json` và dùng lại khi chạy `npm ci`. Không cài trình scaffold bổ sung. [Tài liệu React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/installation)

Tất cả ảnh và font cần khi chạy đều có trong `public/`. API phân tích tùy chọn dùng Node.js, Express, Zod và Google Gen AI SDK. Điểm số, lưu trạng thái phiên và gợi ý theo quy tắc nằm trong `src/features/assessment/`. Xem [hướng dẫn triển khai đánh giá](ASSESSMENT.md).
