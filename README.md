# AI SMART

[Mở trang web AI SMART](https://lemy57671-blip.github.io/K23/)

**Sân chơi tư duy** là dự án tiếng Việt cho môn Kỹ năng giao tiếp và làm việc nhóm. Người dùng có thể bắt đầu với The Mirror, khám phá công nghệ, cân nhắc các lựa chọn có trách nhiệm và vận dụng kiến thức qua năm ngã rẽ trong AI DRIVE.

## Chạy trên máy

Cần Node.js 22.12+ trong nhánh 22 hoặc Node.js 24, npm và trình duyệt hiện đại. WebGL 2 dùng cho cảnh tương tác. Một ảnh tĩnh sẵn có cho trình duyệt hoặc thiết bị dùng chế độ dự phòng.

```sh
npm ci
npm run dev
```

Mở `http://127.0.0.1:5173`.

AI DRIVE chạy tại `/ai-drive` và có đường đua 2D dự phòng. Dùng A/W/D, phím mũi tên, nút chọn hướng hoặc vuốt ngang để lái. Xe chờ ở trạm, cho đổi làn trước vạch và ghi đáp án khi qua cổng. Mỗi lựa chọn phù hợp được 100 điểm, tối đa 500 điểm mỗi lượt. Có thể đọc giải thích và ôn lại câu sai ngay trong game. Xem [báo cáo triển khai](AI_SMART_LOGIC_AND_GEMINI_FIX_REPORT.md).

Đánh giá bản thân chạy tại `/danh-gia`. Mỗi lượt có năm câu từ năm nhóm, tối đa 20 điểm. Điểm số và gợi ý theo quy tắc chạy trên thiết bị. `npm run dev` phục vụ cả giao diện và API cùng origin. Để dùng phân tích AI, sao chép `.env.example` thành `server/.env`, lưu khóa và tên model đã cấp quyền rồi khởi động lại máy chủ. Dùng `npm run check:gemini` để kiểm tra quyền truy cập model bằng cấu hình phía máy chủ. Xem [câu hỏi, công thức, quyền riêng tư và cấu hình đánh giá](docs/ASSESSMENT.md).

## Kiểm tra và build

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Với Vite đang chạy, dùng `node tests/browser.mjs` để chạy luồng kiểm thử Chrome. Đặt `AI_SMART_CHROME` nếu dùng đường dẫn trình duyệt khác mặc định, hoặc `AI_SMART_URL` nếu dùng cổng khác. Ảnh kiểm thử nằm trong `artifacts/`.

## Bảo trì nội dung và giao diện

- Bảo trì tình huống AI DRIVE trong `src/features/ai-drive/questions.ts`. Xem [hướng dẫn dữ liệu](docs/DATA_GUIDE.md).
- Khối tư duy dùng geometry thủ tục trong `src/components/three/ThinkingScene.tsx`. Nếu chuyển sang GLB, đặt tệp đã tối ưu vào `public/models/`, tải theo yêu cầu và cập nhật ảnh dự phòng.
- Chỉnh màu, font, khoảng cách và breakpoint trong `src/styles/site.css`. Chỉnh timeline ở `src/components/motion/HomeEffects.tsx`, chuyển trang ở `src/components/Layout.tsx` và cảnh 3D ở `src/components/three/`. Xem [thiết kế chuyển động](docs/MOTION_DESIGN.md).

## Triển khai

Chạy `npm ci` rồi `npm run build`. Với host tĩnh, phát hành `dist/` qua HTTPS và cấu hình rewrite về `/index.html` cho các route React Router. `public/_redirects` cung cấp quy tắc cho host hỗ trợ cú pháp đó. Bản có phân tích AI dùng `npm start` để phục vụ cả API và frontend qua cùng origin trong môi trường phù hợp với điều khoản của nhà cung cấp.

Lượt AI DRIVE tồn tại trong phiên mở trò chơi. Cam kết dùng LocalStorage và bài tự đánh giá dùng SessionStorage của thẻ hiện tại.

[Concept](docs/DESIGN_CONCEPT.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Kiến trúc](docs/WEBSITE_STRUCTURE.md) · [Công nghệ](docs/TECH_STACK.md) · [Kiểm thử](docs/TEST_REPORT.md) · [Sử dụng skill](docs/SKILL_USAGE_REPORT.md)
