/* global document, window */
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { analysisRequest, analysisResponse } from '../src/features/assessment/analysisSchema.ts'
import { assessmentQuestionCount, dimensions, getQuestion } from '../src/features/assessment/questions.ts'
import { calculateScore } from '../src/features/assessment/scoring.ts'
import { pickBehaviorCues } from '../src/features/assessment/behaviorTopics.ts'

const base = process.env.AI_SMART_URL || 'http://127.0.0.1:5173'
const unconfigured = process.argv.includes('--expect-unconfigured')
const exerciseRetry = process.argv.includes('--exercise-retry')
const profiles = [
  { label: 'independence', points: [4, 2, 3, 0, 1], priority: 'independence' },
  { label: 'verification', points: [0, 2, 3, 4, 1], priority: 'verification' },
]
const browser = await chromium.launch({
  executablePath: process.env.AI_SMART_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
})

try {
  await mkdir('artifacts', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  const requests = []
  page.on('pageerror', (error) => errors.push(error.name))
  page.on('request', (request) => {
    if (request.url().endsWith('/api/assessment/analyze')) requests.push(request)
  })
  await page.goto(base + '/danh-gia')
  await page.getByRole('button', { name: 'Nhìn lại bản thân' }).click()
  const result = page.locator('.mirror-recommendation-list')
  const rendered = []
  const fallbackTitles = []
  let sent = 0
  let previousOrder
  for (const [index, profile] of profiles.entries()) {
    const answers = {}
    const questionOrder = []
    for (let step = 0; step < assessmentQuestionCount; step++) {
      await page.locator(`.mirror-question-number[aria-label="Câu ${step + 1} trên ${assessmentQuestionCount}"]`).waitFor()
      const id = (await page.locator('h1[id^="question-"]').getAttribute('id')).replace('question-', '')
      const question = getQuestion(id)
      questionOrder.push(id)
      const option = question.options.find(({ points }) => points === profile.points[step])
      answers[question.id] = option.id
      await page.getByRole('heading', { name: question.title, exact: true }).waitFor()
      await page.getByText(option.text, { exact: true }).click()
      await page.getByRole('button', { name: step + 1 === assessmentQuestionCount ? 'Xem kết quả' : 'Tiếp tục', exact: true }).click()
    }
    assert.deepEqual(questionOrder.map((id) => getQuestion(id).dimension), dimensions.map(({ id }) => id))
    assert.notDeepEqual(questionOrder, previousOrder)
    previousOrder = questionOrder
    const score = calculateScore(answers, questionOrder)
    await page.getByRole('heading', { name: 'Kết quả của bạn', exact: true }).waitFor()
    await page.getByText('10/20 điểm', { exact: true }).waitFor()
    assert.equal(await page.locator('.mirror-overview, .mirror-close [data-analysis-reveal]').count(), 0)
    assert.equal(await page.getByText('Nhận xét tổng quan và thói quen', { exact: true }).count(), 0)
    assert.equal(await result.getAttribute('data-analysis-source'), 'rules')
    assert.equal(requests.length, sent, 'No request before consent')
    await page.getByRole('link', { name: 'Xem phân tích', exact: true }).click()
    assert.ok(page.url().endsWith('#analysis-consent-title'))
    const groupScores = await page.locator('.dimension-list strong').allTextContents()
    let button = 'Đồng ý phân tích'
    if (exerciseRetry && index === 0) {
      await page.route('**/api/assessment/analyze', (route) => route.fulfill({ status: 503, json: { error: 'provider_unavailable' } }), { times: 1 })
      await page.getByRole('button', { name: button }).click()
      await page.locator('[data-analysis-status="fallback"]').waitFor()
      sent++
      button = 'Thử lại phân tích'
      console.log('Simulated first transport failure; the retry below uses the live endpoint.')
    }
    const responsePromise = page.waitForResponse((response) => response.url().endsWith('/api/assessment/analyze'), { timeout: 45_000 })
    await page.getByRole('button', { name: button }).click()
    const response = await responsePromise
    const request = requests[sent++]
    assert.equal(requests.length, sent)
    const payload = analysisRequest.parse(request.postDataJSON())
    assert.deepEqual(payload.groups, Object.fromEntries(score.groups.filter(({ id }) => id !== 'emotion').map(({ id, points }) => [id, points])))
    assert.deepEqual(payload.priorities, pickBehaviorCues(score))
    assert.equal(request.headers()['x-goog-api-key'], undefined)
    assert.equal(response.headers()['cache-control'], 'no-store')
    const body = await response.json()
    console.log(JSON.stringify({ profile: profile.label, http: response.status(), error: body.error, requestId: response.headers()['x-request-id'] }))
    if (!response.ok()) {
      assert.ok(unconfigured && response.status() === 503 && body.error === 'configuration', 'Live Gemini response was unsuccessful')
      await page.locator('[data-analysis-status="fallback"]').waitFor()
      assert.equal(await result.getAttribute('data-analysis-source'), 'rules')
      fallbackTitles.push(await result.locator('h3').first().textContent())
      assert.deepEqual(await page.locator('.dimension-list strong').allTextContents(), groupScores)
      if (index === 0) await page.getByRole('button', { name: 'Đánh giá lại' }).click()
      continue
    }
    assert.equal(unconfigured, false)
    const analysis = analysisResponse.parse(body)
    await page.locator('[data-analysis-status="success"]').waitFor()
    await page.locator('[data-analysis-source="ai"]').waitFor()
    await page.getByRole('link', { name: 'Đọc nhận xét đã cập nhật' }).click()
    await page.getByRole('heading', { name: 'Điểm mạnh của bạn' }).waitFor()
    const notes = page.locator('.mirror-analysis-notes')
    const lists = notes.locator('ul')
    for (const [listIndex, items] of [analysis.strengths, analysis.areasForImprovement].filter((items) => items.length > 0).entries()) {
      assert.deepEqual(await lists.nth(listIndex).locator('li').allTextContents(), items.map(({ title, description }) => `${title}. ${description}`))
    }
    assert.deepEqual(await result.locator('h3').allTextContents(), analysis.recommendations.map(({ title }) => title))
    assert.ok(analysis.recommendations.slice(0, 2).some(({ relatedDimensionIds }) => relatedDimensionIds.includes(profile.priority)))
    assert.equal(await page.getByText('10/20 điểm', { exact: true }).count(), 1)
    assert.deepEqual(await page.locator('.dimension-list strong').allTextContents(), groupScores)
    const example = result.locator('summary').first()
    await example.click()
    assert.ok((await result.locator('details').first().textContent()).includes(analysis.recommendations[0].example))
    console.log(JSON.stringify({ profile: profile.label, groupScores, strengths: analysis.strengths.length, areas: analysis.areasForImprovement.length,
      recommendations: analysis.recommendations.map(({ title, relatedDimensionIds }) => ({ title, relatedDimensionIds })) }))
    rendered.push(analysis)
    if (index === 0) await page.getByRole('button', { name: 'Đánh giá lại' }).click()
  }
  if (unconfigured) {
    assert.equal(fallbackTitles.length, 2)
    assert.notEqual(fallbackTitles[0], fallbackTitles[1])
  } else {
    assert.equal(rendered.length, 2)
    assert.notDeepEqual(rendered[0].recommendations.map(({ action }) => action), rendered[1].recommendations.map(({ action }) => action))
  }
  assert.deepEqual(errors, [])
  await page.setViewportSize({ width: 390, height: 850 })
  await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1, null, { timeout: 3_000 })
  await page.locator('.analysis-consent').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `artifacts/mirror-gemini-${unconfigured ? 'fallback' : 'live'}-390.png` })
  console.log(unconfigured ? 'Real local API configuration failure verified.' : 'Two real Gemini responses rendered with unchanged scores.')
} finally { await browser.close() }
