import type { QuestionId } from './scenarioPrompts.ts'
import type { Score } from './scoring.ts'

export const practiceThreshold = 3
export const strengthThreshold = 1

export const behaviorTopics = {
  q1: {
    cue: 'start-with-own-ideas',
    example: 'Khi chuẩn bị bài thuyết trình, tự viết ba luận điểm rồi hỏi AI luận điểm nào cần thêm dẫn chứng.',
    focus: 'cách bắt đầu một đề tài mới',
    title: 'Tự phác thảo trước khi hỏi AI',
    action: 'Viết hai ý mình đã nghĩ ra và một câu hỏi còn vướng. Sau đó dùng AI để mở rộng ý tưởng hoặc tìm hướng đọc.',
  },
  q2: {
    cue: 'decide-after-comparing',
    example: 'Khi chọn đề tài nhóm, so sánh từng phương án theo thời gian thực hiện và khả năng tìm tài liệu.',
    focus: 'việc tự so sánh ý tưởng khi AI đề xuất một hướng khác',
    title: 'Đặt tiêu chí trước khi chọn ý tưởng',
    action: 'Chọn hai tiêu chí, chẳng hạn phù hợp đề bài và dễ giải thích. Tự so sánh hai phương án theo các tiêu chí ấy rồi ghi lý do chọn.',
  },
  q3: {
    cue: 'draft-short-messages',
    example: 'Tự viết lời nhắn xin đổi lịch họp nhóm, rồi kiểm tra người nhận đã biết giờ và địa điểm mới chưa.',
    focus: 'việc tự soạn những tin nhắn hoặc email ngắn',
    title: 'Tự viết bản nháp cho email ngắn',
    action: 'Viết mục đích và nội dung cần gửi bằng lời của mình. Nhờ AI góp ý cho một câu cụ thể nếu thật sự cần chỉnh.',
  },
  q4: {
    cue: 'explain-own-work',
    example: 'Trước buổi thuyết trình, tự giải thích vì sao nhóm chọn một biểu đồ và nó hỗ trợ kết luận nào.',
    focus: 'việc giải thích các lựa chọn trong sản phẩm mình làm',
    title: 'Tập giải thích các lựa chọn của mình',
    action: 'Chọn một ý AI đã hỗ trợ trong bài báo cáo. Ghi hai câu về lý do bạn dùng ý đó, rồi thử giải thích thành tiếng bằng lời của mình.',
  },
  q5: {
    example: 'Khi phân vân về lịch học, đối chiếu thời khóa biểu và hỏi một bạn đã học môn đó về khối lượng bài tập.',
    focus: 'cách cân nhắc một quyết định khi còn do dự',
    title: 'Xác định điều khiến bạn còn do dự',
    action: 'Ghi một điều bạn có thể kiểm tra và một điều có thể chấp nhận chưa chắc chắn. Nếu cần thêm góc nhìn, trao đổi với người có kinh nghiệm.',
  },
  q6: {
    example: 'Nếu công cụ AI gặp lỗi lúc làm báo cáo, mở ghi chú buổi học và lên mục lục trước.',
    focus: 'việc tiếp tục một công việc khi công cụ AI tạm ngừng',
    title: 'Chuẩn bị một cách làm khi AI gián đoạn',
    action: 'Chọn bước đầu mình có thể làm bằng tài liệu sẵn có. Tự thử bước đó trước khi đổi công cụ hoặc quyết định tạm dừng.',
  },
  q7: {
    cue: 'verify-primary-source',
    example: 'Trước khi trích một tỷ lệ vào báo cáo, mở tài liệu của đơn vị công bố và kiểm tra năm cũng như nhóm khảo sát.',
    focus: 'việc kiểm chứng một khẳng định trước khi đưa vào bài',
    title: 'Đối chiếu trước khi sử dụng',
    action: 'Chọn một khẳng định quan trọng, mở tài liệu gốc hoặc nguồn độc lập và kiểm tra xem nguồn có thực sự hỗ trợ nội dung đó hay không.',
  },
  q8: {
    cue: 'explain-before-reusing',
    example: 'Sau khi đọc một lời giải, thử áp dụng cùng phương pháp vào bài tập có dữ kiện khác.',
    focus: 'việc hiểu một câu trả lời trước khi áp dụng',
    title: 'Tự giải thích trước khi áp dụng',
    action: 'Tóm tắt câu trả lời bằng hai câu của bạn và nêu một ví dụ. Dùng tài liệu hoặc hỏi riêng về bước bạn chưa giải thích được.',
  },
  q9: {
    cue: 'stop-at-clear-criteria',
    example: 'Chốt slide khi đủ luận điểm, dẫn nguồn và nằm trong thời lượng, rồi chuyển sang luyện trình bày.',
    focus: 'việc xác định khi nào một bản làm đã đủ tốt',
    title: 'Đặt tiêu chí dừng trước khi sửa',
    action: 'Viết hai điều phiên bản cần đạt. Khi đã đáp ứng cả hai, chỉ kiểm tra lại một lần rồi chốt bản của mình.',
  },
  q10: {
    cue: 'keep-a-self-work-boundary',
    example: 'Tự viết đoạn mở đầu bài luận, sau đó chỉ dùng AI để hỏi đoạn nào còn thiếu bối cảnh.',
    focus: 'việc giữ kế hoạch tự làm trước khi nhờ AI',
    title: 'Giữ ranh giới cho phần tự làm',
    action: 'Chọn một phần bạn muốn tự hoàn thành và ghi rõ khi nào mới cần gợi ý. Xem lại phần đó trước khi mở công cụ.',
  },
} as const satisfies Record<QuestionId, { focus: string; title: string; action: string; example: string; cue?: string }>

const publicTopics = Object.values(behaviorTopics).filter((topic) => 'cue' in topic)
export const behaviorCueIds = publicTopics.map((topic) => topic.cue)

export function pickBehaviorCues(score: Score) {
  return score.selected
    .filter(({ points }) => points >= practiceThreshold)
    .sort((first, second) => second.points - first.points)
    .flatMap(({ questionId }) => {
      const topic = behaviorTopics[questionId]
      return 'cue' in topic ? [topic.cue] : []
    })
    .slice(0, 2)
}
