import { QUESTIONS_PER_RUN } from '../features/ai-drive/config.ts'

export const paths = {
  home: '/', explore: '/kham-pha-ai', game: '/ai-drive',
  responsible: '/ai-co-trach-nhiem',
  assessment: '/danh-gia', assessmentStart: '/danh-gia/bat-dau', assessmentResult: '/danh-gia/ket-qua',
} as const

export const stations = [
  { number: '01', verb: 'Tự đánh giá', title: 'Đánh giá bản thân', detail: 'Nhìn lại thói quen sử dụng AI và tìm cách để bạn chủ động hơn.', path: paths.assessment, style: 'blue' },
  { number: '02', verb: 'Khám phá', title: 'Khám phá AI', detail: 'Từ cách AI học đến những công cụ bạn gặp hằng ngày.', path: paths.explore, style: 'lime' },
  { number: '03', verb: 'Lựa chọn', title: 'AI có trách nhiệm', detail: 'Đứng trước tình huống thật và cân nhắc hệ quả.', path: paths.responsible, style: 'light' },
  { number: '04', verb: 'Cầm lái', title: 'AI DRIVE', detail: `Chọn hướng đi qua ${QUESTIONS_PER_RUN} ngã rẽ để vận dụng kiến thức.`, path: paths.game, style: 'paper' },
] as const

export const uses = [
  { title: 'Học tập', image: '/images/study.webp', alt: 'Nhóm sinh viên ngồi học ngoài trời', caption: 'Tạo câu hỏi ôn tập, rồi tự trả lời trước khi xem gợi ý.' },
  { title: 'Sáng tạo', image: '/images/create.webp', alt: 'Dụng cụ hội họa và màu trên bàn', caption: 'Tìm thêm ý tưởng, rồi chọn hướng có chất riêng của bạn.' },
  { title: 'Giao tiếp', image: '/images/communicate.webp', alt: 'Các bạn trẻ trao đổi trong nhóm', caption: 'Thử cách diễn đạt khác cho một thông điệp khó nói.' },
  { title: 'Công việc', image: '/images/work.webp', alt: 'Không gian làm việc với máy tính xách tay', caption: 'Chia việc lớn thành các bước nhỏ để bắt đầu dễ hơn.' },
  { title: 'Cuộc sống', image: '/images/life.webp', alt: 'Một người thao tác trên máy tính', caption: 'Lên danh sách việc cần làm và điều chỉnh theo nhu cầu của mình.' },
] as const

export const steps = [
  { title: 'Dữ liệu', copy: 'Tập hợp các ví dụ, chẳng hạn ảnh chụp nhiều loại lá và nhãn tương ứng.' },
  { title: 'Huấn luyện', copy: 'Thuật toán điều chỉnh các tham số để dự đoán phù hợp hơn với những ví dụ đó.' },
  { title: 'Mô hình', copy: 'Sau huấn luyện, các tham số lưu lại những mẫu mà thuật toán đã học được.' },
  { title: 'Đầu vào mới', copy: 'Đưa vào ảnh một chiếc lá chưa có trong các ví dụ huấn luyện.' },
  { title: 'Kết quả', copy: 'Mô hình dự đoán loại lá. Dự đoán có thể sai, nhất là với ảnh mờ hoặc loài chưa từng gặp.' },
] as const

export const tools = [
  { name: 'ChatGPT', category: 'Học tập', url: 'https://chatgpt.com/', benefit: 'Gợi ý dàn ý và câu hỏi để luyện tập.', limit: 'Có thể giải thích sai hoặc tự tạo nguồn tham khảo.' },
  { name: 'Gemini', category: 'Học tập', url: 'https://gemini.google.com/', benefit: 'Khám phá một chủ đề qua câu hỏi nối tiếp.', limit: 'Hãy truy lại tài liệu gốc khi dùng thông tin quan trọng.' },
  { name: 'Claude', category: 'Viết & giao tiếp', url: 'https://claude.ai/', benefit: 'Gợi ý cách diễn đạt và cấu trúc cho văn bản dài.', limit: 'Tóm tắt có thể bỏ sót chi tiết làm thay đổi ý nghĩa.' },
  { name: 'NotebookLM', category: 'Nghiên cứu', url: 'https://notebooklm.google.com/', benefit: 'Hỏi đáp và ôn tập dựa trên tài liệu bạn cung cấp.', limit: 'Chỉ tải tài liệu bạn có quyền chia sẻ.' },
  { name: 'Perplexity', category: 'Nghiên cứu', url: 'https://www.perplexity.ai/', benefit: 'Tìm hướng đọc thêm qua các nguồn được dẫn.', limit: 'Nguồn được dẫn có thể thiếu ngữ cảnh hoặc không hỗ trợ kết luận.' },
  { name: 'Canva AI', category: 'Sáng tạo', url: 'https://www.canva.com/ai/', benefit: 'Thử nhiều hướng hình ảnh và bố cục.', limit: 'Kiểm tra điều khoản sử dụng và quyền của từng tài nguyên.' },
  { name: 'Grammarly', category: 'Viết & giao tiếp', url: 'https://www.grammarly.com/', benefit: 'Rà cách diễn đạt trong văn bản tiếng Anh.', limit: 'Một số đề xuất có thể làm mất sắc thái bạn muốn giữ.' },
  { name: 'GitHub Copilot', category: 'Lập trình', url: 'https://github.com/features/copilot', benefit: 'Gợi ý mã và cách triển khai bài toán lập trình.', limit: 'Đọc, kiểm thử và kiểm tra bảo mật của mã trước khi dùng.' },
] as const

export const applications = [
  ['Học tập', 'Yêu cầu AI tạo một bộ câu hỏi tự kiểm tra rồi giải thích đáp án bằng lời của bạn.'],
  ['Nghiên cứu', 'Dùng gợi ý từ khóa để tìm bài nghiên cứu, sau đó đọc nguồn sơ cấp.'],
  ['Lập trình', 'Nhờ AI gợi ý cách chia nhỏ bài toán, luôn kiểm thử phần mã bạn chọn.'],
  ['Sáng tạo', 'Khảo sát vài hướng bố cục trước khi tự dựng một phiên bản có chủ đích.'],
  ['Giao tiếp', 'Thử diễn đạt thông điệp với giọng điệu khác nhau trước khi gửi.'],
] as const
