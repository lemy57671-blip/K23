# The Mirror · Sửa API và phân tích cá nhân hóa

## Nguyên nhân đã tái hiện

Trước khi sửa, Vite chuyển `POST /api/assessment/analyze` sang `127.0.0.1:8787`. Không có tiến trình lắng nghe tại cổng này. Log Vite ghi `ECONNREFUSED`, trình duyệt nhận HTTP 500 và chuyển sang gợi ý cục bộ. Đây là lỗi xảy ra trước khi gọi Google.

Workspace ban đầu chỉ có `.env.example` với khóa mẫu `your_api_key`. Hai biến cấu hình Gemini chưa có trong môi trường của tiến trình. Khóa thật, nếu có, chỉ được đọc từ môi trường tiến trình, `server/.env` hoặc `.env` ở gốc theo thứ tự ưu tiên đó.

Mã cũ còn gom đa số lỗi nhà cung cấp, timeout và phản hồi sai vào trạng thái dự phòng chung. Đề xuất từ API chưa có ví dụ hoặc tham chiếu nhóm để kiểm tra. Gợi ý về cảm xúc và liên kết mặc định cũng có thể được trộn vào kết quả API.

## Luồng và dữ liệu

- Vite dev và preview gắn trực tiếp ứng dụng Express vào cùng origin. `npm start` vẫn phục vụ bản build và API cùng origin. `npm run dev:api` dùng để chẩn đoán API độc lập.
- Sau 10 câu, trình duyệt tính tổng 0–40, phần trăm và năm nhóm bằng bảng điểm hiện có. Chỉ khi người dùng đồng ý, trình duyệt mới gửi ngôn ngữ, xác nhận đồng ý, bốn điểm nhóm 0–8 và tối đa hai mã chủ đề trung tính.
- Máy chủ từ chối dữ liệu ngoài schema, chuẩn hóa bốn điểm nhóm và tra mã chủ đề thành tên kỹ năng. Chọn ưu tiên dựa trên nhóm và tình huống cụ thể. ID lượt, ID phương án, câu trả lời, điểm cảm xúc, tổng điểm, mức phân loại và dữ liệu định danh được giữ trên thiết bị.
- SDK `@google/genai` **3.6.1** gọi `generateContent` qua Gemini Developer API phiên bản `v1beta`. Model lấy từ `GEMINI_MODEL`. Lệnh `npm run check:gemini` kiểm tra metadata và khả năng gọi `generateContent` với khóa hiện có. [SDK Google Gen AI](https://github.com/googleapis/js-genai) · [API models](https://ai.google.dev/api/models)
- Structured output gồm nhận xét, tối đa ba điểm mạnh, tối đa ba điểm cần chú ý, ba đến năm giải pháp gồm lý do, hành động, ví dụ và nhóm liên quan, lời khuyên cuối và tối đa hai liên kết nội bộ. Zod kiểm tra kiểu, độ dài và giới hạn phần tử. Máy chủ kiểm tra thêm căn cứ của điểm mạnh/điểm cần chú ý, mức bao phủ nhóm ưu tiên, trường điểm ngoài schema và các mẫu nội dung chẩn đoán. [Structured outputs của Gemini](https://ai.google.dev/gemini-api/docs/structured-output)

## Trạng thái, quyền riêng tư và chẩn đoán

- Gợi ý theo quy tắc có sẵn ngay từ đầu và ưu tiên nhóm hoặc tình huống đáng chú ý. Sau khi đồng ý, giao diện hiển thị tiến trình thật và khóa nút gửi. Khi thành công, các phần phân tích lấy nội dung từ response của lượt hiện tại. Gợi ý cảm xúc được ghi riêng là nội dung cục bộ.
- Khi mất mạng, hết lượt, lỗi máy chủ, timeout hoặc dữ liệu trả về không hợp lệ, trang giữ gợi ý theo quy tắc và thông báo phù hợp. Nút thử lại gửi POST mới cho hồ sơ hiện tại và tuân theo `Retry-After` khi có. Với lỗi cấu hình cố định, tải lại trang sau khi sửa cấu hình và khởi động lại máy chủ.
- Mỗi bản nháp có ID phiên riêng. Đánh giá lại tạo ID mới và hủy yêu cầu cũ. Kết quả AI chỉ nằm trong state của trang kết quả. API gửi `Cache-Control: no-store`, không có cache theo điểm hoặc cache dùng chung.
- Có thể đối chiếu `X-Request-Id` ở DevTools Network với log backend. Log chỉ gồm mã lỗi, mã HTTP đã xử lý, trạng thái upstream khi có và thời gian phản hồi thành công. Log không ghi khóa, prompt, hồ sơ hoặc phản hồi thô.

| Trường hợp | Mã API |
| --- | --- |
| JSON đầu vào, consent, kiểu dữ liệu hoặc origin không hợp lệ | `invalid_request`, `content_type`, `origin` |
| Thiếu cấu hình, lỗi xác thực/quyền hoặc model không tồn tại | `configuration`, `credentials`, `model` |
| Giới hạn cục bộ hoặc quota upstream | `busy`, `quota` |
| Upstream trả 400, 500 hoặc 503 | `provider_request`, `provider_server`, `provider_unavailable` |
| Lỗi kết nối, quá thời gian hoặc lỗi nội bộ | `network`, `timeout`, `internal` |
| Rỗng, bị chặn, kết thúc sớm, lỗi parse hoặc sai schema | `empty`, `blocked`, `incomplete`, `json`, `schema` |

## So sánh hồ sơ kiểm thử

Hai lượt giả lập đều đạt **26/40, 65%**. Bảng chỉ dùng dữ liệu tổng hợp của fixture, không chứa dữ liệu người dùng.

| Hồ sơ | Tư duy độc lập | Học tập và công việc | Kiểm chứng | Tự kiểm soát | Ưu tiên |
| --- | ---: | ---: | ---: | ---: | --- |
| A | 8 | 8 | 2 | 2 | Tự phác thảo trước khi hỏi AI, đặt tiêu chí khi chọn ý tưởng |
| B | 2 | 6 | 8 | 4 | Đối chiếu tài liệu gốc, tự giải thích trước khi áp dụng |

Phân tích trên thiết bị cho hồ sơ A bắt đầu bằng “Tự phác thảo trước khi hỏi AI”. Với hồ sơ B, giải pháp đầu tiên là “Đối chiếu trước khi sử dụng”. Bài kiểm thử cũng xác nhận hai hồ sơ gửi hai bộ nhóm và chủ đề khác nhau dù tổng điểm bằng nhau.

## Kết quả kiểm thử

- **Endpoint cục bộ thật.** Chrome hoàn thành hai lượt 65%, xác nhận chưa có request trước khi đồng ý, kiểm tra payload tối giản và nhận HTTP 503 với mã `configuration`. Hai lượt cho giải pháp cục bộ đầu tiên khác nhau. Điểm nhóm giữ nguyên và trang không tràn ngang ở 390 px. Bản dev và bản production đều phục vụ trang với HTTP 200 và trả HTTP 503 cho API khi thiếu cấu hình. [Ảnh trên Chrome](artifacts/mirror-gemini-fallback-390.png) · [Log đã lọc](artifacts/mirror-gemini-fallback.log)
- **Phản hồi mô phỏng trong kiểm thử.** Chrome xác nhận HTTP 503 có nút thử lại, request thử lại cập nhật tất cả nội dung từ phản hồi hợp lệ, hủy phân tích, HTTP 429 khóa nút theo `Retry-After`, JSON sai không làm crash, và phản hồi cũ không ghi đè sau khi đánh giá lại. Các yêu cầu mô phỏng được chặn bởi Playwright, không đi đến Google. [Hồi quy The Mirror](artifacts/mirror-gemini-regression.log) · [Quota, JSON và yêu cầu cũ](artifacts/mirror-gemini-race.log)
- **Kiểm thử tự động.** TypeScript, ESLint, production build và 22 bài kiểm thử Node.js đạt. Các tình huống gồm hồ sơ thấp, trung bình, cao, cùng điểm khác hành vi, xác thực đầu vào, lỗi upstream, timeout, JSON/schema lỗi, nội dung bị chặn và thử lại một lần khi upstream trả 503 tạm thời. Kiểm tra bundle không thấy tên các biến chứa khóa Gemini. [Log kiểm thử](artifacts/mirror-gemini-unit.log)
- **Hồi quy toàn website.** Bộ kiểm thử Chrome hoàn tất trên bảy độ rộng từ 360 đến 1920 px, gồm The Mirror, các trang nội dung và AI DRIVE ở WebGL, 2D và giả lập cảm ứng. [Log hồi quy](artifacts/mirror-gemini-browser.log)
- **Google thật.** Sau khi có khóa, kiểm tra metadata xác nhận `gemini-3.8-flash` hỗ trợ tạo nội dung, nhưng yêu cầu sinh văn bản nhận HTTP 503 từ Google ngay cả với prompt tối giản. Đã đổi model cục bộ sang `gemini-3.5-flash-lite` sau khi xác minh model trả được JSON. Yêu cầu nhận HTTP 503 tạm thời được thử lại tối đa một lần trong cùng giới hạn thời gian. Máy khách vẫn nhận lỗi và dùng gợi ý theo quy tắc nếu dịch vụ tiếp tục gián đoạn. [Tài liệu model](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)
- **Hai lượt Gemini trực tiếp trên Chrome.** Cả hai lượt đạt `26/40` và API đều trả HTTP 200. Hồ sơ A nhận “Tự viết ý tưởng mở đầu”, còn hồ sơ B nhận “Kiểm chứng thông tin trước khi dùng”. Chrome xác nhận phân tích được hiển thị từ response thật, điểm chung và điểm từng nhóm giữ nguyên. [Log kết nối](artifacts/mirror-gemini-live.log) · [Ảnh kết quả](artifacts/mirror-gemini-live-390.png)

Để tái chạy kiểm thử hai lượt thật khi cấu hình đã lưu, khởi động lại máy chủ, chạy `npm run check:gemini`, rồi chạy `node tests/mirror-live.mjs`. Mặc định Playwright không chặn endpoint trong bài kiểm thử này. Chế độ `--expect-unconfigured` chỉ kiểm chứng lỗi thiếu cấu hình.

## Tệp thay đổi

- Cấu hình và endpoint nằm trong `vite.config.ts`, `server/index.ts`, `server/assessmentConfig.ts`, `server/app.ts`, `server/analysisFault.ts`, `server/analyze.ts`, `server/checkGemini.ts` và `package.json`.
- Thay đổi của The Mirror nằm trong `analysisSchema.ts`, `behaviorTopics.ts`, `fallback.ts`, `useAnalysis.ts`, `session.ts`, `Assessment.tsx`, `AssessmentResult.tsx`, `AnalysisConsent.tsx`, `assessment.css` và `mirrorStory.ts` trong `src/features/assessment/`.
- Kiểm thử và hướng dẫn nằm trong `tests/assessment.test.ts`, `tests/assessmentFixtures.ts`, `tests/browser.mjs`, `tests/mirror-live.mjs`, `README.md` và `docs/ASSESSMENT.md`.
