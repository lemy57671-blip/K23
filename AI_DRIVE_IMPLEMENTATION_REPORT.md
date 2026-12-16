# AI DRIVE

Phiên bản hiện tại có năm trạm và phản hồi ngay trong trò chơi. Báo cáo bên dưới ghi lại lần triển khai 3D ban đầu với sáu trạm. Xem [cách chọn câu và kiểm thử bản năm trạm](AI_SMART_LOGIC_AND_GEMINI_FIX_REPORT.md) và [bảng đối chiếu ngân hàng 48 câu](AI_DRIVE_QUESTION_MAPPING.md).

Mở [AI DRIVE](http://127.0.0.1:5173/ai-drive) khi Vite đang chạy. Từ trang chủ, dùng **Cầm lái ngay**. Nhấn A, W, D hoặc phím mũi tên tương ứng, chạm biển chỉ đường hoặc vuốt ngang. Xe chờ người chơi đọc tình huống. Sau khi có thao tác đầu tiên, xe tiến đến vạch và cho đổi làn trước khi qua cổng xác nhận.

## Phạm vi tích hợp

- `src/App.tsx`, `src/data/content.ts`, `src/components/Layout.tsx` và `index.html` dùng route, điều hướng và metadata AI DRIVE. URL cũ chuyển hướng đến `/ai-drive`.
- `src/pages/Home.tsx`, `src/styles/site.css` và `src/components/motion/HomeEffects.tsx` đưa ảnh xe lên trang chủ với chuyển động cuộn nhẹ. Trang chủ nạp ảnh WebP thay cho một renderer game bổ sung.
- `src/pages/Explore.tsx` và `src/features/responsible/Responsible.tsx` có CTA kế tiếp và các điểm đích cho liên kết ôn tập. Nhãn đề xuất liên quan trong kết quả The Mirror dẫn tới AI DRIVE.
- `src/features/assessment/AssessmentResult.tsx` giữ ánh xạ đích tương thích với ID gợi ý đã dùng. README và các tài liệu cấu trúc, dữ liệu, công nghệ đã được cập nhật. `tests/logic.test.ts` và `tests/browser.mjs` bao phủ AI Drive và các luồng hiện có.
- Giao diện máy Arcade, bộ chọn ba chế độ, màn đoán nguồn, điểm và luồng chia sẻ cũ được thay bằng xe, hành trình và kết quả kiến thức. Hồ sơ xuất xứ nguồn của ngân hàng cũ vẫn có thể tra trong `DATA_REPORT.md`.

## Kiến trúc

| Tệp trong `src/features/ai-drive/` | Vai trò |
| --- | --- |
| `DriveExperience.tsx` | HUD, biển chỉ đường, phím và chạm, phản hồi, tạm dừng và về đích |
| `game.ts` | Chọn câu, reducer có giới hạn trạng thái, ghi lựa chọn đầu tiên và tính điểm |
| `questions.ts` | Ngân hàng 48 tình huống, phương án, giải thích, bài học và liên kết nội bộ |
| `course.ts` | Đường cong cho phần chạy chính, đoạn đổi làn, ba nhánh, đường thưởng, đường bùn, đường cứu hộ và đích |
| `driveMotion.ts` | Timeline GSAP cho các giai đoạn, tạm dừng khi tab ẩn và điều phối camera với quãng đường |
| `DriveStage.tsx`, `DriveScene.tsx` | Canvas nạp theo yêu cầu, camera, môi trường, biển 3D, biểu tượng và đường đua 2D dự phòng |
| `SmartCar.tsx`, `Road.tsx` | Mô hình xe thủ tục, lưới mặt đường, vạch kẻ instanced và shader vệt sáng |
| `ArcadeProps.tsx`, `ObstacleScenery.tsx` | Trụ câu hỏi, đồng xu, hộp quà, rương, hố bùn, cần cẩu, vòi nước và particles |
| `DriveResults.tsx`, `drive.css` | Kết quả, ôn sáu bài học, bố cục và trạng thái responsive |

**Intro → starting → driving → approaching → decision → steering → committing → branch → feedback**. Cổng xác nhận ghi đáp án ở cuối `committing`. Câu đúng thu xu và huy hiệu rồi nhập làn. Câu sai vào `rescuing` sau khi đọc, với nút bỏ qua để nhập lại ngay. Ngã rẽ cuối kích hoạt **finishing → results**. Callback mang ID lượt, chỉ số trạm và pha hiện tại để chặn cập nhật trùng hoặc đến muộn.

## Xe, đường và camera

Smart Car được dựng từ các mặt cắt dọc nội suy thành thân xe và cabin. Hốc bánh dùng viền cong, vành có nan, đèn trước sau và cản kim loại riêng. Sơn dùng clearcoat và phản chiếu môi trường đèn studio procedural. Bánh quay theo độ dài quãng đường, trục trước phản ứng với hướng rẽ, thân xe nhún và nghiêng nhẹ. Ảnh `public/images/ai-drive.webp` được kết xuất từ mô hình cục bộ. Font Be Vietnam Pro dùng bản cục bộ có giấy phép trong `public/fonts/arcade/`.

Xe đi theo tham số quãng đường của CubicBezierCurve3, thêm độ lệch ngang ở đoạn đổi làn. Lưới đường được lấy mẫu theo đường cong với mép bevel, mặt cầu có cao độ và vạch kẻ instanced. Ba tuyến cùng vật liệu trước cổng. Sau khi xác nhận, tuyến đúng mở thanh chắn, cấp bốn đồng xu và mở nắp hộp quà. Tuyến sai hạ mặt đường, tạo bùn bắn và dùng hoạt ảnh điều khiển để xe lún, quay bánh tại chỗ, được móc cáp nhấc lên, đặt xuống và rửa sạch. Cổng về đích có rương thủ tục, ánh sáng shader và đồng xu đã thu được.

Camera nội suy từ góc sản phẩm sang góc bám đuôi, nâng khi có ba hướng, quay theo tiếp tuyến và trở lại bố cục trưng bày tại đích. Trên desktop, biển HTML được chiếu từ điểm neo trên nhánh. Trên điện thoại, ba biển nằm ở vùng chạm dễ tới. Cổng HUMAN CONTROL có chữ được vẽ vào texture cục bộ. Shader vệt sáng trượt theo UV đường đã chọn. Bóng tiếp xúc của xe dùng shader mềm. Biểu tượng sách, hội thoại, la bàn, kính lúp, khóa và vô lăng xuất hiện trong hành trình.

Một Canvas tồn tại cho cả lượt. R3F dùng demand rendering, ngừng yêu cầu khung hình liên tục khi cảnh ẩn. DPR giới hạn theo màn hình và giảm khi tốc độ khung hình thấp trong một khoảng đo. Môi trường phản chiếu dựng một lần. Khối kiến trúc, cây, dấu đường, xu và cụm particles dùng instancing. WebGL và 2D dùng chung logic. Reduced motion dùng cảnh 2D và rút ngắn chuyển động, với thời gian đổi làn giữ nguyên.

## Ngân hàng và điểm

Mỗi lượt lấy một tình huống từ mỗi nhóm. Thứ tự nhóm và hướng đi được xáo trộn; mỗi vị trí giữ hai đáp án phù hợp trong sáu câu. Hệ thống ưu tiên câu khác khi lái lại. Mỗi lựa chọn có một giải thích riêng. Nội dung dựa vào bài học hiện có, gồm cách hệ thống AI hoạt động, cách chọn công cụ, tự suy nghĩ, kiểm chứng, giảm dữ liệu chia sẻ và chịu trách nhiệm. Phần công cụ tập trung vào ứng dụng được mô tả trong bài học hiện có.

Mỗi lựa chọn phù hợp đã qua cổng nhận 100 điểm, tối đa 600. Tỷ lệ chính xác bằng số lựa chọn phù hợp chia cho sáu rồi nhân 100 và làm tròn khi hiển thị. Xu được thu tự động trên nhánh phù hợp và dùng để minh họa phần thưởng. Số xu, tốc độ lái và thời gian đọc nằm ngoài công thức tính điểm.

### Ánh xạ ID tình huống → bài học

| ID tình huống | ID bài học trong `lessons` |
| --- | --- |
| `understand-01`, `understand-02`, `understand-04`, `understand-07` | `flow` |
| `understand-03`, `understand-05` | `limits` |
| `understand-06`, `understand-08` | `basics` |
| `effective-01`, `effective-04`, `effective-05`, `effective-07`, `effective-08` | `uses` |
| `effective-02`, `effective-03`, `effective-06` | `tools` |
| `independent-01`, `independent-04`, `independent-08` | `dependence` |
| `independent-02` | `study` |
| `independent-03`, `independent-05`, `independent-07` | `uses` |
| `independent-06` | `limits` |
| `verify-01`, `verify-03`, `verify-08` | `verification` |
| `verify-02`, `verify-04`, `verify-06` | `checkSteps` |
| `verify-05` | `voice` |
| `verify-07` | `tools` |
| `privacy-01`, `privacy-02`, `privacy-04`, `privacy-05`, `privacy-06`, `privacy-08` | `privacy` |
| `privacy-03` | `tools` |
| `privacy-07` | `limits` |
| `ethics-01`, `ethics-04`, `ethics-06` | `rights` |
| `ethics-02`, `ethics-07` | `study` |
| `ethics-03`, `ethics-05`, `ethics-08` | `team` |

## Agent Skills và nguồn định hướng

- Frontend Design và UI UX Pro Max hướng dẫn bố cục triển lãm bất đối xứng, biển đường đồng màu, vùng chạm và mức độ tương phản.
- GSAP Core, Timeline, React, ScrollTrigger và Performance hướng dẫn dàn cảnh, scoping, đồng bộ camera, cleanup và hiệu ứng cuộn.
- Three.js hướng dẫn hình học, ánh sáng studio, đường cong, shader, vật liệu vật lý và render loop. React Best Practices hướng dẫn lazy-load, tách trạng thái và hạ tầng cảnh.
- Web Design Guidelines được dùng để kiểm tra bàn phím, nhãn, focus, bố cục hẹp và phản hồi trạng thái.
- Tham chiếu chất lượng theo bốn studio. Hình học, code, chữ trên cổng và ảnh xe do dự án dựng. [Bruno Simon](https://bruno-simon.com/) · [ToyFight](https://toyfight.co/) · [Lusion](https://lusion.co/) · [Active Theory](https://activetheory.net/)

## Kiểm thử

- `npm run build` hoàn tất kiểm tra TypeScript và tạo bản production. `npm run lint` hoàn tất. `npm test` qua 17/17, bao gồm ngân hàng câu hỏi, tính điểm, lần chọn đầu tiên, callback cũ, khởi tạo lượt mới và tính liên tục hình học của các điểm nối.
- `public/images/ai-drive.webp` được Chrome giải mã, tải từ máy chủ cục bộ và có dung lượng 37.008 byte. Canvas WebGL được kiểm tra bằng cách chụp các khung hình đang chạy và so sánh hình ảnh, đồng thời kiểm tra định danh của Canvas qua các trạng thái.
- `tests/browser.mjs` chạy hết bộ kiểm thử trên Chrome. Lượt desktop chọn xen kẽ, đạt 300 điểm và 12 xu. Kịch bản kiểm tra đi vào từ trang chủ, đổi làn trước vạch, khóa lựa chọn khi qua cổng, nhấn lặp, double click, tạm dừng, ẩn tab, cứu hộ đầy đủ, bỏ qua cứu hộ, đổi kích thước, lái lại, thoát giữa hoạt ảnh và kiểm tra 13 liên kết bài học. Lượt mobile và lượt tắt WebGL đều đạt 600 điểm và 24 xu. Lượt reduced motion chọn sai cả sáu và vẫn tới được kết quả. Hồi quy trang chủ, Khám phá AI, AI có trách nhiệm và The Mirror qua kiểm tra lỗi JavaScript và yêu cầu nội bộ.
- Responsive được kiểm tra ở các chiều rộng 1920, 1440, 1366, 768, 390 và 360 px. Góc nhìn khi dừng ở ngã rẽ trên mobile được mở rộng sau khi xem ảnh để thấy rõ ba nhánh. Sau tinh chỉnh, Playwright chạy lại trọn lượt WebGL bằng touch ở 390 px, từ mở đầu đến kết quả 6/6.
- Sau khi chỉnh góc mở rương, Chrome chạy lại trọn lượt WebGL ở 390 px, giữ cùng Canvas qua kết quả 600 điểm và 24 xu. Kiểm tra riêng xác nhận tạm dừng giữ nguyên thời gian đổi làn và nút thoát trên HUD đặt lại lượt. Kiểm tra HUD với số chữ số tối đa ở 360, 390 và 430 px xác nhận cả hai nút đều nằm trọn trong màn hình và rộng 44 px.
- Chrome Headless mô phỏng mất WebGL 2 giữa lượt bằng `WEBGL_lose_context`. Ở cả 1440 px và 390 px, cảnh chuyển sang 2D tại đúng ngã rẽ và nhận lựa chọn để tiếp tục tới phản hồi kiến thức.
- Với bản có đường thưởng và hố bùn, phép thử trên Chrome ở 390 × 850 dùng thao tác vuốt rồi chạm để đổi làn, thu đủ 4 xu và 100 điểm, sau đó tiếp tục đến trạm mới qua 2D khi mất WebGL. Mẫu `requestAnimationFrame` khoảng 1,5 giây trong nhánh thưởng đạt 60 FPS trên Intel Graphics qua ANGLE/D3D11. Phép đo dùng mô phỏng kích thước điện thoại trên máy Windows.

### Đo hiệu năng bản 3D trước khi thêm chướng ngại

Chrome Headless trên Windows, ANGLE/D3D11 với Intel Graphics. Nhịp khung hình lấy bằng `requestAnimationFrame` trong đoạn xe đang chạy, với một mẫu khoảng 1,5 giây ở mỗi kích thước. Số đo 390 px dùng mô phỏng thiết bị trong Chrome desktop. Chưa đo trên điện thoại hoặc trình duyệt Safari thật.

| Viewport | DPR thực tế | Nhịp khung hình | Trung vị | P95 |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 1 | 60 FPS | 16,7 ms | 17,1 ms |
| 390 × 850 | 1 | 60 FPS | 16,7 ms | 17,1 ms |

### Cảnh quay và ảnh kiểm tra trên máy

- [Trang chủ](artifacts/drive-home-1440.png) · [Mở đầu](artifacts/drive-intro-1440.png) · [Cận cảnh xe](artifacts/drive-closeup-1440.png) · [Khởi hành](artifacts/drive-starting-1440.png)
- [Camera bám xe](artifacts/drive-driving-1440.png) · [Trụ kiến thức và ngã rẽ](artifacts/drive-junction-1440.png) · [Đường thưởng và xu](artifacts/drive-reward-coins-1440.png) · [Hố bùn](artifacts/drive-mud-1440.png) · [Cần cẩu cứu hộ](artifacts/drive-crane-1440.png) · [Phản hồi](artifacts/drive-feedback-1440.png)
- [Về đích](artifacts/drive-finish-1440.png) · [Kết quả](artifacts/drive-results-1440.png) · [Ôn kiến thức](artifacts/drive-review-1440.png)
- [Ngã rẽ mobile](artifacts/drive-mobile-junction-390.png) · [Phản hồi mobile](artifacts/drive-mobile-390.png) · [Kết quả khi rương đã mở trên mobile](artifacts/drive-mobile-results-390.png) · [Cảnh kết quả ở 1440 px](artifacts/drive-finale-wide.png)
- [Hộp quà mở](artifacts/drive-arcade-gift.png) · [Video Canvas WebGL](artifacts/drive-arcade-gameplay.webm), 1120 × 684 px, ghi xe đổi làn, thu xu, mắc bùn, được cứu hộ và nhập lại đường. Video ghi phần cảnh 3D và đã được Chrome giải mã thành các khung hình khác nhau.

## Phạm vi kỹ xảo

- Các khối đường ráp theo timeline. Xe theo đường cong với độ lệch ngang do người chơi điều khiển. Chuyển động bùn và dây cẩu dùng timeline và shader, thay cho mô phỏng vật lý chất lỏng. Nhánh thưởng dùng vệt sáng shader, các vật thể quay và hiệu ứng hạt procedural.
- Trên thiết bị hỗ trợ WebGL 2, thư viện Three.js được nạp tách theo yêu cầu. Bản build có cảnh báo kích thước ở chunk Three.js dùng chung, khoảng 719 kB đã minify và 189 kB gzip. Chế độ 2D dùng ảnh xe và đường đua CSS với cùng dữ liệu và cách tính điểm.
