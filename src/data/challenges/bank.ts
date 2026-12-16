import { questions } from '../questions.ts'
import { aiTextQuestions } from './ai-text.ts'
import { humanTextQuestions } from './human-text.ts'
import { addedImageQuestions } from './images.ts'

export const questionBank = [
  ...questions,
  ...aiTextQuestions,
  ...humanTextQuestions,
  ...addedImageQuestions,
]
