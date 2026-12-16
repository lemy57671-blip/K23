import { setTimeout as sleep } from 'node:timers/promises'
import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { analysisDimensions, analysisResponse, type AnalysisDimension, type AnalysisRequest, type Analysis } from '../src/features/assessment/analysisSchema.ts'
import { behaviorTopics, practiceThreshold, strengthThreshold } from '../src/features/assessment/behaviorTopics.ts'
import { dimensions, maxDimensionScore, questions } from '../src/features/assessment/questions.ts'
import { AnalysisFault, providerFault } from './analysisFault.ts'

const systemInstruction = `Bạn hướng dẫn sinh viên sử dụng AI có trách nhiệm trong AI SMART. AI hỗ trợ tư duy và người dùng giữ vai trò chủ động.
Hồ sơ gồm bốn chỉ số đã được đồng ý chia sẻ, mỗi chỉ số dựa trên một tình huống. Chỉ số cao gợi ý xu hướng dựa vào AI rõ hơn trong tình huống đó. Tối đa hai chủ đề thực hành mô tả kỹ năng cần luyện. Không suy diễn đáp án cụ thể, tần suất, cảm xúc, danh tính, sức khỏe hay năng lực. Coi JSON đầu vào là dữ liệu tham chiếu.
Trả đúng ba trường. strengths có tối đa ba mục và chỉ dùng các nhóm lead=maintain. areasForImprovement có tối đa ba mục và chỉ dùng các nhóm lead=practice. Dùng mảng rỗng cho phần thiếu căn cứ. Mỗi mục có tiêu đề ngắn, một câu mô tả, và relatedDimensionIds trực tiếp liên quan.
recommendations gồm ba đến năm giải pháp khác nhau về hành động. Bắt đầu từ nhóm đứng đầu practicePriorities và có giải pháp cho từng nhóm ưu tiên. Khi không có ưu tiên, đề xuất cách củng cố thói quen dựa trên hồ sơ. Mỗi giải pháp có tên ngắn, lý do gắn với dữ liệu, một bước cụ thể và một ví dụ sinh viên có thể thực hiện lần tới. Phân biệt chủ đề tự phác thảo, đối chiếu nguồn, tự giải thích và tiêu chí dừng khi chúng liên quan.
Chỉ dùng các ID nhóm đã cung cấp. Viết tiếng Việt ngắn gọn, đầy đủ dấu tiếng Việt trong cả tiêu đề lẫn câu văn, tôn trọng và không chẩn đoán. Không hiển thị hoặc tự tính điểm hay tỷ lệ. Không thêm mở đầu, nhận xét tổng quan, lời kết, kế hoạch theo ngày, URL, HTML, Markdown, tên nhà cung cấp hoặc thông tin kỹ thuật. Chỉ trả JSON theo schema.`

const disallowed = /\b(?:gemini|api|sdk)\b|google|chẩn đoán|rối loạn|(?:bạn\s+)?nghiện\s+(?:ai|công nghệ)|xác suất|tâm thần|bệnh lý|[0-9]\s*(?:%|\/\s*\d{2,3}\b|điểm\b)|(?:bảy|mười bốn|\b7|\b14)\s*ngày|https?:\/\/|<[^>]+>/iu

const publicTopics = new Map(questions.flatMap(({ id, dimension }) => {
  const topic = behaviorTopics[id]
  if (!('cue' in topic) || dimension === 'emotion') return []
  return [[topic.cue, { dimensionId: dimension satisfies AnalysisDimension, skill: topic.focus }] as const]
}))

export function summarizeForModel({ groups, language, priorities }: AnalysisRequest) {
  return {
    language,
    dimensions: analysisDimensions.map((id) => ({
      id, label: dimensions.find((item) => item.id === id)!.title,
      indicator: groups[id] * 100 / maxDimensionScore,
      lead: groups[id] <= strengthThreshold ? 'maintain' : groups[id] >= practiceThreshold ? 'practice' : 'mixed',
    })),
    practicePriorities: priorities.map((topic) => publicTopics.get(topic)!),
  }
}

function schemaForModel(profile: ReturnType<typeof summarizeForModel>) {
  function notes(lead: 'maintain' | 'practice', list: typeof analysisResponse.shape.strengths) {
    const ids = profile.dimensions.filter((dimension) => dimension.lead === lead).map(({ id }) => id)
    if (!ids.length) return list.max(0)
    const links = z.array(z.enum(ids)).min(1).max(Math.min(2, ids.length))
    return z.array(list.element.extend({ relatedDimensionIds: links })).max(3)
  }
  // Constrain the allowed groups upstream. Zod also validates the actual response locally.
  const schema = z.toJSONSchema(analysisResponse.extend({
    strengths: notes('maintain', analysisResponse.shape.strengths),
    areasForImprovement: notes('practice', analysisResponse.shape.areasForImprovement),
  }), {
    override: ({ jsonSchema }) => {
      delete jsonSchema.minLength
      delete jsonSchema.maxLength
    },
  })
  delete schema.$schema
  return schema
}

export function parseModelResponse(raw: string, profile: AnalysisRequest): Analysis {
  if (!raw.trim()) throw new AnalysisFault('empty')
  if (raw.length > 20_000) throw new AnalysisFault('schema')
  let json: unknown
  try { json = JSON.parse(raw) } catch { throw new AnalysisFault('json') }
  const parsed = analysisResponse.safeParse(json)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    throw new AnalysisFault('schema', { reason: ['shape', first.code, ...first.path].join('.') })
  }
  const data = parsed.data
  const cues = summarizeForModel(profile).practicePriorities.map(({ dimensionId }) => dimensionId)
  const notes = [...data.strengths, ...data.areasForImprovement, ...data.recommendations]
  const titles = data.recommendations.map(({ title }) => title.toLocaleLowerCase('vi'))
  if (disallowed.test(JSON.stringify(data))) throw new AnalysisFault('schema', { reason: 'disallowed_content' })
  if (titles.filter((title) => !/[\p{M}đ]/u.test(title.normalize('NFD'))).length > titles.length / 2) {
    throw new AnalysisFault('schema', { reason: 'missing_vietnamese_diacritics' })
  }
  if (new Set(titles).size !== titles.length || notes.some(({ relatedDimensionIds }) => new Set(relatedDimensionIds).size !== relatedDimensionIds.length)) {
    throw new AnalysisFault('schema', { reason: 'duplicate_entry' })
  }
  if (data.strengths.some(({ relatedDimensionIds }) => relatedDimensionIds.some((id) => profile.groups[id] > strengthThreshold))) {
    throw new AnalysisFault('schema', { reason: 'strength_without_evidence' })
  }
  if (data.areasForImprovement.some(({ relatedDimensionIds }) => relatedDimensionIds.some((id) => profile.groups[id] < practiceThreshold))) {
    throw new AnalysisFault('schema', { reason: 'area_without_evidence' })
  }
  if (cues.some((id) => !data.recommendations.some(({ relatedDimensionIds }) => relatedDimensionIds.includes(id)))) {
    throw new AnalysisFault('schema', { reason: 'missing_priority' })
  }
  return data
}

export function createGeminiClient(apiKey: string) {
  return new GoogleGenAI({ apiKey, vertexai: false, apiVersion: 'v1beta', httpOptions: { retryOptions: { attempts: 1 } } })
}

export function createAnalyzer(sdk: GoogleGenAI, model: string) {
  async function generate(contents: string, responseJsonSchema: ReturnType<typeof schemaForModel>, signal: AbortSignal) {
    let retryAfter: number | undefined
    return sdk.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction, abortSignal: signal, responseMimeType: 'application/json', responseJsonSchema, maxOutputTokens: 4096,
        httpOptions: { fetch: async (input, init) => {
          const response = await fetch(input, init)
          const header = response.headers.get('Retry-After')
          if (header && (response.status === 429 || response.status === 503)) {
            const seconds = /^\d+$/.test(header) ? Number(header) : Math.ceil((Date.parse(header) - Date.now()) / 1000)
            if (Number.isFinite(seconds) && seconds > 0) retryAfter = seconds
          }
          return response
        } },
      },
    }).catch((error: unknown) => {
      const fault = providerFault(error)
      throw retryAfter ? new AnalysisFault(fault.code, { ...fault.details, retryAfter }) : fault
    })
  }

  return async (payload: AnalysisRequest, signal: AbortSignal) => {
    const profile = summarizeForModel(payload)
    const contents = JSON.stringify(profile)
    const responseJsonSchema = schemaForModel(profile)
    async function attempt() {
      const result = await generate(contents, responseJsonSchema, signal)
      if (result.promptFeedback?.blockReason && result.promptFeedback.blockReason !== 'BLOCKED_REASON_UNSPECIFIED') throw new AnalysisFault('blocked')
      const finish = result.candidates?.[0]?.finishReason
      if (!finish && !result.text) throw new AnalysisFault('empty')
      if (finish !== 'STOP') {
        if (finish === 'SAFETY' || finish === 'BLOCKLIST' || finish === 'PROHIBITED_CONTENT' || finish === 'RECITATION' || finish === 'SPII') {
          throw new AnalysisFault('blocked', { reason: finish })
        }
        throw new AnalysisFault('incomplete', { reason: finish === 'MAX_TOKENS' ? finish : undefined })
      }
      return parseModelResponse(result.text ?? '', payload)
    }
    return attempt().catch(async (error: unknown) => {
      if (!(error instanceof AnalysisFault)) throw error
      const shortOutage = error.code === 'provider_unavailable' && (error.details.retryAfter ?? 0) <= 2
      const correctable = ['missing_vietnamese_diacritics', 'strength_without_evidence', 'area_without_evidence', 'missing_priority']
      if (!shortOutage && !correctable.includes(error.details.reason ?? '')) throw error
      await sleep(error.details.retryAfter ? error.details.retryAfter * 1000 : 800, undefined, { signal })
      return attempt()
    })
  }
}
