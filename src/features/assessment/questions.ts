import { scenarioPrompts, sourceLabels, type QuestionId, type SourceLabel } from './scenarioPrompts.ts'

export const dimensions = [
  { id: 'independence', title: 'Hạn chế tư duy độc lập', description: 'Cách bạn bắt đầu một đề tài mới và cân nhắc khi AI đề xuất một ý tưởng khác.' },
  { id: 'work', title: 'Phụ thuộc trong học tập và công việc', description: 'Cách bạn xử lý một việc đơn giản và giải thích các lựa chọn trong sản phẩm của mình.' },
  { id: 'emotion', title: 'Phụ thuộc về cảm xúc', description: 'Cách bạn tìm thêm sự chắc chắn khi do dự hoặc khi công cụ AI tạm ngừng.' },
  { id: 'verification', title: 'Thiếu kiểm chứng thông tin', description: 'Cách bạn đối chiếu thông tin và kiểm tra mức độ hiểu trước khi áp dụng câu trả lời của AI.' },
  { id: 'control', title: 'Khó kiểm soát thói quen', description: 'Cách bạn quyết định khi nào nên dừng và giữ kế hoạch tự làm trước khi nhờ AI.' },
] as const

export type DimensionId = (typeof dimensions)[number]['id']
export type Points = 0 | 1 | 2 | 3 | 4
export const assessmentQuestionCount = dimensions.length
export const maxDimensionScore = 4 satisfies Points
export type OptionId = `${QuestionId}-${SourceLabel}`
export type Selections = Partial<Record<QuestionId, OptionId>>

const rubric = {
  q1: { dimension: 'independence', points: { A: 2, B: 0, C: 3, D: 1, E: 4 } },
  q2: { dimension: 'independence', points: { A: 3, B: 0, C: 4, D: 2, E: 1 } },
  q3: { dimension: 'work', points: { A: 1, B: 3, C: 0, D: 2, E: 4 } },
  q4: { dimension: 'work', points: { A: 2, B: 4, C: 0, D: 1, E: 3 } },
  q5: { dimension: 'emotion', points: { A: 0, B: 4, C: 2, D: 1, E: 3 } },
  q6: { dimension: 'emotion', points: { A: 3, B: 0, C: 2, D: 4, E: 1 } },
  q7: { dimension: 'verification', points: { A: 3, B: 0, C: 2, D: 4, E: 1 } },
  q8: { dimension: 'verification', points: { A: 2, B: 3, C: 0, D: 4, E: 1 } },
  q9: { dimension: 'control', points: { A: 2, B: 0, C: 4, D: 1, E: 3 } },
  q10: { dimension: 'control', points: { A: 1, B: 4, C: 0, D: 3, E: 2 } },
} satisfies Record<QuestionId, { dimension: DimensionId; points: Record<SourceLabel, Points> }>

export const questionIds = Object.keys(scenarioPrompts) as QuestionId[]

export const questions = questionIds.map((id) => ({
  id,
  title: scenarioPrompts[id].title,
  prompt: scenarioPrompts[id].prompt,
  dimension: rubric[id].dimension,
  options: sourceLabels.map((label) => ({
    id: `${id}-${label}` as OptionId,
    text: scenarioPrompts[id].options[label],
    points: rubric[id].points[label],
  })),
}))

export type Scenario = (typeof questions)[number]
const questionBank = new Map(questions.map((question) => [question.id, question]))

export function getQuestion(id: QuestionId) {
  return questionBank.get(id)!
}

export function isAssessmentOrder(value: unknown): value is QuestionId[] {
  return Array.isArray(value) && value.length === assessmentQuestionCount &&
    dimensions.every(({ id }, index) => questionBank.get(value[index])?.dimension === id)
}

export function findOption(question: Scenario, id: unknown) {
  return question.options.find((option) => option.id === id)
}
