export type Medium = 'image' | 'text'
export type Mode = Medium | 'mixed'
export type Origin = 'ai' | 'human'

export type Question = {
  id: string
  type: Medium
  topic: string
  content: string
  assetPath?: string
  correctAnswer: Origin
  explanation: string
  source: string
  sourceUrl?: string
  provenance: string
  license: string
}

const kieu = 'https://vi.wikisource.org/w/index.php?oldid=206607'
const generatedForProject = 'Đầu ra dùng cho dự án theo Điều khoản sử dụng OpenAI'
export const questions: Question[] = [
  { id: 'ai-window', type: 'text', topic: 'Miêu tả · Thư viện', content: 'Buổi sáng, cửa sổ thư viện giữ lại một vệt nắng mỏng. Người trực kéo ghế vào sát bàn, đặt lên đó một cuốn sách chưa ai mượn và quay về với tách trà.', correctAnswer: 'ai', explanation: 'Chi tiết đời thường có thể xuất hiện trong văn bản do mô hình tạo. Cần xem lại nguồn để kết luận.', source: 'Mẫu do Codex tạo cho AI SMART', provenance: 'Được tạo trực tiếp trong phiên xây dựng dự án với yêu cầu viết hai câu văn xuôi tiếng Việt về một buổi sáng ở thư viện.', license: generatedForProject },
  { id: 'ai-rain', type: 'text', topic: 'Miêu tả · Sân trường', content: 'Mưa đến lúc sân trường vừa vắng. Những vòng nước chạm nhau trong vũng nhỏ, như thể mặt đất đang đọc lại một đoạn thơ. Tôi dừng dưới hiên, chờ vệt nước lặng đi.', correctAnswer: 'ai', explanation: 'Codex tạo đoạn văn về sân trường sau mưa cho AI SMART.', source: 'Mẫu do Codex tạo cho AI SMART', provenance: 'Được tạo trực tiếp trong phiên xây dựng dự án và bổ sung một câu bằng Codex trong phiên mở rộng ngân hàng.', license: generatedForProject },
  { id: 'ai-market', type: 'text', topic: 'Miêu tả · Phiên chợ', content: 'Cuối phiên chợ, người bán lặng lẽ gấp tấm bạt. Trên bàn chỉ còn ba quả quýt, một sợi dây và chiếc cân đã nguội nắng. Ngoài hiên, bóng cột đã chạm mép đường.', correctAnswer: 'ai', explanation: 'Codex tạo đoạn văn về cuối một phiên chợ cho AI SMART.', source: 'Mẫu do Codex tạo cho AI SMART', provenance: 'Được tạo trực tiếp trong phiên xây dựng dự án và bổ sung một câu bằng Codex trong phiên mở rộng ngân hàng.', license: generatedForProject },
  { id: 'kieu-opening', type: 'text', topic: 'Thơ ngắn · Suy ngẫm', content: 'Trăm năm trong cõi người ta,\nChữ tài chữ mệnh khéo là ghét nhau.\nTrải qua một cuộc bể dâu,\nNhững điều trông thấy mà đau đớn lòng.\nLạ gì bỉ sắc tư phong,\nTrời xanh quen thói má hồng đánh ghen.', correctAnswer: 'human', explanation: 'Đây là những câu mở đầu Truyện Kiều của Nguyễn Du, đối chiếu được trên Wikisource.', source: 'Nguyễn Du, Truyện Kiều', sourceUrl: kieu, provenance: 'Đối chiếu phiên bản 206607 của Wikisource tiếng Việt.', license: 'Tác phẩm gốc thuộc phạm vi công cộng; ghi công bản chép Wikisource.' },
  { id: 'kieu-spring', type: 'text', topic: 'Thơ ngắn · Mùa xuân', content: 'Ngày xuân con én đưa thoi,\nThiều quang chín chục đã ngoài sáu mươi.\nCỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.\nThanh minh trong tiết tháng ba,\nLễ là tảo mộ, hội là đạp Thanh.', correctAnswer: 'human', explanation: 'Đây là đoạn tả cảnh mùa xuân trong Truyện Kiều của Nguyễn Du.', source: 'Nguyễn Du, Truyện Kiều', sourceUrl: kieu, provenance: 'Đối chiếu phiên bản 206607 của Wikisource tiếng Việt.', license: 'Tác phẩm gốc thuộc phạm vi công cộng; ghi công bản chép Wikisource.' },
  { id: 'apollo', type: 'image', topic: 'Phong cảnh thiên nhiên', content: 'Trái Đất nhìn từ không gian, với châu Phi và các dải mây trắng.', assetPath: '/images/challenges/human-image-apollo.webp', correctAnswer: 'human', explanation: 'Đây là ảnh chụp từ tàu Apollo 17, được lưu trong kho ảnh của NASA với mã AS17-148-22727.', source: 'Phi hành đoàn Apollo 17, NASA', sourceUrl: 'https://images.nasa.gov/details/as17-148-22727', provenance: 'Ảnh lưu trữ NASA, chụp năm 1972 bởi phi hành đoàn Apollo 17.', license: 'NASA Image and Media Usage Guidelines' },
  { id: 'ceramic', type: 'image', topic: 'Đồ vật', content: 'Một tác phẩm gốm có những vòng xoắn màu xanh và trắng.', assetPath: '/images/challenges/ai-image-ceramic.webp', correctAnswer: 'ai', explanation: 'Đây là ảnh minh họa tổng hợp từ mô tả thiết kế. Không có tượng vật lý được chụp để tạo ảnh này.', source: 'OpenAI ImageGen cho AI SMART', provenance: 'Ảnh được tạo bằng công cụ ImageGen trong phiên xây dựng dự án. Prompt và tệp đầu ra được ghi ở hướng dẫn dữ liệu.', license: generatedForProject },
]

export const modes = [
  { id: 'image', name: 'Hình ảnh', note: 'Đoán hình ảnh do AI hay con người tạo ra.' },
  { id: 'text', name: 'Văn bản', note: 'Đoán đoạn văn do AI hay con người viết.' },
  { id: 'mixed', name: 'Tổng hợp', note: 'Thử sức với câu hỏi hình ảnh và văn bản được xáo trộn.' },
] as const

export const labels: Record<Origin, string> = { ai: 'AI tạo ra', human: 'Con người tạo ra' }
