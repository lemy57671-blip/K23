# The Mirror

Bài tự đánh giá chọn năm tình huống mỗi lượt từ ngân hàng 10 câu, với một tình huống cho mỗi nhóm. Nhóm dự án xây dựng bộ tình huống và ngưỡng theo mục đích giáo dục. Bộ câu hỏi chưa được kiểm định tâm lý học. Điểm phần trăm biểu thị vị trí trên thang điểm của bài.

## Câu hỏi và điểm

| Câu | Nhóm | Tình huống |
| --- | --- | --- |
| 1 | Tư duy độc lập | Khi đối diện với một vấn đề mới |
| 2 | Tư duy độc lập | Khi AI đưa ra quan điểm khác với bạn |
| 3 | Học tập và công việc | Khi có nhiều cách hoàn thành công việc |
| 4 | Học tập và công việc | Khi phải giải thích sản phẩm của chính mình |
| 5 | Cảm xúc | Khi không chắc chắn về một quyết định |
| 6 | Cảm xúc | Khi AI đột nhiên không khả dụng |
| 7 | Kiểm chứng thông tin | Khi nhận được một thông tin bất ngờ |
| 8 | Kiểm chứng thông tin | Khi đã có một câu trả lời hoàn chỉnh |
| 9 | Tự kiểm soát | Khi công việc đã tương đối hoàn chỉnh |
| 10 | Tự kiểm soát | Khi nhìn lại thói quen của mình |

Nội dung và 50 phương án gốc nằm trong [scenarioPrompts.ts](../src/features/assessment/scenarioPrompts.ts). [Bảng điểm](../src/features/assessment/questions.ts) gắn điểm theo ID gốc của từng phương án. Mỗi lượt chọn một câu ngẫu nhiên trong từng nhóm, theo thứ tự nhóm, rồi xáo trộn phương án. A–E trên màn hình biểu thị vị trí hiển thị. Câu hỏi, thứ tự phương án và lựa chọn được lưu trong phiên để phục hồi khi tải lại.

Tổng điểm và điểm nhóm được tính trong trình duyệt bằng TypeScript. Chỉ số chung bằng tổng điểm nhân 100 chia 20. Chỉ số nhóm bằng điểm câu hỏi trong nhóm nhân 100 chia 4. Ví dụ 10/20 cho 50%.

| Chỉ số chung | Xu hướng phụ thuộc |
| --- | --- |
| 0–25% | Thấp |
| Trên 25–50% | Trung bình |
| Trên 50–75% | Cao |
| Trên 75–100% | Rất cao |

Điểm nhóm cao hơn cho thấy các lựa chọn trong nhóm có xu hướng dựa vào AI rõ hơn theo quy ước. Báo cáo dùng định dạng số tiếng Việt. Phân loại lấy từ điểm chưa làm tròn.

## Chạy và cấu hình

Dùng Node.js 22.12+ trong nhánh 22 hoặc Node.js 24.

1. Chạy `npm ci`.
2. Chạy `npm run dev` và mở `http://127.0.0.1:5173/danh-gia`. Quiz, tính điểm, biểu đồ và gợi ý theo quy tắc chạy ngay.
3. Vite phục vụ endpoint cùng origin với frontend. `npm run dev:api` vẫn có thể chạy API độc lập ở cổng 8787 để chẩn đoán.
4. Lưu `GEMINI_API_KEY` và tên `GEMINI_MODEL` hỗ trợ Structured Outputs cho dự án Google vào `server/.env`. Thứ tự ưu tiên là biến môi trường của tiến trình, `server/.env`, rồi `.env` tại gốc dự án. Khởi động lại máy chủ sau khi sửa cấu hình và dùng `npm run check:gemini` để kiểm tra metadata và quyền gọi `generateContent` của model. [Danh mục model](https://ai.google.dev/gemini-api/docs/models) · [Structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)

Khóa thuộc môi trường máy chủ. `server/.env` đã được bỏ qua khi dùng Git. Host có cơ chế quản lý bí mật có thể đặt thẳng hai biến môi trường này vào tiến trình Node.

## Quyền riêng tư và gợi ý

Bản nháp và kết quả cho bộ năm tình huống dùng khóa phiên v2 trong `sessionStorage` của thẻ hiện tại. Lượt mười câu cũ hết hiệu lực. Chọn **Đánh giá lại** sẽ tạo bộ câu mới, xáo trộn và hủy yêu cầu đang chờ. Kết quả phân tích AI không được lưu vào bộ nhớ phiên.

Kết quả số và gợi ý theo quy tắc xuất hiện ngay. Gợi ý ưu tiên nhóm đáng chú ý và tình huống liên quan trong nhóm đó. Chỉ khi người dùng chọn **Đồng ý phân tích**, trình duyệt mới gọi `POST /api/assessment/analyze`. JSON gửi cờ đồng ý, mã ngôn ngữ, bốn điểm nhóm nguyên từ 0–4 và tối đa hai mã chủ đề thực hành có trong danh sách cho phép. Điểm nhóm cảm xúc, tổng điểm, phân loại, ID và nội dung phương án đã chọn cùng dữ liệu định danh nằm ngoài hợp đồng API. Mỗi nhóm gửi lên được máy chủ kiểm tra phạm vi rồi chuẩn hóa thành phần trăm.

Máy chủ chuyển bốn điểm nhóm thành các chỉ số tham chiếu và diễn giải mã thực hành thành tên kỹ năng. SDK dùng structured output cho ba phần điểm mạnh, điều cần chú ý và giải pháp. Zod xác thực kiểu, độ dài, nhóm hành vi và số lượng đề xuất. Máy chủ còn kiểm tra phạm vi ưu tiên và bằng chứng cho từng điểm mạnh. Báo cáo số lấy từ TypeScript trên trình duyệt. Lời gợi ý về nhóm cảm xúc do quy tắc trên thiết bị xử lý.

API giới hạn thân yêu cầu 900 byte, một yêu cầu đang xử lý trên mỗi IP kết nối, tối đa 6 yêu cầu mỗi IP và 60 yêu cầu toàn tiến trình trong một phút. Máy chủ chờ nhà cung cấp tối đa 35 giây. Trình duyệt chờ tối đa 40 giây và hủy yêu cầu khi người dùng rời màn hình hoặc đánh giá lại. API dùng `Cache-Control: no-store`. Máy chủ ghi mã lỗi và `X-Request-Id` để đối chiếu với Network trên trình duyệt. Log không chứa nội dung khảo sát, khóa hay phản hồi thô.

Gợi ý theo quy tắc vẫn hiển thị khi người dùng bỏ qua hoặc xảy ra lỗi. Nút phân tích bị khóa trong khi đang gửi và trong thời gian chờ do máy chủ yêu cầu. Lỗi cấu hình hiển thị thông báo dịch vụ chưa sẵn sàng. Khi bạn sửa cấu hình và khởi động lại máy chủ, tải lại trang để đồng ý phân tích trên kết quả đã lưu trong phiên.

## Triển khai

- **Bản tĩnh cho demo công khai hoặc đối tượng có thể dưới 18 tuổi.** Chạy `npm ci` và `npm run build`, phát hành thư mục `dist/` qua HTTPS. Rewrite đường dẫn của SPA về `index.html`. Các gợi ý được xử lý trên thiết bị.
- **Bản có API trong môi trường đáp ứng điều khoản của Google.** Chạy `npm ci`, `npm run build` và `npm start`. Máy chủ Node cung cấp cả `dist/` và API cùng origin. Đặt `PORT` theo hosting và `ASSESSMENT_HOST=0.0.0.0` khi chạy trong container đứng sau HTTPS proxy. Proxy chuyển tiếp đường dẫn `/api`, giữ hostname công khai và không ghi body. Giới hạn hiện dùng IP kết nối trực tiếp, vì vậy khi mọi người đi qua một proxy thì cùng chia sẻ giới hạn trên địa chỉ proxy.
- Với môi trường đủ điều kiện, dùng dự án Google Cloud có thanh toán đang hoạt động. Điều khoản của Google giới hạn bên sử dụng API và ứng dụng có thể tiếp cận bởi người dưới 18 tuổi. Điều khoản cũng quy định cách xử lý dữ liệu khác nhau giữa dịch vụ có phí và miễn phí. Xác minh lại đối tượng, khu vực và điều khoản khi triển khai. [Điều khoản dịch vụ và xử lý dữ liệu](https://ai.google.dev/gemini-api/terms)

## Trải nghiệm thị giác

- Một Canvas WebGL của React Three Fiber phục vụ năm trạng thái mở đầu, cổng, câu hỏi, hoàn tất và kết quả. Tấm gương dùng lưới hữu cơ, vật liệu kim loại PBR và môi trường ánh sáng studio procedural. Shader cập nhật biến dạng bề mặt và pháp tuyến cho phản chiếu. Năm biến thể khi làm bài lấy từ vị trí câu hỏi.
- GSAP điều phối camera, màn cổng clip-path, mask chữ, lượt reveal đáp án và giai đoạn lắp ghép. Nút bắt đầu có thể dùng trong khi đoạn mở đầu đang chạy. ScrollTrigger điều khiển biến đổi tại phần kết quả trên desktop. Điện thoại dùng cuộn tự nhiên.
- Gương tải theo yêu cầu, giới hạn DPR và ngừng vẽ liên tục ngoài vùng nhìn. Khi WebGL không khả dụng hoặc hệ thống yêu cầu giảm chuyển động, trang dùng ảnh WebP kết xuất từ chính mô hình. Năm vòng cung có các nút và giá trị bằng văn bản. Nút tạm dừng có thể dùng bằng bàn phím khi cảnh WebGL đang chạy.
- Frontend Design định hướng bố cục triển lãm bất đối xứng và tiết chế chữ. UI UX Pro Max hướng dẫn vùng chạm và cách trình bày đáp án dài. GSAP Core, Timeline, React, ScrollTrigger và Performance hướng dẫn bố cục thời gian, scoping và dọn animation. Three.js hướng dẫn camera, ánh sáng và vật liệu.
- React Best Practices hướng dẫn tách route, dịch vụ và xử lý request bất đồng bộ. Web Design Guidelines được dùng để rà tiêu đề, focus, radio, điều khiển mô hình, biểu đồ và phản hồi trạng thái.

## Kiểm thử

Chạy `npm run lint`, `npm test`, `npm run build`. Với frontend đang chạy, dùng `node tests/browser.mjs` để chạy Playwright. Các ảnh được ghi vào `artifacts/`.

Bộ kiểm thử API dùng máy chủ HTTP cục bộ và phản hồi mô phỏng để xác minh schema, timeout, lỗi, hạn mức và tình huống không cấu hình khóa. Bài kiểm thử trình duyệt kiểm tra cả luồng đồng ý, từ chối ngầm bằng cách không gửi, hủy và kết quả mô phỏng. Kết nối với dịch vụ Google thật cần khóa hợp lệ và được xác minh riêng khi cấu hình.

Xem kết quả bản năm tình huống trong [báo cáo logic và Gemini](../AI_SMART_LOGIC_AND_GEMINI_FIX_REPORT.md). Chạy `node tests/mirror-live.mjs` để kiểm tra hai hồ sơ thật đã đồng ý phân tích với Gemini.
