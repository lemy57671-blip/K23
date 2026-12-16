# Cấu trúc website

| Route | Trải nghiệm |
| --- | --- |
| / | Hero tự đánh giá, gallery, bốn trạm, giới thiệu AI DRIVE và tuyên ngôn |
| /danh-gia | Mở đầu The Mirror |
| /danh-gia/bat-dau | Mười tình huống trong cùng không gian The Mirror |
| /danh-gia/ket-qua | Điểm tự đánh giá, năm vòng cung và giải pháp cá nhân |
| /kham-pha-ai | Mô phỏng huấn luyện, thư viện công cụ và lợi ích/giới hạn |
| /ai-co-trach-nhiem | Tình huống, kiểm chứng, cam kết |
| /ai-co-trach-nhiem/tinh-huong/:id | Phản hồi theo lựa chọn |
| /ai-drive | Mở đầu, năm ngã rẽ, phản hồi và ôn lại câu sai trong cùng trải nghiệm 3D |
| /ai-hay-con-nguoi và đường dẫn con | Chuyển hướng tới /ai-drive |
| /khao-sat và đường dẫn con | Chuyển hướng tới /danh-gia |
| Đường dẫn khác | 404 và liên kết về trang chủ |

`App.tsx` định tuyến và tải các trạm theo yêu cầu. Layout chứa điều hướng và footer. `src/data/` giữ nội dung và mô tả dữ liệu. `src/features/` giữ logic và giao diện theo trạm. `src/services/` là điểm tích hợp thay thế cho lưu trữ trình duyệt.
