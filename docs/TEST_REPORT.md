# Báo cáo kiểm thử

Kiểm tra ngày 01/12/2026 trên Windows, với Node.js 24.11.1 portable, npm 11.6.2 và Chrome headless thông qua Playwright. Runtime portable chỉ có hiệu lực trong workspace, không thay đổi PATH của Windows.

## Kiểm thử kỹ thuật

| Lệnh | Kết quả |
| --- | --- |
| `npm run typecheck` | Đạt |
| `npm run lint` | Đạt |
| `npm test` | 3 ca đạt, gồm lấy câu hỏi ngẫu nhiên không trùng, chấm điểm và kiểm tra câu trả lời khảo sát |
| `npm run build` | Đạt, đầu ra tại `dist/` |

CSS sau khi giới hạn phạm vi quét của Tailwind còn 30,90 kB, tương đương 8,26 kB gzip. JavaScript vào trang còn 134,97 kB gzip sau khi tách GSAP. Cảnh WebGL và biểu đồ khảo sát tải theo yêu cầu. Vite vẫn cảnh báo cảnh Three.js vượt ngưỡng 500 kB chưa nén. Chunk này là 266,57 kB gzip. Chưa đo FPS trên điện thoại hoặc thiết bị cấu hình thấp.

## Kịch bản trình duyệt

`tests/browser.mjs` chạy đạt trên bản production qua Vite preview. Bộ kiểm thử đi qua hero WebGL, kéo và xoay bằng bàn phím, thư viện ảnh, chơi thử, điều hướng và lịch sử, tìm và lọc công cụ, dialog mở/đóng và trả focus. Trò chơi được kiểm tra qua ảnh phóng to, một lượt văn bản 5/5, khóa trả lời, kết quả, chơi lại, xem nguồn, đọc lại LocalStorage và sao chép kết quả. Kịch bản cũng kiểm tra phản hồi theo lựa chọn, bài tập xác minh, cam kết sau khi tải lại, khảo sát từng bước, validation, quay lại, khôi phục bản nháp, biểu đồ, trạng thái cộng đồng và 404.

Ảnh giao diện được tạo tại `artifacts/`, gồm hero desktop và mobile, gallery, sảnh chơi và kết quả khảo sát. Đã xem các ảnh chụp thực tế và sửa khoảng cách chữ, vùng an toàn cho ảnh dự phòng và thứ tự nạp font. Cả năm trang chính đạt kiểm tra tràn ngang ở 1920, 1440, 1366, 768, 390 và 360 px. Trang chủ dùng ảnh dự phòng trong chế độ giảm chuyển động và khi WebGL 2 bị vô hiệu hóa. Bộ kiểm thử hoàn tất không có lỗi console hay yêu cầu cục bộ thất bại.

## Phạm vi dữ liệu

- Ngân hàng mở rộng cung cấp 10 câu cho mỗi lượt. Tổng hợp lấy 5 câu hình ảnh và 5 câu văn bản. Bộ kiểm thử kiểm tra số câu, điểm và lưu danh sách ID để hạn chế lặp khi chơi lại. Xem [báo cáo dữ liệu](../DATA_REPORT.md).
- Kết quả khảo sát là dữ liệu riêng của thiết bị. Dữ liệu cộng đồng hiện có trạng thái trống.
- Hai ZIP gốc giữ nguyên SHA-256 và 19 skill vẫn có trong `.agents/skills/`. Xem [báo cáo cài đặt](../SKILLS_REPORT.md).

## Giao diện AI SMART Arcade

Ảnh trước và sau nằm trong `artifacts/arcade-before-*.png` và `artifacts/arcade-after-*.png`. Các ảnh bổ sung ghi lại băng game, camera zoom, màn che chuyển cảnh, câu hỏi, đáp án và màn hoàn thành.

Đã thao tác trên nút vật lý SELECT, D-pad, B, A và START của cảnh WebGL, kiểm tra LCD đổi chế độ, kéo và rê con trỏ, iris mở trước khi chuyển trang, và màn báo sai vẫn mở đầy đủ nguồn giải thích. Trên Chrome giả lập cảm ứng 390 px, chạm SELECT được và vuốt dọc qua mô hình vẫn cuộn trang. Bộ Playwright cũng kiểm tra phím A/B khi tập trung vào nhóm đáp án, ba luồng chấm điểm, ảnh dự phòng khi tắt WebGL và bố cục từ 360 đến 1920 px.

Be Vietnam Pro dùng cho nội dung tiếng Việt. Pixelify Sans dùng cho nhãn kỹ thuật Latin và số. Font được lưu tại `public/fonts/arcade/` cùng giấy phép SIL OFL. Kinh nghiệm tải cảnh cầm tay theo yêu cầu được đối chiếu từ phần bài kỹ thuật của ToyFight có trong chỉ mục tìm kiếm. Truy cập trực tiếp Codrops gặp trang kiểm tra kết nối. Tệp đính kèm chỉ có mô tả văn bản. [ToyFight](https://toyfight.co/) · [Bài viết kỹ thuật trên Codrops](https://tympanus.net/codrops/2024/06/11/case-study-toyfight-2024/)
