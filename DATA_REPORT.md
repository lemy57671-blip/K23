# Ngân hàng câu hỏi AI hay con người?

Cập nhật ngày **01/12/2026**. Ngân hàng hiện có **120 câu**.

| Loại | Do AI tạo | Do con người tạo | Tổng |
| --- | ---: | ---: | ---: |
| Hình ảnh | 30 | 30 | 60 |
| Văn bản tiếng Việt | 30 | 30 | 60 |
| **Tổng** | **60** | **60** | **120** |

## Hình ảnh và quyền sử dụng

| Nguồn | Nhãn | Số lượng | Quyền sử dụng và cách đối chiếu |
| --- | --- | ---: | --- |
| [DiffusionDB 2M](https://huggingface.co/datasets/poloclub/diffusiondb/tree/fb620fbe49fa4420e0734bd9c0df11f51176b61f/images) | AI | 29 | CC0 1.0. Mỗi bản ghi lưu liên kết shard tại commit cố định, UUID tệp ảnh và seed từ metadata sinh ảnh Stable Diffusion. |
| [ImageGen cho AI SMART](docs/DATA_GUIDE.md#ngân-hàng-trò-chơi) | AI | 1 | Dùng theo [Điều khoản OpenAI](https://openai.com/policies/terms-of-use/). Có mô tả tạo và prompt gốc. |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Featured_photographs_in_the_public_domain) | Con người | 29 | 17 ảnh phạm vi công cộng, 11 ảnh CC0 và 1 ảnh CC BY-SA 4.0. Mỗi mục có tác giả hoặc cơ quan nguồn và trang ảnh. |
| [NASA, Apollo 17](https://images.nasa.gov/details/as17-148-22727) | Con người | 1 | Ảnh năm 1972, mã AS17-148-22727. Áp dụng [hướng dẫn ảnh và truyền thông NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/). |

Nguồn gốc của mẫu ảnh con người được kiểm tra bằng trường tác giả, ngày hoặc hồ sơ lưu trữ và giấy phép của tệp. Nguồn gốc của mẫu AI được kiểm tra bằng metadata của bộ dữ liệu. Đã xem bảng ảnh thu nhỏ trước khi chọn. Các mẫu mờ, quá giống nhau hoặc thiếu phù hợp không được đưa vào bộ cuối cùng. Hai nhóm đều có chân dung, động vật, phong cảnh thiên nhiên, kiến trúc, ẩm thực, thời trang, đồ vật và đời sống thường ngày.

60 ảnh WebP trong `public/images/challenges/` chiếm khoảng **6,12 MB**. Tệp lớn nhất khoảng **257 kB**. Các ảnh chuyển đổi có cạnh dài tối đa 840 px, riêng ảnh ImageGen dùng lại bản WebP có sẵn. Trình chơi đọc tất cả ảnh từ website AI SMART. Liên kết bên ngoài dùng để đối chiếu sau khi trả lời.

Ảnh [Eggs in basket 2020 G1](https://commons.wikimedia.org/wiki/File:Eggs_in_basket_2020_G1.jpg) của **George Chernilevsky** được giảm kích thước và chuyển sang WebP. Bản chuyển đổi giữ [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Văn bản và quyền sử dụng

- **30 đoạn do Codex tạo** riêng cho AI SMART. Các đoạn dài 34–60 đơn vị tách bằng khoảng trắng có chứa chữ, trung bình 52. Nội dung gồm miêu tả, cảm xúc, thơ, truyện, nghị luận, thư, bài đăng, email, giới thiệu đồ dùng và đời sống sinh viên. [Điều khoản OpenAI](https://openai.com/policies/terms-of-use/)
- **30 đoạn do con người viết** lấy từ các tác phẩm hoặc ấn phẩm lịch sử có tên tác giả và bản chép Wikisource truy vết được. Các đoạn dài 37–111 đơn vị, trung bình 60. Tác giả gồm Nguyễn Du, Nguyễn Khuyến, Phạm Duy Tốn, Nguyễn Bá Học, Phan Khôi, Phan Bội Châu, Phan Kế Bính, Trần Trọng Kim và Nguyễn Văn Ngọc. Tác phẩm gốc thuộc phạm vi công cộng. Phần đóng góp biên tập của bản chép vẫn được ghi công và giữ CC BY-SA 4.0 nếu áp dụng. [Thẻ bản quyền Wikisource](https://vi.wikisource.org/wiki/Tr%E1%BB%A3_gi%C3%BAp%3ATh%E1%BA%BB_b%E1%BA%A3n_quy%E1%BB%81n) · [Phạm Duy Tốn](https://vi.wikisource.org/wiki/T%C3%A1c_gia:Ph%E1%BA%A1m_Duy_T%E1%BB%91n) · [Luân lý giáo khoa thư, 1925](https://vi.wikisource.org/wiki/M%E1%BB%A5c_l%E1%BB%A5c:Luan_ly_giao_khoa_thu_-_So_dang.pdf)
- Đã đối chiếu từng trích đoạn với phiên bản Wikisource được ghi trong bản ghi. Khi trích, chỉ chuẩn hóa khoảng trắng và bỏ dấu mốc biên tập. Giải thích đáp án dựa trên quy trình tạo hoặc nguồn xuất bản.

## Lấy câu và kiểm tra

Mỗi chế độ lấy 10 câu từ cùng một ngân hàng. Tổng hợp lấy 5 ảnh và 5 đoạn văn, sau đó xáo trộn. Cả ba chế độ dùng 5 đáp án AI và 5 đáp án con người với bộ dữ liệu hiện tại. Danh sách ID của lượt gần nhất lưu trong LocalStorage để ưu tiên câu mới khi chơi lại. Các ID cũ được giữ để đọc kết quả đã lưu.

Bộ kiểm tra dữ liệu đối chiếu số lượng theo loại và nhãn, ID, nội dung văn bản, metadata, đường dẫn và hash của ảnh. Bộ kiểm tra trình duyệt giải mã toàn bộ ảnh WebP, chơi hết ba chế độ, kiểm tra điểm và đối chiếu việc tránh lặp giữa các lượt.

## Phần còn thiếu

Đã đạt đủ bốn nhóm 30 mẫu. Kho văn bản con người vẫn thiên về văn học Quốc ngữ lịch sử. Chưa có email, bài đăng mạng xã hội hoặc bài viết đời sống sinh viên đương đại của con người có quyền sử dụng được xác minh. Một số thể loại hiện đại mới có ở nhóm AI, nên văn phong và thời kỳ vẫn có thể gợi ý đáp án.
