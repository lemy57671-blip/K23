import { z } from 'zod'
import { behaviorCueIds } from './behaviorTopics.ts'
import { maxDimensionScore } from './questions.ts'

const points = z.number().int().min(0).max(maxDimensionScore)
export const analysisDimensions = ['independence', 'work', 'verification', 'control'] as const
export type AnalysisDimension = typeof analysisDimensions[number]
export const analysisRequest = z.strictObject({
  consent: z.literal(true),
  language: z.literal('vi'),
  groups: z.strictObject({ independence: points, work: points, verification: points, control: points }),
  priorities: z.array(z.enum(behaviorCueIds)).max(2).refine((items) => new Set(items).size === items.length),
})

const text = (max: number) => z.string().trim().min(1).max(max)
const relatedDimensionIds = z.array(z.enum(analysisDimensions)).min(1).max(2)
const note = z.strictObject({ title: text(90), description: text(300), relatedDimensionIds })
export const analysisResponse = z.strictObject({
  strengths: z.array(note).max(3),
  areasForImprovement: z.array(note).max(3),
  recommendations: z.array(z.strictObject({ title: text(90), reason: text(260), action: text(300), example: text(300), relatedDimensionIds })).min(3).max(5),
})

export type AnalysisRequest = z.infer<typeof analysisRequest>
export type Analysis = z.infer<typeof analysisResponse>
export type AnalysisContent = {
  [Key in keyof Analysis]: Omit<Analysis[Key][number], 'relatedDimensionIds'>[]
}
