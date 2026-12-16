import { assessmentQuestionCount, dimensions, findOption, getQuestion, isAssessmentOrder, maxDimensionScore, type DimensionId, type Points } from './questions.ts'
import type { QuestionId } from './scenarioPrompts.ts'

export const maxScore = assessmentQuestionCount * maxDimensionScore
export const levels = ['thấp', 'trung bình', 'cao', 'rất cao'] as const

export function classifyScore(percent: number) {
  return levels[percent <= 25 ? 0 : percent <= 50 ? 1 : percent <= 75 ? 2 : 3]
}

export function calculateScore(answers: unknown, questionOrder: unknown) {
  if (!isAssessmentOrder(questionOrder) || !answers || typeof answers !== 'object' || Array.isArray(answers) ||
      Object.keys(answers).length !== assessmentQuestionCount) return null
  const byId = answers as Partial<Record<QuestionId, unknown>>
  const selected: { questionId: QuestionId; dimension: DimensionId; points: Points }[] = []
  for (const id of questionOrder) {
    const question = getQuestion(id)
    const option = findOption(question, byId[question.id])
    if (!option) return null
    selected.push({ questionId: question.id, dimension: question.dimension, points: option.points })
  }
  const groups = dimensions.map((dimension, index) => ({
    ...dimension, points: selected[index].points, percent: selected[index].points * 100 / maxDimensionScore,
  }))
  const points = groups.reduce((sum, group) => sum + group.points, 0)
  const percent = points * 100 / maxScore
  return { points, percent, level: classifyScore(percent), groups, selected }
}

export type Score = NonNullable<ReturnType<typeof calculateScore>>

const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
export const formatPercent = (percent: number) => numberFormat.format(percent) + '%'
