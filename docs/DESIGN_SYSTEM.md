# Hệ thống thiết kế

| Vai trò | Giá trị |
| --- | --- |
| Nền chính | #F5F4EF |
| Nền phụ | #FFFFFF |
| Chữ chính | #171717 |
| Chữ phụ | #595956 |
| Cobalt / cobalt tương tác | #2848EF / #1B34C8 |
| Xanh nhạt / xanh chanh | #DDE5FF / #D8EBAC |
| Viền | #DDDDD6 |
| Thành công / lỗi | #21854A / #B93434 |

Manrope variable được lưu cục bộ, có tập ký tự tiếng Việt và fallback của hệ thống. Tiêu đề dùng chữ đậm sát, line-height mở đủ chỗ cho dấu. Cỡ chữ, khoảng cách section và biên trang co giãn bằng `clamp()`.

Bố cục desktop có trạm dùng lưới 12 cột, ảnh cuộn ngang có điều khiển và một vùng 3D độc lập. Ở màn hình hẹp, hero, footer và nội dung chuyển sang bố cục một cột khi cần. Khung cuộn ảnh là vùng tràn ngang chủ đích.

Màu phản hồi luôn có nhãn bằng chữ. Dùng nút và liên kết HTML có ngữ nghĩa, radio/checkbox gốc, focus-visible, dialog gốc, điều hướng bỏ qua header và giảm chuyển động theo hệ điều hành.
