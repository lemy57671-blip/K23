import { isRecord } from '../../services/storage.ts'
import { dimensions, findOption, getQuestion, isAssessmentOrder, questions, type OptionId, type Selections } from './questions.ts'
import type { QuestionId } from './scenarioPrompts.ts'

const key = 'ai-smart.assessment.scenarios.v2'
const legacyKey = 'ai-smart.assessment.scenarios.v1'
export type OptionOrder = Partial<Record<QuestionId, OptionId[]>>
export type Draft = { id: string; questionOrder: QuestionId[]; answers: Selections; optionOrder: OptionOrder; step: number; completed: boolean }
let current: Draft | null = null

function assessmentId() {
  return globalThis.crypto.randomUUID?.() ?? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(18)), (value) => value.toString(16).padStart(2, '0')).join('')
}

export function createDraft(random = Math.random, previous: readonly QuestionId[] = []): Draft {
  const pools = dimensions.map(({ id }) => questions.filter((question) => question.dimension === id))
  const questionOrder = pools.map((pool) => pool[Math.floor(random() * pool.length)].id)
  if (questionOrder.every((id, index) => id === previous[index])) {
    const index = Math.floor(random() * questionOrder.length)
    questionOrder[index] = pools[index].find(({ id }) => id !== questionOrder[index])!.id
  }
  const optionOrder: OptionOrder = {}
  for (const id of questionOrder) {
    const question = getQuestion(id)
    const order = question.options.map(({ id }) => id)
    for (let index = order.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1))
      const item = order[index]
      order[index] = order[swap]
      order[swap] = item
    }
    optionOrder[question.id] = order
  }
  return { id: assessmentId(), questionOrder, answers: {}, optionOrder, step: 0, completed: false }
}

export function restoreDraft(saved: unknown): Draft | null {
  if (!isRecord(saved) || !isAssessmentOrder(saved.questionOrder) || !isRecord(saved.answers) || !isRecord(saved.optionOrder)) return null
  const questionOrder = saved.questionOrder
  const optionOrder: OptionOrder = {}
  const answers: Selections = {}
  for (const id of questionOrder) {
    const question = getQuestion(id)
    const order: unknown = saved.optionOrder[question.id]
    if (!Array.isArray(order) || order.length !== question.options.length || new Set(order).size !== order.length) return null
    const options = Array.from(order, (id) => findOption(question, id)?.id)
    if (options.some((id) => id === undefined)) return null
    optionOrder[question.id] = options as OptionId[]
    const selected = findOption(question, saved.answers[question.id])
    if (selected) answers[question.id] = selected.id
  }

  const firstUnanswered = questionOrder.findIndex((id) => !answers[id])
  const furthest = firstUnanswered === -1 ? questionOrder.length - 1 : firstUnanswered
  const step = typeof saved.step === 'number' && Number.isInteger(saved.step) ? Math.min(furthest, Math.max(0, saved.step)) : 0
  const id = typeof saved.id === 'string' && /^[\da-f-]{36}$/i.test(saved.id) ? saved.id : assessmentId()
  return { id, questionOrder, answers, optionOrder, step, completed: saved.completed === true && firstUnanswered === -1 }
}

export function readDraft(): Draft | null {
  if (current) return current
  try { return restoreDraft(JSON.parse(sessionStorage.getItem(key) ?? 'null')) } catch { return null }
}

export function saveDraft(draft: Draft) {
  current = draft
  try {
    sessionStorage.setItem(key, JSON.stringify(draft))
    sessionStorage.removeItem(legacyKey)
  } catch { /* In-memory state remains usable. */ }
}
