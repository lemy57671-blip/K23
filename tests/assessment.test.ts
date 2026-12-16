import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import type { GoogleGenAI } from '@google/genai'
import { createApp } from '../server/app.ts'
import { createAnalyzer, parseModelResponse, summarizeForModel } from '../server/analyze.ts'
import { providerFault } from '../server/analysisFault.ts'
import { mockAnalysis as response } from './assessmentFixtures.ts'
import { analysisRequest, type AnalysisRequest } from '../src/features/assessment/analysisSchema.ts'
import { generateFallback } from '../src/features/assessment/fallback.ts'
import { calculateScore, formatPercent } from '../src/features/assessment/scoring.ts'
import { pickBehaviorCues } from '../src/features/assessment/behaviorTopics.ts'
import { dimensions, getQuestion, questions } from '../src/features/assessment/questions.ts'
import { createDraft, restoreDraft } from '../src/features/assessment/session.ts'

const priorities = ['verify-primary-source', 'draft-short-messages'] as const
const fixture = { consent: true, language: 'vi', groups: { independence: 1, work: 3, verification: 4, control: 1 }, priorities: [...priorities] } satisfies AnalysisRequest
const defaultOrder = createDraft(() => 0).questionOrder

function answersWithPoints(points: readonly number[], order = defaultOrder) {
  return Object.fromEntries(order.map((id, index) => [id, getQuestion(id).options.find((option) => option.points === points[index])!.id]))
}

function scoreWithPoints(points: readonly number[], order = defaultOrder) {
  const result = calculateScore(answersWithPoints(points, order), order)
  assert.ok(result)
  return result
}

test('all 50 stable option IDs use the exact supplied A–E rubric', () => {
  assert.equal(questions.length, 10)
  assert.equal(new Set(questions.flatMap(({ options }) => options.map(({ id }) => id))).size, 50)
  assert.equal(dimensions.length, 5)
  assert.deepEqual(questions.map(({ options }) => options.map(({ points }) => points)), [
    [2, 0, 3, 1, 4], [3, 0, 4, 2, 1], [1, 3, 0, 2, 4], [2, 4, 0, 1, 3], [0, 4, 2, 1, 3],
    [3, 0, 2, 4, 1], [3, 0, 2, 4, 1], [2, 3, 0, 4, 1], [2, 0, 4, 1, 3], [1, 4, 0, 3, 2],
  ])
  assert.deepEqual(questions.map(({ dimension }) => dimension), dimensions.flatMap(({ id }) => [id, id]))
})

test('the five selected scenarios cover all groups and survive option shuffle and restore', () => {
  const first = createDraft(() => 0)
  const next = createDraft(() => 0, first.questionOrder)
  assert.notEqual(first.id, next.id)
  assert.notDeepEqual(first.questionOrder, next.questionOrder)
  const seen = new Set()
  for (let mask = 0; mask < 32; mask++) {
    let draw = 0
    const run = createDraft(() => draw < 5 ? ((mask >> draw++) & 1 ? .9 : .1) : .5)
    seen.add(run.questionOrder.join(','))
    assert.deepEqual(run.questionOrder.map((id) => getQuestion(id).dimension), dimensions.map(({ id }) => id))
    assert.equal(new Set(run.questionOrder).size, 5)
    assert.deepEqual(run.answers, {})
    const positions = answersWithPoints([1, 2, 3, 0, 4], run.questionOrder)
    const played = Object.fromEntries(run.questionOrder.map((id) => {
      const order = run.optionOrder[id]!
      return [id, order[order.indexOf(positions[id])]]
    }))
    assert.equal(calculateScore(played, run.questionOrder)?.points, 10)
    const completed = { ...run, answers: played, step: 4, completed: true }
    assert.deepEqual(restoreDraft(JSON.parse(JSON.stringify(completed))), completed)
  }
  assert.equal(seen.size, 32)
  assert.equal(restoreDraft({ ...first, questionOrder: undefined }), null)
  assert.equal(restoreDraft({ ...first, questionOrder: ['q1', 'q2', 'q5', 'q7', 'q9'] }), null)
  assert.equal(restoreDraft({ ...first, optionOrder: { ...first.optionOrder, q1: Array(5).fill('q1-A') } }), null)
  assert.deepEqual(restoreDraft({ ...first, step: 4, completed: true, answers: { q1: 'q2-A' } }), first)
})

test('all totals from zero to twenty and category boundaries are exact', () => {
  for (let total = 0; total <= 20; total++) {
    const points = Array.from({ length: 5 }, (_, index) => Math.max(0, Math.min(4, total - index * 4)))
    const score = scoreWithPoints(points)
    const level = total <= 5 ? 'thấp' : total <= 10 ? 'trung bình' : total <= 15 ? 'cao' : 'rất cao'
    assert.deepEqual([score.points, score.percent, score.level], [total, total * 5, level])
    assert.deepEqual(score.groups.map((group) => [group.points, group.percent]), points.map((point) => [point, point * 25]))
  }
  assert.equal(formatPercent(65), '65%')
})

test('incorrect option IDs, extra answers and legacy ten-question data cannot be scored', () => {
  const valid = answersWithPoints([0, 0, 0, 0, 0])
  for (const bad of [undefined, null, -1, 5, 'q1-A', 'q10-Z', true]) {
    assert.equal(calculateScore({ ...valid, q9: bad }, defaultOrder), null)
  }
  for (const bad of [null, [], {}, { ...valid, q2: 'q2-A' }]) assert.equal(calculateScore(bad, defaultOrder), null)
  assert.equal(calculateScore(valid, ['q1', 'q2', 'q5', 'q7', 'q9']), null)
  const fewer = { ...valid }
  delete fewer.q9
  assert.equal(calculateScore(fewer, defaultOrder), null)
})

test('fallback adapts to the five current answers without adding an overview', () => {
  const low = generateFallback(scoreWithPoints([0, 0, 0, 0, 0]))
  const high = generateFallback(scoreWithPoints([4, 4, 4, 4, 4]))
  const medium = generateFallback(scoreWithPoints([1, 2, 2, 4, 1]))
  assert.deepEqual(Object.keys(low).sort(), ['areasForImprovement', 'recommendations', 'strengths'])
  assert.equal(low.strengths.length, 3)
  assert.equal(low.areasForImprovement.length, 0)
  assert.equal(high.strengths.length, 0)
  assert.equal(high.areasForImprovement.length, 3)
  assert.equal(medium.areasForImprovement[0].title, 'Đối chiếu trước khi sử dụng')
  assert.match(medium.recommendations[0].action, /tài liệu gốc/)
  for (const result of [low, high, medium]) assert.equal(result.recommendations.length, 3)
})

test('the consent profile and local advice distinguish different habits at 10/20', () => {
  const profiles = [scoreWithPoints([4, 2, 2, 0, 2]), scoreWithPoints([0, 2, 2, 4, 2])]
  const prompts = profiles.map((score) => {
    const groups = Object.fromEntries(score.groups.filter(({ id }) => id !== 'emotion').map(({ id, points }) => [id, points]))
    return summarizeForModel(analysisRequest.parse({ consent: true, language: 'vi', groups, priorities: pickBehaviorCues(score) }))
  })
  assert.deepEqual(profiles.map(({ points, percent }) => [points, percent]), [[10, 50], [10, 50]])
  assert.deepEqual(prompts.map(({ practicePriorities }) => practicePriorities.map(({ dimensionId }) => dimensionId)), [['independence'], ['verification']])
  assert.notEqual(generateFallback(profiles[0]).recommendations[0].action, generateFallback(profiles[1]).recommendations[0].action)
  for (const prompt of prompts) assert.doesNotMatch(JSON.stringify(prompt), /emotion|q\d+-[A-E]|score|percent|consent/)
})

test('same group totals can yield different practice topics, with emotion kept local', () => {
  const email = scoreWithPoints([0, 4, 4, 0, 0])
  const explanation = scoreWithPoints([0, 4, 4, 0, 0], ['q1', 'q4', 'q6', 'q7', 'q9'])
  assert.deepEqual(email.groups, explanation.groups)
  assert.deepEqual(pickBehaviorCues(email), ['draft-short-messages'])
  assert.deepEqual(pickBehaviorCues(explanation), ['explain-own-work'])
  assert.notDeepEqual(generateFallback(email).recommendations, generateFallback(explanation).recommendations)
})

test('API caps each shared group at four and validates only the three analysis sections', () => {
  for (const input of [
    { ...fixture, consent: false }, { ...fixture, total: 10 }, { ...fixture, answers: [] },
    { ...fixture, groups: { ...fixture.groups, emotion: 2 } },
    { ...fixture, groups: { ...fixture.groups, work: 5 } },
    { ...fixture, groups: { ...fixture.groups, work: 1.5 } },
    { ...fixture, priorities: ['q5-A'] }, { ...fixture, priorities: [priorities[0], priorities[0]] },
  ]) assert.equal(analysisRequest.safeParse(input).success, false)
  const profile = summarizeForModel(fixture)
  assert.deepEqual(profile.dimensions.map(({ id, indicator }) => [id, indicator]), [['independence', 25], ['work', 75], ['verification', 100], ['control', 25]])
  assert.deepEqual(profile.practicePriorities.map(({ dimensionId }) => dimensionId), ['verification', 'work'])
  assert.deepEqual(parseModelResponse(JSON.stringify(response), fixture), response)
  assert.throws(() => parseModelResponse('not JSON', fixture), { message: 'json' })
  assert.throws(() => parseModelResponse('', fixture), { message: 'empty' })
  const unaccented = { ...response, recommendations: response.recommendations.map((item, index) => ({ ...item, title: ['Mo nguon', 'Tu giai thich', 'Tu viet'][index] })) }
  assert.throws(() => parseModelResponse(JSON.stringify(unaccented), fixture), { details: { reason: 'missing_vietnamese_diacritics' } })
  for (const output of [
    { ...response, score: 25 }, { ...response, overview: 'Đoạn tổng quan.' }, { ...response, closingAdvice: 'Lời cuối.' },
    ...['Bạn bị nghiện AI.', 'Powered by Gemini', 'Lộ trình 7 ngày', 'Điểm mới 50%', '<b>Nhận xét</b>'].map((description) => ({
      ...response, strengths: [{ ...response.strengths[0], description }],
    })),
    { ...response, strengths: [{ ...response.strengths[0], relatedDimensionIds: ['verification'] }] },
    { ...response, areasForImprovement: [{ ...response.areasForImprovement[0], relatedDimensionIds: ['emotion'] }] },
    { ...response, recommendations: response.recommendations.map((item) => ({ ...item, relatedDimensionIds: ['work'] })) },
  ]) assert.throws(() => parseModelResponse(JSON.stringify(output), fixture), { message: 'schema' })
})

async function localApp(options: Parameters<typeof createApp>[0], run: (url: string) => Promise<void>) {
  const server = createApp(options).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = server.address()
    assert.ok(address && typeof address === 'object')
    await run(`http://127.0.0.1:${address.port}/api/assessment/analyze`)
  } finally { await new Promise<void>((done) => server.close(() => done())) }
}

function post(url: string, value: unknown = fixture) {
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) })
}

test('API validates consent, origin, content type and size and reports missing configuration', async () => {
  await localApp({}, async (url) => {
    const result = await post(url)
    assert.equal(result.status, 503)
    assert.equal((await result.json()).error, 'configuration')
    assert.equal(result.headers.get('cache-control'), 'no-store')
    assert.equal((await post(url, { ...fixture, consent: false })).status, 400)
    assert.equal((await post(url, 'x'.repeat(1000))).status, 413)
    assert.equal((await fetch(url, { method: 'POST', body: 'text' })).status, 415)
    assert.equal((await fetch(url, { method: 'POST', headers: { 'Sec-Fetch-Site': 'cross-site' } })).status, 403)
  })
})

test('API returns a validated response and limits concurrent and repeated analysis', async () => {
  let release = () => {}
  let started = () => {}
  const hold = new Promise<void>((resolve) => { release = resolve })
  const received = new Promise<void>((resolve) => { started = resolve })
  await localApp({ analyze: async (data) => {
    assert.deepEqual(data, fixture)
    started()
    await hold
    return response
  } }, async (url) => {
    const first = post(url)
    await received
    try { assert.equal((await post(url)).status, 429) } finally { release() }
    assert.deepEqual(await (await first).json(), response)
    for (let index = 0; index < 5; index++) assert.equal((await post(url)).status, 200)
    assert.equal((await post(url)).status, 429)
  })
})

test('API times out and passes cancellation to the provider', async () => {
  const analyze = async (_payload: AnalysisRequest, signal: AbortSignal) => {
    await new Promise<void>((resolve) => signal.addEventListener('abort', () => resolve(), { once: true }))
    return response
  }
  await localApp({ analyze, timeoutMs: 30 }, async (url) => {
    assert.equal((await post(url)).status, 504)
  })
})

test('API rejects malformed provider data and surfaces quota failures generically', async () => {
  await localApp({ analyze: async () => ({ ...response, recommendations: [] }) }, async (url) => {
    assert.equal((await post(url)).status, 502)
  })
  await localApp({ analyze: async () => { throw { status: 429, message: 'private provider detail' } } }, async (url) => {
    const result = await post(url)
    assert.equal(result.status, 429)
    assert.deepEqual(await result.json(), { error: 'quota', requestId: result.headers.get('x-request-id') })
    assert.equal(result.headers.get('retry-after'), '30')
  })
})

test('Gemini diagnostics distinguish provider failures without disclosing raw error content', async () => {
  for (const [upstream, expected, http] of [[400, 'provider_request', 502], [401, 'credentials', 503], [403, 'credentials', 503],
    [404, 'model', 503], [429, 'quota', 429], [500, 'provider_server', 502], [503, 'provider_unavailable', 503], [504, 'timeout', 504]] as const) {
    const error = Object.assign(new Error('private provider detail'), { status: upstream })
    await localApp({ analyze: async () => { throw providerFault(error) } }, async (url) => {
      const result = await post(url)
      assert.equal(result.status, http)
      assert.deepEqual(await result.json(), { error: expected, requestId: result.headers.get('x-request-id') })
    })
  }
  const badKey = Object.assign(new Error(JSON.stringify({ error: { details: [{ reason: 'API_KEY_INVALID' }] } })), { status: 400 })
  assert.equal(providerFault(badKey).code, 'credentials')
  assert.equal(providerFault(new TypeError('fetch failed')).code, 'network')
  const denied = new TypeError('fetch failed', { cause: { code: 'EACCES', secret: 'private' } })
  assert.deepEqual(providerFault(denied).details, { reason: 'EACCES' })
  const throttled = Object.assign(new Error(JSON.stringify({ error: { details: [{ retryDelay: '7.5s' }] } })), { status: 429 })
  assert.equal(providerFault(throttled).details.retryAfter, 8)
})

test('Gemini adapter requests structured output and distinguishes incomplete, blocked and empty content', async () => {
  const signal = new AbortController().signal
  const make = (value: unknown) => createAnalyzer({ models: { generateContent: async (params: {
    model: string; contents: string; config: { responseMimeType: string; responseJsonSchema: unknown; abortSignal: AbortSignal }
  }) => {
    assert.equal(params.model, 'test-model')
    assert.equal(params.config.responseMimeType, 'application/json')
    assert.equal(params.config.abortSignal, signal)
    assert.ok(params.config.responseJsonSchema)
    assert.deepEqual(JSON.parse(params.contents), summarizeForModel(fixture))
    return value
  } } } as unknown as GoogleGenAI, 'test-model')
  assert.deepEqual(await make({ candidates: [{ finishReason: 'STOP' }], text: JSON.stringify(response) })(fixture, signal), response)
  for (const [value, message] of [
    [{ promptFeedback: { blockReason: 'SAFETY' } }, 'blocked'],
    [{ candidates: [{ finishReason: 'MAX_TOKENS' }], text: '{' }, 'incomplete'],
    [{ candidates: [{ finishReason: 'STOP' }], text: '' }, 'empty'],
    [{ candidates: [{ finishReason: 'STOP' }], text: '{' }, 'json'],
  ] as const) await assert.rejects(make(value)(fixture, signal), { message })
})

test('Gemini adapter retries a temporary 503 once and leaves quota errors to the client', async () => {
  let calls = 0
  const make = (status: number) => createAnalyzer({ models: { generateContent: async () => {
    calls++
    if (calls === 1) throw Object.assign(new Error('temporary provider failure'), { status })
    return { candidates: [{ finishReason: 'STOP' }], text: JSON.stringify(response) }
  } } } as unknown as GoogleGenAI, 'test-model')
  const signal = new AbortController().signal
  assert.deepEqual(await make(503)(fixture, signal), response)
  assert.equal(calls, 2)
  calls = 0
  await assert.rejects(make(429)(fixture, signal), { message: 'quota' })
  assert.equal(calls, 1)
})
