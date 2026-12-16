# Áp dụng Agent Skills

| Skill đã đọc | Hướng dẫn áp dụng và vị trí |
| --- | --- |
| frontend-design | Bố cục hero bất đối xứng, điểm nhìn rõ, màu cobalt và typography tiếng Việt trong `Home.tsx`, `site.css`. |
| ui-ux-pro-max | Thiết kế màu, focus và trạng thái, khảo sát tuần tự. Đã xác minh workflow tra catalog, sinh token và preview ở giai đoạn môi trường. |
| gsap-core | Tween transform, ease, `matchMedia()` cho chuyển động giảm trong `HomeEffects.tsx`. |
| gsap-frameworks | Đối chiếu phạm vi. Dự án dùng React nên áp dụng gsap-react thay cho tích hợp Vue/Svelte. |
| gsap-performance | Reveal ít thuộc tính, điều khiển ngoài màn hình và giảm độ phức tạp cảnh. |
| gsap-plugins | Đăng ký plugin cần dùng. Không thêm plugin không liên quan. |
| gsap-react | Scope và cleanup bằng `useGSAP`, với tween `quickTo` được tạo trong context của media query ở `HomeEffects.tsx`. |
| gsap-scrolltrigger | Reveal theo viewport, một lần cho mỗi mục. |
| gsap-timeline | Điều phối dòng chữ và CTA trong timeline hero. |
| gsap-utils | Duyệt các điểm reveal bằng `gsap.utils.toArray`. |
| banner-design | Một điểm nhấn thị giác, vùng an toàn cho chữ và tỷ lệ ảnh hero. |
| brand | Wordmark, biểu tượng vòng lặp và hệ giọng tiếng Việt. |
| design | Art direction của Khối tư duy, ảnh đời sống và phân cảnh. Workflow logo bằng API ngoài không được dùng. |
| design-system | Biến CSS tập trung, màu ngữ nghĩa và trạng thái tương tác. |
| slides | Tham khảo cách cô đọng nội dung thành từng cảnh. Không có đầu ra slide trong phạm vi website. |
| ui-styling | Responsive, nút, dialog và biểu mẫu. Chọn HTML gốc và CSS riêng cho nhận diện. |
| threejs | Geometry thủ tục, chất liệu, studio light, DPR, kết xuất WebGL và ảnh dự phòng. |
| vercel-react-best-practices | Tải route và cảnh nặng theo nhu cầu, tách dịch vụ khỏi UI, cập nhật scene bằng ref. Đối chiếu quy tắc lazy loading và render. |
| web-design-guidelines | Đối chiếu `references/command.md` cho nhãn, focus, trạng thái, kích thước điểm bấm và reduced motion. |

Đã dùng thêm ImageGen cho poster và hướng dẫn Sites cho quy trình chạy trực tiếp trong workspace. Vite, React Router và đường dẫn cục bộ được ưu tiên theo yêu cầu triển khai. Không cài lại skill trong `.agents/skills/`.
