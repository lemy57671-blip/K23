import type { AnalysisContent } from './analysisSchema.ts'
import { behaviorTopics, practiceThreshold, strengthThreshold } from './behaviorTopics.ts'
import type { DimensionId } from './questions.ts'
import type { Score } from './scoring.ts'

const habits: Record<DimensionId, { title: string; strength: string; impact: string; maintain: string }> = {
  independence: {
    title: 'Tự xây dựng ý tưởng',
    strength: 'Các lựa chọn của bạn cho thấy bạn vẫn dành chỗ để tự hình thành ý tưởng và cân nhắc hướng đi.',
    impact: 'Tự phác thảo hoặc chọn tiêu chí từ đầu giúp bạn giữ quyền quyết định khi AI đưa thêm ý kiến.',
    maintain: 'Tiếp tục giữ ý tưởng ban đầu và so sánh nó với gợi ý của AI theo các tiêu chí do bạn đặt ra.',
  },
  work: {
    title: 'Chủ động trong bài làm',
    strength: 'Bạn ưu tiên giữ vai trò chủ động trong việc viết hoặc giải thích sản phẩm của mình.',
    impact: 'Giữ bản nháp riêng giúp bạn giải thích rõ hơn các lựa chọn trong sản phẩm cuối.',
    maintain: 'Tự viết ý chính và thử giải thích một quyết định trong bài trước khi dùng AI để rà câu chữ.',
  },
  emotion: {
    title: 'Tự cân nhắc khi do dự',
    strength: 'Trong những tình huống cần thêm sự chắc chắn, các lựa chọn của bạn cho thấy bạn vẫn có cách tự cân nhắc hoặc tiếp tục công việc.',
    impact: 'Chuẩn bị một cách làm khác giúp bạn có thêm lựa chọn khi còn do dự hoặc khi AI tạm ngừng.',
    maintain: 'Giữ một cách tự cân nhắc quyết định và một cách tiếp tục công việc khi công cụ tạm gián đoạn.',
  },
  verification: {
    title: 'Chú ý đến nguồn và mức độ hiểu',
    strength: 'Các lựa chọn của bạn cho thấy bạn chú ý tới nguồn hoặc mức độ hiểu trước khi dùng thông tin từ AI.',
    impact: 'Đối chiếu với nguồn và tự diễn đạt giúp bạn phát hiện phần thiếu căn cứ hoặc chưa hiểu rõ.',
    maintain: 'Với một thông tin quan trọng, giữ tài liệu gốc và thử diễn đạt lại nội dung bằng lời của mình.',
  },
  control: {
    title: 'Giữ tiêu chí dừng',
    strength: 'Bạn ưu tiên giữ tiêu chí dừng hoặc kế hoạch tự làm trong các tình huống được hỏi.',
    impact: 'Xác định một điểm dừng giúp bạn giữ thời gian cho những phần cần tự luyện tập.',
    maintain: 'Duy trì một tiêu chí dừng trước khi chỉnh bài hoặc một giới hạn rõ ràng cho phần muốn tự làm.',
  },
}

function topTopic(score: Score, id: DimensionId) {
  return behaviorTopics[score.selected.find((answer) => answer.dimension === id)!.questionId]
}

export function generateFallback(score: Score): AnalysisContent {
  const ordered = [...score.groups].sort((a, b) => b.points - a.points)
  const areas = ordered.filter(({ points }) => points >= practiceThreshold).slice(0, 3)
  const strengths = [...ordered].reverse().filter(({ points }) => points <= strengthThreshold).slice(0, 3).map(({ id }) => ({
    title: habits[id].title,
    description: habits[id].strength,
  }))
  return {
    strengths,
    areasForImprovement: areas.map(({ id }) => ({ title: topTopic(score, id).title, description: habits[id].impact })),
    recommendations: ordered.slice(0, 3).map(({ id, points }) => {
      const topic = topTopic(score, id)
      return {
        title: topic.title,
        reason: points >= practiceThreshold ? `Lựa chọn của bạn gợi ý nên luyện thêm về ${topic.focus}.` : `Đây là một cách củng cố sự chủ động khi nhìn lại ${topic.focus}.`,
        action: points >= practiceThreshold ? topic.action : habits[id].maintain,
        example: topic.example,
      }
    }),
  }
}

export function suggestedSections(score: Score) {
  const [, work, , verification] = score.groups
  return verification.points >= practiceThreshold
    ? [{ sectionId: 'ai-or-human', reason: 'Luyện thói quen xem lại căn cứ về nguồn gốc nội dung.' }, { sectionId: 'responsible-ai', reason: 'Thử xử lý tình huống cần đối chiếu nguồn trước khi chia sẻ.' }] as const
    : work.points >= practiceThreshold
      ? [{ sectionId: 'responsible-ai', reason: 'Cân nhắc vai trò của AI trong các tình huống học tập.' }] as const
      : [{ sectionId: 'explore-ai', reason: 'Tìm hiểu giới hạn của AI để chọn đúng lúc cần hỗ trợ.' }] as const
}

export function localEmotionNote(score: Score) {
  const group = score.groups.find(({ id }) => id === 'emotion')
  if (!group || group.points < practiceThreshold) return undefined
  const topic = topTopic(score, 'emotion')
  return { title: topic.title, description: topic.action }
}
