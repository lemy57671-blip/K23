export type Decision = { label: string; consequence: string; risk: string; response: string }
export type Scenario = { id: string; theme: string; title: string; brief: string; context: string; choices: Decision[]; takeaway: string }

export const scenarios: Scenario[] = [
  {
    id: 'hoc-tap', theme: 'Trung thực trong học tập', title: 'Deadline lúc nửa đêm', brief: 'Bài nhóm sắp đến hạn. AI có nên viết cả báo cáo?',
    context: 'Ngày mai nhóm phải nộp báo cáo. Một thành viên đề xuất dùng AI viết toàn bộ nội dung rồi nộp mà không cần kiểm chứng.',
    choices: [
      { label: 'Nộp bản do AI viết để kịp giờ.', consequence: 'Tiết kiệm thời gian trước mắt.', risk: 'Sai sót và tài liệu tham khảo bịa có thể lọt vào bài. Nhóm cũng khó giải thích nội dung.', response: 'Rà quy định môn học, thu hẹp phạm vi bài và tự viết các luận điểm chính.' },
      { label: 'Dùng AI gợi ý dàn ý, cả nhóm viết và kiểm chứng.', consequence: 'Cả nhóm vẫn nắm được lập luận và biết mình đã sử dụng AI ở đâu.', risk: 'Dàn ý gợi ý vẫn có thể lệch đề.', response: 'Phân công người đọc nguồn gốc, kiểm tra chéo và ghi nhận việc dùng AI theo yêu cầu môn học.' },
      { label: 'Chủ động hỏi giảng viên về tiến độ và phạm vi.', consequence: 'Nhóm có cơ hội thống nhất cách xử lý phù hợp.', risk: 'Không chắc có thể gia hạn.', response: 'Song song với việc hỏi, hoàn thành phần cốt lõi và ghi rõ giới hạn.' },
    ],
    takeaway: 'Hãy sử dụng công cụ trong phạm vi quy định và chịu trách nhiệm cho phần mình nộp.',
  },
  {
    id: 'lam-viec-nhom', theme: 'Làm việc nhóm', title: 'Bản tóm tắt thiếu tiếng nói', brief: 'Một bản ghi cuộc họp có thể làm mất ý kiến thiểu số.',
    context: 'AI tóm tắt buổi họp thành “cả nhóm đồng ý”, trong khi hai bạn nói rằng họ còn băn khoăn về lịch quay.',
    choices: [
      { label: 'Gửi bản tóm tắt ngay vào nhóm.', consequence: 'Biên bản được gửi nhanh.', risk: 'Nhóm có thể tưởng quyết định đã được chốt.', response: 'Sửa biên bản, ghi rõ các điểm còn mở và xin xác nhận.' },
      { label: 'So lại ghi chú và hỏi hai bạn trước khi gửi.', consequence: 'Biên bản phản ánh rõ đồng thuận và bất đồng.', risk: 'Mất thêm thời gian trao đổi.', response: 'Đặt một thời hạn ngắn để mọi người bổ sung.' },
    ],
    takeaway: 'AI có thể rút gọn nội dung. Con người xác nhận điều gì thực sự được thống nhất.',
  },
  {
    id: 'kiem-chung', theme: 'Kiểm chứng thông tin', title: 'Nguồn trông rất thuyết phục', brief: 'Một trích dẫn đẹp chưa chắc trỏ đến tài liệu thật.',
    context: 'Bạn nhận được một số liệu kèm tên bài báo từ AI nhưng không thấy liên kết đến bản gốc. Nhóm muốn đưa số liệu vào slide.',
    choices: [
      { label: 'Dùng số liệu vì đã có tên bài báo.', consequence: 'Slide xong nhanh.', risk: 'Tên bài hoặc số liệu có thể bị tạo ra hoặc đặt sai ngữ cảnh.', response: 'Tìm DOI, tên tác giả, năm xuất bản và đoạn chứa số liệu.' },
      { label: 'Tạm bỏ số liệu cho đến khi đối chiếu nguồn.', consequence: 'Slide tránh lan truyền một số liệu chưa chắc chắn.', risk: 'Có thể thiếu một chi tiết minh họa.', response: 'Thay bằng một dữ kiện đã kiểm tra hoặc diễn đạt giới hạn rõ ràng.' },
    ],
    takeaway: 'Một nguồn cần tồn tại, đáng tin và thực sự hỗ trợ cho điều bạn nói.',
  },
  {
    id: 'rieng-tu', theme: 'Quyền riêng tư', title: 'Một tệp quá nhiều thông tin', brief: 'Danh sách lớp còn tên, số điện thoại và email.',
    context: 'Bạn cần nhóm câu trả lời khảo sát. Trong tệp làm việc có thông tin liên hệ của các bạn cùng lớp.',
    choices: [
      { label: 'Tải toàn bộ tệp để AI phân tích.', consequence: 'Có thể nhận được bản phân nhóm nhanh.', risk: 'Thông tin cá nhân có thể rời khỏi phạm vi mà người trả lời đã đồng ý.', response: 'Dừng chia sẻ và trao đổi với người phụ trách dữ liệu.' },
      { label: 'Chỉ xử lý phần cần thiết, bỏ dữ liệu định danh.', consequence: 'Giảm lượng thông tin cá nhân phải xử lý.', risk: 'Một số câu trả lời vẫn có thể tự tiết lộ danh tính.', response: 'Kiểm tra văn bản tự do và ưu tiên xử lý tại chỗ khi phù hợp.' },
    ],
    takeaway: 'Chỉ chia sẻ dữ liệu cần thiết và được phép.',
  },
  {
    id: 'ban-quyen', theme: 'Bản quyền', title: 'Bức ảnh cho poster', brief: 'Tìm được hình đẹp vẫn cần xem quyền sử dụng.',
    context: 'Nhóm tìm thấy một ảnh qua kết quả tìm kiếm. Công cụ đề nghị chỉnh ảnh để làm poster công khai.',
    choices: [
      { label: 'Chỉnh màu và xuất poster ngay.', consequence: 'Poster có hình bắt mắt.', risk: 'Chỉnh sửa không tự tạo quyền dùng ảnh gốc.', response: 'Xác minh tác giả, giấy phép và quyền sửa đổi trước khi xuất bản.' },
      { label: 'Chọn ảnh được phép dùng và lưu thông tin nguồn.', consequence: 'Nhóm có hồ sơ quyền sử dụng rõ ràng.', risk: 'Giấy phép có thể yêu cầu ghi công hoặc giới hạn mục đích.', response: 'Đọc điều kiện và ghi công đúng nơi.' },
    ],
    takeaway: 'Lưu nguồn và quyền sử dụng ngay khi nhập tài nguyên.',
  },
  {
    id: 'phu-thuoc', theme: 'Phụ thuộc vào AI', title: 'Bài tập đầu tiên', brief: 'Bạn hiểu lời giải hay chỉ nhận ra nó?',
    context: 'Bạn có lời giải nhanh từ AI nhưng không chắc mình có thể tự giải một bài tương tự.',
    choices: [
      { label: 'Chép lời giải rồi chuyển sang bài khác.', consequence: 'Bạn đi hết danh sách bài nhanh.', risk: 'Khó chuyển kiến thức sang tình huống mới.', response: 'Gập lời giải và thử tái tạo từng bước bằng lời của mình.' },
      { label: 'Tự thử trước, rồi yêu cầu một gợi ý nhỏ.', consequence: 'Bạn giữ được phần luyện tập và nhận hỗ trợ khi mắc kẹt.', risk: 'Gợi ý có thể sai.', response: 'Đối chiếu với giáo trình hoặc một ví dụ đã kiểm tra.' },
    ],
    takeaway: 'Giữ khoảng thời gian để tự suy nghĩ trước khi mở công cụ.',
  },
  {
    id: 'deepfake', theme: 'Deepfake', title: 'Tin nhắn thoại bất ngờ', brief: 'Một giọng nói quen thuộc yêu cầu chuyển tiền gấp.',
    context: 'Bạn nhận được đoạn ghi âm mang giọng một người quen. Tin nhắn nói họ vừa đổi số điện thoại và cần hỗ trợ khẩn cấp.',
    choices: [
      { label: 'Tin ngay vì nhận ra giọng.', consequence: 'Bạn phản hồi nhanh.', risk: 'Đoạn âm thanh có thể đã bị tổng hợp hoặc cắt ghép.', response: 'Tạm dừng, xác nhận qua số điện thoại đã biết hoặc gặp trực tiếp.' },
      { label: 'Xác minh qua một kênh liên lạc độc lập.', consequence: 'Bạn có thêm bằng chứng về danh tính và yêu cầu thực tế.', risk: 'Kẻ giả mạo có thể tiếp tục gây áp lực.', response: 'Không dùng liên kết hay số mới trong tin nhắn để xác minh.' },
    ],
    takeaway: 'Khi có áp lực thời gian, xác minh qua kênh độc lập càng quan trọng.',
  },
]

export const commitments = [
  'Chủ động kiểm chứng thông tin', 'Trung thực trong học tập', 'Tôn trọng quyền riêng tư',
  'Tôn trọng bản quyền', 'Giữ thói quen tự suy nghĩ trước khi hỏi AI',
] as const

export const verificationSteps = [
  'Xác định thông tin cần kiểm tra.', 'Tìm nguồn đáng tin cậy.',
  'Đối chiếu nhiều nguồn.', 'Kiểm tra ngày tháng và ngữ cảnh.', 'Đưa ra kết luận.',
]
