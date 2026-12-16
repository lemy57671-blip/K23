# Nguồn và cách bổ sung dữ liệu

## Ngân hàng AI DRIVE

Sửa `src/features/ai-drive/questions.ts`. Mỗi tình huống có ID ổn định, nhóm, bài học tóm tắt và một `lessonId` dẫn tới bài học thật. Mỗi phương án có nội dung đầy đủ, nhãn ngắn trên biển và lời giải riêng. Giữ ID khi chỉnh câu chữ để báo cáo và kiểm thử còn tham chiếu được. Thứ tự ba phương án được xáo trộn khi khởi hành.

Đối chiếu câu mới với nội dung thật trong Khám phá AI, AI có trách nhiệm và thông điệp liên quan trên trang chủ. Kiểm tra chỉ có một cách xử lý phù hợp nhất trong bối cảnh đã cho. Người chơi ôn lại câu sai ngay trong trò chơi. Xem [bảng đối chiếu câu và bài học](../AI_DRIVE_QUESTION_MAPPING.md).

## Hồ sơ lưu trữ của trò chơi nhận diện nguồn gốc

Sửa `src/data/questions.ts`. Mỗi mẫu có ID bền vững, loại `image` hoặc `text`, nội dung hoặc mô tả, nhãn nguồn gốc, giải thích, nguồn và bằng chứng về xuất xứ. Mẫu hình ảnh cần đường dẫn tệp cục bộ. Kèm điều khoản sử dụng khi có. Giữ ID khác nhau, ghi rõ quyền phân phối và kiểm tra tệp trên mobile. Nội dung có sẵn gồm văn bản tổng hợp được tạo trong phiên phát triển, hai đoạn Truyện Kiều, ảnh NASA và ảnh ImageGen. [Truyện Kiều](https://vi.wikisource.org/wiki/Truyện_Kiều) · [Ảnh Apollo 17](https://images.nasa.gov/details/as17-148-22727) · [Quy định ảnh NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/)
Ngân hàng mở rộng được tổng hợp tại `src/data/challenges/bank.ts`. Thêm ảnh mới cùng metadata vào `src/data/challenges/images.ts`, lưu WebP trong `public/images/challenges/`. Văn bản bổ sung nằm trong `ai-text.ts` và `human-text.ts`. Mỗi bản ghi cần chủ đề, nguồn gốc và quyền sử dụng. Xem [báo cáo dữ liệu](../DATA_REPORT.md) để biết tác giả, nguồn và giấy phép.

Ảnh `public/images/thinking-object.webp` tạo bằng công cụ ImageGen tích hợp, sau đó mã hóa WebP. Prompt gốc:

> Studio product photograph, square composition on TRANSPARENT background, for original AI SMART university design exhibition. An assemblage of two intertwined very thick inflated ceramic oval loops, one saturated Yves Klein cobalt blue, one light ivory, tilted diagonally and elegantly interlocked, plus one small pale-lime shiny sphere orbiting near upper right. Like tactile soft designer toys / beautiful sophisticated contemporary ceramic sculpture. Hero product art, centered, ample transparent padding, cropped nothing, realistic bright studio lighting with soft ambient occlusion, polished cobalt and matte ivory, defined silhouettes, no pedestal, no text, no letters, no logos, no graphic overlays.

## Ảnh minh họa và font

Ảnh gallery lưu WebP và dùng làm minh họa hoạt động đời thường. [Học tập](https://images.unsplash.com/photo-1523240795612-9a054b0db644) · [Sáng tạo](https://images.unsplash.com/photo-1513364776144-60967b0f800f) · [Giao tiếp](https://images.unsplash.com/photo-1522071820081-009f0129c71c) · [Công việc](https://images.unsplash.com/photo-1498050108023-c5249f4df085) · [Cuộc sống](https://images.unsplash.com/photo-1516321318423-f06f85e504b3) · [Giấy phép Unsplash](https://unsplash.com/license)

Font Manrope dùng giấy phép SIL OFL đi kèm trong `public/fonts/OFL.txt`. [Mã nguồn font](https://github.com/google/fonts/tree/main/ofl/manrope)

## Khảo sát

`src/data/survey.ts` mô tả câu hỏi và kiểm tra kiểu câu trả lời. `src/services/survey.ts` lưu bản nháp và kết quả mới nhất riêng. Đổi schema cần xem xét version của khóa LocalStorage. Biểu đồ hiện tại chỉ tóm tắt câu trả lời cá nhân. Khi có hệ thu thập trực tuyến, bổ sung dữ liệu tổng hợp từ nguồn riêng và quyết định lại thông báo đồng ý/ẩn danh.
