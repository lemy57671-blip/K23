# AI SMART · Cập nhật logic năm câu và Gemini

## The Mirror

- Ngân hàng giữ đủ 10 tình huống và 50 phương án. Mỗi lượt chọn một câu ngẫu nhiên cho từng nhóm theo thứ tự nhóm gốc và xáo trộn phương án. Thứ tự được lưu trong phiên v2 và giữ ổn định khi đổi kích thước, quay lại hoặc tải trang. Làm lại có ID mới, hủy yêu cầu đang chờ và tạo bộ câu khác lượt trước. Phiên mười câu cũ không được quy đổi sang thang điểm mới.
- Tổng điểm là tổng điểm năm phương án đã chọn, tối đa `5 × 4 = 20`. Tỷ lệ chung là `tổng × 100 / 20`. Mỗi nhóm có một câu và tỷ lệ là `điểm nhóm × 100 / 4`. Các ngưỡng cũ áp dụng theo tỷ lệ, gồm 0–25%, trên 25–50%, trên 50–75% và trên 75–100%. Chỉ số mang tính tham khảo.
- Bỏ đoạn nhận xét dưới tỷ lệ, đoạn nhận xét mở đầu trong phần thói quen và lời khuyên kết chung. Khu vực ghi chú giữ hai mục Điểm mạnh của bạn và Điều bạn cần chú ý. Khu vực Giải pháp dành riêng cho bạn vẫn hiển thị hành động, lý do và ví dụ. Các liên kết cuối trang lấy từ điều hướng cục bộ.
- Cả ba phần dùng dữ liệu đã xác thực từ phản hồi Gemini khi thành công. Từ chối phân tích hoặc gặp lỗi thì dùng gợi ý theo quy tắc theo hồ sơ hiện tại. Gợi ý về cảm xúc xử lý cục bộ và có tiêu đề riêng khi đi cùng nội dung AI.

## AI DRIVE

- Mỗi lượt chọn ngẫu nhiên năm trong sáu nhóm kiến thức, lấy một câu mỗi nhóm rồi xáo trộn thứ tự nhóm và vị trí ba đáp án. Trong cùng phiên mở trò chơi, nhóm bị bỏ qua luân phiên qua đủ sáu nhóm trước khi bắt đầu vòng mới. Lượt mới ưu tiên câu chưa xuất hiện ở lượt ngay trước. Ngân hàng vẫn gồm 48 câu.
- Mỗi đáp án phù hợp được 100 điểm, tối đa `5 × 100 = 500`. Tỷ lệ chính xác là `số câu đúng × 100 / 5`. Lượt kết thúc sau phản hồi của câu thứ năm. Dữ liệu HUD, hình học đường đua và đích dùng cấu hình số trạm chung.
- Bản cập nhật dùng lại CSS, thiết kế HUD, Canvas, camera và timeline hiện tại. Các nhánh nhận thưởng, mắc bùn, cứu hộ, giải thích và chơi lại chạy trên cùng bộ trạng thái.

## Chẩn đoán và khắc phục Gemini

- API cùng origin tại `POST /api/assessment/analyze` tiếp nhận yêu cầu nhưng tiến trình Vite cũ trên cổng 5173 trả `HTTP 502` với mã `network`. Log cùng request ID `5cc2c814-5e10-4916-8a3e-3a58866b74ea` xác nhận mã kết nối `EACCES`. Lỗi xảy ra trước khi nhận trạng thái HTTP từ Google, trong khi cùng máy gọi được metadata từ tiến trình có quyền kết nối HTTPS.
- Đã thay tiến trình Vite cũ bằng tiến trình chạy đúng workspace trên cổng 5173. Khóa hiện có truy xuất được metadata của `gemini-3.5-flash-lite` và xác nhận phương thức `generateContent`. Tiếp tục dùng model này và Google Gen AI SDK `3.6.1`. [Tài liệu Gemini API](https://ai.google.dev/gemini-api/docs) · [Chẩn đoán lỗi Gemini](https://ai.google.dev/gemini-api/docs/troubleshooting)
- Một phản hồi thật bị chặn vì gắn nội dung cần chú ý với nhóm chưa đủ căn cứ. Structured output nay giới hạn các Dimension ID cho điểm mạnh và điểm cần chú ý theo hồ sơ. Backend kiểm tra Zod, ba nhóm trường bắt buộc, căn cứ, đủ dấu tiếng Việt ở đa số tên giải pháp, các tín hiệu cấm và nhóm ưu tiên. Một lỗi tạm thời hoặc sai lệch có thể sửa được sẽ được thử lại tối đa một lần trong cùng hạn chờ. Nút Thử lại phân tích gửi yêu cầu mới. [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)

## Dữ liệu và hiển thị

- Trình duyệt chỉ POST sau khi người dùng đồng ý. Payload gồm cờ đồng ý, ngôn ngữ, bốn điểm nhóm 0–4 cho tư duy độc lập, học tập và công việc, kiểm chứng và tự kiểm soát, cùng tối đa hai mã chủ đề thực hành. Máy chủ gửi đi các chỉ số nhóm đã chuẩn hóa và chủ đề trung tính. Câu trả lời gốc, điểm cảm xúc, tổng điểm, mức phân loại, ID lượt và dữ liệu định danh ở lại trên thiết bị.
- Response chỉ có `strengths`, `areasForImprovement` và `recommendations`. Hai mảng đầu có tối đa ba mục với `title`, `description` và `relatedDimensionIds`. Mảng giải pháp có từ ba đến năm mục với `title`, `reason`, `action`, `example` và `relatedDimensionIds`.
- Kết quả từng lượt chỉ nằm trong state của màn hình. Máy chủ gửi `Cache-Control: no-store`. Trình duyệt hủy request khi rời kết quả và bỏ phản hồi cũ. Giao diện báo trạng thái AI hoặc gợi ý theo quy tắc bằng tiếng Việt. Tên bên xử lý vẫn có trong mục quyền riêng tư.

## Hồ sơ kiểm thử

| Hồ sơ | Tư duy độc lập | Học tập và công việc | Cảm xúc cục bộ | Kiểm chứng | Tự kiểm soát | Tổng |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 4 | 2 | 3 | 0 | 1 | 10/20 |
| B | 0 | 2 | 3 | 4 | 1 | 10/20 |

Cả hai hồ sơ đạt 50%. Hồ sơ A cần luyện cách tự phác thảo hoặc so sánh ý tưởng. Hồ sơ B cần luyện đối chiếu nguồn hoặc tự giải thích trước khi áp dụng. Playwright đọc ba trường từ phản hồi thật và so với nội dung hiển thị, kiểm tra tổng điểm và điểm từng nhóm giữ nguyên. Kiểm thử nút thử lại mô phỏng lỗi đầu tiên, sau đó dùng đúng endpoint Gemini cho lần thử lại.

## Kết quả và giới hạn

- Hai lượt qua cổng 5173 đều nhận HTTP 200 từ luồng Gemini thật. Mỗi lượt hiển thị hai điểm mạnh và một điều cần chú ý. Giải pháp đầu của A là “Tự phác thảo ý tưởng”, còn của B là “Đối chiếu nguồn thông tin”. [Log đã lọc](artifacts/mirror-five-main-live.log) · [Ảnh Chrome](artifacts/mirror-gemini-live-390.png)
- TypeScript, ESLint, production build và 21 kiểm thử Node.js đạt. Bài kiểm thử bao phủ mọi tổng điểm 0–20 và các ngưỡng, 32 cách chọn bộ câu The Mirror, 320 lượt AI DRIVE, điểm 0–500, schema và lỗi mạng được rút gọn. Quét bundle sau build không tìm thấy khóa đã cấu hình. [Log kiểm thử](artifacts/logic-five-unit.log) · [Log build](artifacts/logic-five-build.log)
- Hồi quy Chrome đạt ở 1920, 1440, 1366, 1024, 768, 390 và 360 px. AI DRIVE hoàn thành đúng năm trạm ở các lượt 300 điểm WebGL, 0 điểm reduced motion và 500 điểm 2D. Lượt 2D đúng cả năm nhận đủ 20 xu. Trình duyệt cũng kiểm tra cảm ứng, cứu hộ, phản hồi, lái lại, giữ Canvas và khôi phục thứ tự câu The Mirror sau khi tải lại. [Kết quả 300/500](artifacts/drive-results-1440.png) · [Log Chrome](artifacts/logic-five-browser-complete.log)
- Nếu Google tiếp tục lỗi kết nối, giới hạn quota hoặc trả nội dung ngoài schema sau lần thử lại, trang hiển thị gợi ý theo quy tắc. Build vẫn cảnh báo kích thước gói 3D dùng chung.

## Tệp cập nhật

- The Mirror gồm `questions.ts`, `session.ts`, `scoring.ts`, `Assessment.tsx`, `AssessmentIntro.tsx`, `AssessmentQuestion.tsx`, `AssessmentResult.tsx`, `analysisSchema.ts`, `behaviorTopics.ts`, `fallback.ts`, `AnalysisConsent.tsx` và `useAnalysis.ts` trong `src/features/assessment/`.
- AI DRIVE gồm `src/features/ai-drive/config.ts`, `game.ts` và `DriveExperience.tsx`. Tóm tắt số câu ở trang chủ nằm trong `src/pages/Home.tsx`.
- Tích hợp xử lý tại `server/analyze.ts` và `server/analysisFault.ts`. Kiểm thử ở `tests/assessment.test.ts`, `tests/assessmentFixtures.ts`, `tests/logic.test.ts`, `tests/browser.mjs` và `tests/mirror-live.mjs`.
- Tài liệu cập nhật gồm `README.md`, `docs/ASSESSMENT.md`, `docs/WEBSITE_STRUCTURE.md`, `AI_DRIVE_IMPLEMENTATION_REPORT.md` và `AI_DRIVE_QUESTION_MAPPING.md`.
