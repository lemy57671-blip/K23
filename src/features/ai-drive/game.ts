import { driveQuestions, topics, type Choice, type DriveQuestion } from './questions.ts'
import { POINTS_PER_CORRECT_ANSWER, QUESTIONS_PER_RUN } from './config.ts'

export const lanes = [
  { id: 'left', label: 'Trái', key: 'A', arrow: 'ArrowLeft' },
  { id: 'center', label: 'Giữa', key: 'W', arrow: 'ArrowUp' },
  { id: 'right', label: 'Phải', key: 'D', arrow: 'ArrowRight' },
] as const
export type Lane = 0 | 1 | 2
export type RoundQuestion = DriveQuestion & { exits: readonly Choice[] }
export type Decision = { questionId: string; choiceId: Choice['id']; lane: Lane }
export const coinsPerReward = 4
export type Phase = 'intro' | 'starting' | 'driving' | 'approaching' | 'decision' | 'steering' | 'committing' | 'branch' | 'feedback' | 'rescuing' | 'merging' | 'finishing' | 'results'
export type Run = {
  id: number; phase: Phase; paused: boolean; index: number
  questions: RoundQuestion[]; picks: Decision[]; learned: number
  selected: Lane | undefined; coins: number; collectedHere: number
}
export type DriveAction =
  | { type: 'start'; id: number; questions: RoundQuestion[] }
  | { type: 'advance'; id: number; phase: Phase; index: number }
  | { type: 'choose'; lane: Lane }
  | { type: 'collect'; id: number; index: number; coin: number }
  | { type: 'continue' }
  | { type: 'skip-rescue' }
  | { type: 'pause' }
  | { type: 'exit' }

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const first = result[i]
    result[i] = result[j]
    result[j] = first
  }
  return result
}

export function drawRound(random = Math.random, previous: readonly string[] = [], recentlyOmitted: readonly DriveQuestion['topic'][] = []) {
  const previousIds = new Set(previous)
  const previousTopics = new Set(driveQuestions.filter(({ id }) => previousIds.has(id)).map(({ topic }) => topic))
  const lastOmitted = previousTopics.size === QUESTIONS_PER_RUN ? topics.find(({ id }) => !previousTopics.has(id))?.id : undefined
  const eligible = topics.filter(({ id }) => id !== lastOmitted && !recentlyOmitted.includes(id))
  const omissions = eligible.length ? eligible : topics.filter(({ id }) => id !== lastOmitted)
  const omitted = omissions[Math.floor(random() * omissions.length)].id
  const included = shuffle(topics.filter(({ id }) => id !== omitted), random).slice(0, QUESTIONS_PER_RUN)
  const round = included.map(({ id }) => {
    const pool = driveQuestions.filter((question) => question.topic === id)
    const fresh = pool.filter((question) => !previousIds.has(question.id))
    const available = fresh.length ? fresh : pool
    const question = available[Math.floor(random() * available.length)]
    if (!question) throw new Error('AI DRIVE: nhóm kiến thức thiếu câu hỏi.')
    return { ...question, exits: shuffle(question.options, random) }
  })
  if (round.length !== QUESTIONS_PER_RUN || new Set(round.map(({ id }) => id)).size !== QUESTIONS_PER_RUN) {
    throw new Error('AI DRIVE: không đủ câu hỏi hợp lệ để bắt đầu một lượt.')
  }
  return round
}

export const initialRun: Run = { id: 0, phase: 'intro', paused: false, index: 0, questions: [], picks: [], learned: 0, selected: undefined, coins: 0, collectedHere: 0 }

const nextPhase: Partial<Record<Phase, Phase>> = {
  starting: 'driving', driving: 'approaching', approaching: 'decision',
  steering: 'committing', rescuing: 'merging', finishing: 'results',
}

export function steeringEnabled(phase: Phase) { return phase === 'decision' || phase === 'steering' }

export function driveReducer(run: Run, action: DriveAction): Run {
  switch (action.type) {
    case 'start':
      if ((run.phase !== 'intro' && run.phase !== 'results') || action.questions.length !== QUESTIONS_PER_RUN) return run
      return { ...initialRun, id: action.id, phase: 'starting', questions: action.questions }
    case 'exit':
      return { ...initialRun, id: run.id }
    case 'pause':
      return run.phase === 'intro' || run.phase === 'results' ? run : { ...run, paused: !run.paused }
    case 'choose': {
      const question = run.questions[run.index]
      if (run.paused || !steeringEnabled(run.phase) || !question?.exits[action.lane] || run.selected === action.lane) return run
      return { ...run, phase: 'steering', selected: action.lane }
    }
    case 'collect': {
      const question = run.questions[run.index]
      if (run.id !== action.id || run.index !== action.index || run.phase !== 'branch' ||
          run.picks[run.index]?.choiceId !== question.best || action.coin !== run.collectedHere + 1 || action.coin > coinsPerReward) return run
      return { ...run, coins: run.coins + 1, collectedHere: action.coin }
    }
    case 'continue': {
      if (run.phase !== 'feedback' || run.paused) return run
      const correct = run.picks[run.index].choiceId === run.questions[run.index].best
      return { ...run, phase: correct ? 'merging' : 'rescuing', learned: run.learned + (correct ? 0 : 1) }
    }
    case 'skip-rescue':
      return run.phase === 'rescuing' && !run.paused ? { ...run, phase: 'merging' } : run
    case 'advance': {
      if (run.id !== action.id || run.phase !== action.phase || run.index !== action.index) return run
      if (run.phase === 'committing' && run.selected !== undefined) {
        const question = run.questions[run.index]
        const choiceId = question.exits[run.selected].id
        return { ...run, phase: 'branch', picks: [...run.picks, { questionId: question.id, choiceId, lane: run.selected }] }
      }
      if (run.phase === 'branch') {
        const correct = run.picks[run.index].choiceId === run.questions[run.index].best
        return { ...run, phase: 'feedback', learned: run.learned + (correct ? 1 : 0) }
      }
      if (run.phase === 'merging') {
        return run.index + 1 === run.questions.length
          ? { ...run, phase: 'finishing' }
          : { ...run, index: run.index + 1, phase: 'driving', selected: undefined, collectedHere: 0 }
      }
      const phase = nextPhase[run.phase]
      return phase ? { ...run, phase } : run
    }
  }
}

export function knowledgeScore(questions: readonly RoundQuestion[], picks: readonly Decision[]) {
  const first = new Map<string, Choice['id']>()
  for (const answer of picks) {
    const question = questions.find(({ id }) => id === answer.questionId)
    if (question?.options.some(({ id }) => id === answer.choiceId) && !first.has(answer.questionId)) first.set(answer.questionId, answer.choiceId)
  }
  const correct = questions.filter((question) => first.get(question.id) === question.best).length
  return { correct, total: questions.length, percent: questions.length ? correct * 100 / questions.length : 0, points: correct * POINTS_PER_CORRECT_ANSWER }
}
