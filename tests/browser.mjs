import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { URL } from 'node:url'
import { chromium } from 'playwright-core'
import { driveQuestions, lessons } from '../src/features/ai-drive/questions.ts'
import { MAX_DRIVE_SCORE, POINTS_PER_CORRECT_ANSWER, QUESTIONS_PER_RUN } from '../src/features/ai-drive/config.ts'
import { coinsPerReward } from '../src/features/ai-drive/game.ts'
import { assessmentQuestionCount, dimensions, getQuestion } from '../src/features/assessment/questions.ts'
import { behaviorTopics } from '../src/features/assessment/behaviorTopics.ts'
import { mockAnalysis as analysis } from './assessmentFixtures.ts'

const base = process.env.AI_SMART_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  executablePath: process.env.AI_SMART_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const failures = []
const assessmentIntro = 'Bạn còn làm chủ suy nghĩ của mình?'
const assessmentResult = 'Kết quả của bạn'
const assessmentPoints = [1, 3, 4, 4, 1]
function assessmentChoice(question, points) {
  return question.options.find((option) => option.points === points).text
}
async function assessmentCase(page, index) {
  await page.locator(`.mirror-question-number[aria-label="Câu ${index + 1} trên ${assessmentQuestionCount}"]`).waitFor()
  const id = (await page.locator('h1[id^="question-"]').getAttribute('id')).replace('question-', '')
  const question = getQuestion(id)
  assert.equal(question.dimension, dimensions[index].id)
  return question
}
function visibleOptionOrder(page) {
  return page.locator('.assessment-option-text').allTextContents()
}
const analysisRoute = '/api/assessment/analyze'

await mkdir('artifacts', { recursive: true })

function observe(page) {
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('console', (message) => {
    if (message.location().url.endsWith(analysisRoute) && /Failed to load resource/i.test(message.text())) return
    if (message.type() === 'error' || (message.type() === 'warning' && /react|rechart|width\(-1\)/i.test(message.text()))) failures.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(base) && !response.url().endsWith(analysisRoute)) failures.push(`${response.status()} ${response.url()}`)
  })
}

async function go(page, route, title) {
  await page.goto(base + route)
  await page.getByRole('heading', { name: title }).first().waitFor()
}

async function capture(page, name) {
  await page.screenshot({ path: 'artifacts/' + name + '.png', animations: 'disabled' })
}

async function noOverflow(page, label) {
  const widths = await page.evaluate(() => ({
    width: window.innerWidth, scroll: document.documentElement.scrollWidth,
  }))
  assert.ok(widths.scroll <= widths.width + 1, `${label}: ${widths.scroll}px > ${widths.width}px`)
  const clipped = await page.locator('.hero-line, .mirror-headline [data-mirror-line]').evaluateAll((lines) =>
    lines.some((line) => line.scrollWidth > line.clientWidth + 2))
  assert.equal(clipped, false, `${label}: clipped hero heading`)
}

async function answerAssessment(page, from = 0, motionCanvas) {
  for (let index = from; index < assessmentQuestionCount; index++) {
    const question = await assessmentCase(page, index)
    await page.getByRole('heading', { name: question.title, exact: true }).waitFor()
    await page.locator('.mirror[data-screen="question"][data-busy="false"]').waitFor()
    const order = await visibleOptionOrder(page)
    assert.deepEqual([...order].sort(), question.options.map(({ text }) => text).sort())
    assert.equal(await page.locator('.assessment-option-text').evaluateAll((items) =>
      items.some((item) => item.scrollWidth > item.clientWidth + 1 || item.scrollHeight > item.clientHeight + 1)), false, question.id)
    if (motionCanvas) assert.equal(await page.locator('.mirror-canvas canvas').evaluate((canvas, previous) => canvas === previous, motionCanvas), true)
    const answer = assessmentChoice(question, assessmentPoints[index])
    await page.getByText(answer, { exact: true }).click()
    assert.ok(await page.getByRole('radio', { name: answer, exact: true }).isChecked())
    await page.getByRole('button', { name: index + 1 === assessmentQuestionCount ? 'Xem kết quả' : 'Tiếp tục', exact: true }).click()
    if (motionCanvas && index + 1 === assessmentQuestionCount) {
      await page.locator('.mirror[data-screen="completion"]').waitFor()
      await page.getByText('Nhìn lại chính mình.', { exact: true }).waitFor({ state: 'attached' })
      assert.equal(await page.locator('.mirror-canvas canvas').evaluate((canvas, previous) => canvas === previous, motionCanvas), true)
      await delay(430)
      await capture(page, 'mirror-completion-1440')
    }
  }
  if (motionCanvas) assert.equal(await page.locator('.mirror-canvas canvas').evaluate((canvas, previous) => canvas === previous, motionCanvas), true)
  await page.getByRole('heading', { name: assessmentResult, exact: true }).waitFor()
  await page.getByText('13/20 điểm', { exact: true }).waitFor()
  await page.getByText('Xu hướng phụ thuộc cao', { exact: true }).waitFor()
}

const driveByPrompt = new Map(driveQuestions.map((question) => [question.prompt, question]))
const driveTitle = 'AI DRIVE.'
const driveKeys = ['ArrowLeft', 'W', 'D']
const drivePhase = (page, phase) => page.locator(`.drive[data-phase="${phase}"]`)

async function swipeDrive(page, direction) {
  const cdp = await page.context().newCDPSession(page)
  const x = direction < 0 ? 230 : 135
  try {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: 515 }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 75 * direction, y: 516 }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } finally { await cdp.detach() }
}

async function driveRound(page, { correct = (index) => index % 2 === 0, canvas, mobile = false, shots = false } = {}) {
  const byTopic = new Map()
  const questions = []
  const missed = []
  const startUrl = page.url()
  let right = 0
  for (let index = 0; index < QUESTIONS_PER_RUN; index++) {
    await drivePhase(page, 'decision').waitFor()
    const prompt = await page.locator('#drive-question-title').textContent()
    const question = driveByPrompt.get(prompt)
    assert.ok(question, 'Each junction displays a registered lesson')
    assert.ok(!questions.includes(question.id))
    byTopic.set(question.topic, (byTopic.get(question.topic) ?? 0) + 1)
    questions.push(question.id)
    const best = question.options.find(({ id }) => id === question.best)
    const correctLabel = best.label
    assert.equal(await page.locator('.drive-progress-step').count(), QUESTIONS_PER_RUN)
    assert.equal(await page.locator('.drive-progress-step[data-state="current"]').getAttribute('data-step'), String(index + 1))
    assert.equal(await page.locator('.drive-progress-step[data-state="correct"]').count(), right)
    assert.equal(await page.locator('.drive-progress-step[data-state="incorrect"]').count(), index - right)
    const signs = page.locator('.drive-sign')
    assert.equal(await signs.count(), 3)
    const labels = await signs.locator('span').allTextContents()
    assert.deepEqual([...labels].sort(), question.options.map(({ label }) => label).sort())
    assert.equal(await signs.evaluateAll(items => new Set(items.map(item => window.getComputedStyle(item).backgroundColor)).size), 1)
    assert.equal(await page.locator('.drive-sign span').evaluateAll(items => items.some(item => item.scrollWidth > item.clientWidth + 1)), false)
    assert.equal(await page.locator('.drive').getAttribute('data-route'), 'main')
    assert.equal(await page.locator('.drive-sign[aria-pressed="true"]').count(), 0)
    const keepRight = correct(index)
    const lane = labels.findIndex(label => (label === correctLabel) === keepRight)
    const selected = question.options.find(({ label }) => label === labels[lane])
    if (!keepRight) missed.push({ question, selected, best })
    if (shots && index === 0) {
      await noOverflow(page, 'Drive junction')
      await capture(page, 'drive-junction-1440')
      await page.getByRole('button', { name: 'Tạm dừng' }).click()
      await page.getByRole('dialog', { name: 'Tạm dừng hành trình' }).waitFor()
      await page.keyboard.press(driveKeys[lane])
      assert.equal(await page.locator('.drive').getAttribute('data-phase'), 'decision')
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => document.querySelector('.drive').dataset.paused === 'false')
      await page.setViewportSize({ width: 1366, height: 850 })
      await noOverflow(page, 'Drive resize')
      await page.setViewportSize({ width: 1440, height: 900 })
    }
    if (mobile && index === 0) {
      const provisional = lane === 0 ? 2 : 0
      await swipeDrive(page, provisional === 0 ? -1 : 1)
      await drivePhase(page, 'steering').waitFor()
      assert.equal(await page.locator('.drive').getAttribute('data-lane'), String(provisional))
      await signs.nth(lane).tap()
    } else if (mobile) await signs.nth(lane).tap()
    else if (shots && index === 0) {
      const provisional = (lane + 1) % 3
      await page.keyboard.press(driveKeys[provisional])
      await drivePhase(page, 'steering').waitFor()
      assert.equal(await page.locator('.drive').getAttribute('data-route'), 'main')
      assert.equal(await signs.nth(provisional).getAttribute('aria-pressed'), 'true')
      const beforeTurn = await page.locator('.drive-canvas canvas').screenshot()
      await delay(340)
      await page.keyboard.down(driveKeys[lane])
      await page.keyboard.down(driveKeys[lane])
      await page.keyboard.up(driveKeys[lane])
      assert.equal(await page.locator('.drive').getAttribute('data-lane'), String(lane))
      assert.notDeepEqual(await page.locator('.drive-canvas canvas').screenshot(), beforeTurn, 'Steering moves the live rendered car')
      await drivePhase(page, 'committing').waitFor()
      await page.keyboard.press(driveKeys[provisional])
      assert.equal(await page.locator('.drive').getAttribute('data-lane'), String(lane))
      assert.equal(await page.locator('.drive').getAttribute('data-route'), 'main')
    } else if (shots && index === 1) {
      await signs.nth(lane).evaluate((button) => { button.click(); button.click() })
    } else await signs.nth(lane).click()
    if (shots && index <= 1) {
      await drivePhase(page, 'branch').waitFor()
      assert.equal(await page.locator('.drive').getAttribute('data-route'), keepRight ? 'correct' : 'recovery')
      await delay(keepRight ? 730 : 2050)
      await capture(page, keepRight ? 'drive-reward-coins-1440' : 'drive-mud-1440')
    }
    await drivePhase(page, 'feedback').waitFor()
    if (canvas) assert.equal(await page.locator('.drive-canvas canvas').evaluate((node, previous) => node === previous, canvas), true)
    if (keepRight) right++
    const feedbackTitle = keepRight ? `Chính xác! +${POINTS_PER_CORRECT_ANSWER} điểm` : 'Úi! Bạn đã chọn nhầm đường.'
    await page.getByRole('heading', { name: feedbackTitle }).waitFor()
    await page.waitForFunction((expected) => document.querySelector('.drive-hud-score strong')?.textContent === expected, String(right * POINTS_PER_CORRECT_ANSWER))
    assert.equal(await page.locator('.drive-hud-coins strong').textContent(), String(right * coinsPerReward))
    assert.equal(await page.locator('.drive-progress-step[data-state="correct"]').count(), right)
    assert.equal(await page.locator('.drive-progress-step[data-state="incorrect"]').count(), index + 1 - right)
    assert.equal(await page.locator('.drive-progress-count').textContent(), String(right))
    assert.equal(await page.locator('.drive-feedback a').count(), 0)
    assert.equal(page.url(), startUrl)
    await page.locator('.drive-feedback').getByText(selected.reason, { exact: true }).waitFor()
    if (!keepRight) {
      await page.locator('.drive-feedback').getByText(selected.text ?? selected.label, { exact: true }).waitFor()
      await page.locator('.drive-feedback').getByText(best.text ?? best.label, { exact: true }).waitFor()
      await page.locator('.drive-feedback').getByText(question.takeaway, { exact: true }).waitFor()
    }
    if (shots && index === 1) await capture(page, 'drive-feedback-1440')
    if (mobile && index === 0) await capture(page, 'drive-mobile-390')
    if (mobile && index === QUESTIONS_PER_RUN - 2) await capture(page, 'drive-feedback-390')
    await page.getByRole('button', { name: !keepRight ? 'Giải cứu xe & tiếp tục' : index + 1 === QUESTIONS_PER_RUN ? 'Về đích' : 'Lái tiếp', exact: true }).click()
    if (!keepRight) {
      await drivePhase(page, 'rescuing').waitFor()
      if (shots && index === 1) {
        await delay(1750)
        await capture(page, 'drive-crane-1440')
      } else if (index === 3) {
        await page.getByRole('button', { name: 'Bỏ qua cứu hộ' }).click()
        await drivePhase(page, 'merging').waitFor()
      }
    }
  }
  assert.deepEqual([...byTopic.values()].sort(), Array(QUESTIONS_PER_RUN).fill(1))
  if (shots) {
    await drivePhase(page, 'finishing').waitFor()
    await delay(2180)
    await capture(page, 'drive-finish-1440')
  }
  await page.getByRole('heading', { name: 'Bạn đã về đích.' }).waitFor()
  await page.getByText(`${right}/${QUESTIONS_PER_RUN} câu trả lời đúng`, { exact: true }).waitFor()
  const accuracy = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(right * 100 / QUESTIONS_PER_RUN) + '%'
  await page.waitForFunction((score) => document.querySelector('[data-drive-score]')?.textContent === score, accuracy)
  await page.waitForFunction((score) => document.querySelector('[data-drive-total]')?.textContent === score, String(right * POINTS_PER_CORRECT_ANSWER))
  if (canvas) assert.equal(await page.locator('.drive-canvas canvas').evaluate((node, previous) => node === previous, canvas), true)
  assert.equal(await page.locator('.drive-review-row').count(), missed.length)
  assert.equal(await page.locator('.drive-review-row a').count(), 0)
  if (missed.length) {
    const row = page.locator('.drive-review-row').first()
    await row.locator('summary').click()
    await row.getByText(missed[0].question.prompt, { exact: true }).waitFor()
    await row.getByText(missed[0].selected.reason, { exact: true }).waitFor()
    await row.getByText(missed[0].question.takeaway, { exact: true }).waitFor()
    assert.equal(page.url(), startUrl)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  }
  return questions
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  observe(desktop)
  await go(desktop, '/', 'Bạn làm chủ AI hay AI làm chủ bạn?')
  assert.deepEqual(await desktop.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link').allTextContents(),
    ['Trang chủ', 'Đánh giá bản thân', 'Khám phá AI', 'AI có trách nhiệm', 'AI DRIVE'])
  assert.equal(await desktop.locator('.station-card').first().getAttribute('href'), '/danh-gia')
  await desktop.locator('canvas').waitFor({ timeout: 20000 })
  await desktop.getByText('Kéo để xoay').waitFor({ timeout: 20000 })
  const object = desktop.locator('.object-stage')
  const rect = await object.boundingBox()
  assert.ok(rect)
  await desktop.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await desktop.mouse.down()
  await desktop.mouse.move(rect.x + rect.width * .68, rect.y + rect.height * .44, { steps: 6 })
  await desktop.mouse.up()
  await desktop.mouse.move(20, 100)
  await desktop.getByRole('button', { name: 'Xoay khối tư duy' }).focus()
  await desktop.keyboard.press('Enter')
  await desktop.getByRole('heading', { level: 1 }).evaluate((node) => node.ownerDocument.activeElement.blur())
  await desktop.waitForTimeout(700)
  await noOverflow(desktop, 'Trang chủ 1440')
  await capture(desktop, 'home-1440')
  await desktop.getByRole('button', { name: 'Ảnh tiếp theo' }).click()
  await desktop.waitForFunction(() => document.querySelector('.gallery-track').scrollLeft > 0)
  await capture(desktop, 'gallery-1440')
  const startFromHome = desktop.getByRole('link', { name: 'Cầm lái ngay' })
  await startFromHome.scrollIntoViewIfNeeded()
  await desktop.locator('.drive-home-bay img').evaluate((image) => image.decode())
  await capture(desktop, 'drive-home-1440')
  await desktop.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Khám phá AI' }).click()
  await desktop.getByRole('heading', { name: 'AI không xa lạ như bạn nghĩ.' }).waitFor()
  await desktop.getByRole('button', { name: '5. Kết quả' }).click()
  await desktop.getByRole('heading', { name: 'Kết quả', exact: true }).waitFor()
  await desktop.getByRole('searchbox').fill('notebook')
  await desktop.getByRole('button', { name: 'Nghiên cứu', exact: true }).click()
  await desktop.getByRole('button', { name: 'NotebookLM Nghiên cứu' }).click()
  const dialog = desktop.getByRole('dialog')
  await dialog.waitFor()
  assert.equal(await dialog.getByRole('link').getAttribute('href'), 'https://notebooklm.google.com/')
  await desktop.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await desktop.getByRole('button', { name: 'NotebookLM Nghiên cứu' }).evaluate((node) => node === document.activeElement), true)
  await desktop.getByRole('button', { name: 'Lập trình', exact: true }).click()
  await desktop.getByText('Không tìm thấy công cụ phù hợp.').waitFor()
  await desktop.goBack()
  await desktop.getByRole('heading', { name: 'Bạn làm chủ AI hay AI làm chủ bạn?' }).waitFor()
  await desktop.goForward()
  await desktop.getByRole('heading', { name: 'AI không xa lạ như bạn nghĩ.' }).waitFor()

  await go(desktop, '/', 'Bạn làm chủ AI hay AI làm chủ bạn?')
  await desktop.getByRole('link', { name: 'Cầm lái ngay' }).click()
  await desktop.getByRole('heading', { name: driveTitle, exact: true }).waitFor()
  await desktop.waitForURL('**/ai-drive')
  const liveDrive = desktop.locator('.drive-renderer[data-render="webgl"] canvas')
  await liveDrive.waitFor({ timeout: 25000 })
  const driveCanvas = await liveDrive.elementHandle()
  await capture(desktop, 'drive-closeup-1440')
  await delay(1000)
  await capture(desktop, 'drive-intro-1440')
  await desktop.getByRole('button', { name: 'Bắt đầu hành trình' }).click()
  await drivePhase(desktop, 'starting').waitFor()
  await delay(575)
  await capture(desktop, 'drive-starting-1440')
  await drivePhase(desktop, 'driving').waitFor()
  await desktop.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new window.Event('visibilitychange'))
  })
  const hidden = await desktop.locator('.drive').getAttribute('data-phase')
  await delay(455)
  assert.equal(await desktop.locator('.drive').getAttribute('data-phase'), hidden)
  await desktop.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new window.Event('visibilitychange'))
  })
  await delay(840)
  const firstDrivingFrame = await liveDrive.screenshot()
  await delay(375)
  assert.notDeepEqual(await liveDrive.screenshot(), firstDrivingFrame)
  await capture(desktop, 'drive-driving-1440')
  const originalRound = await driveRound(desktop, { canvas: driveCanvas, shots: true })
  console.log('AI Drive WebGL mixed round, lane revision and rescue passed.')
  await capture(desktop, 'drive-results-1440')
  await desktop.getByRole('link', { name: 'Ôn lại câu sai' }).click()
  await desktop.waitForURL('**/ai-drive#drive-review')
  await capture(desktop, 'drive-review-1440')
  await desktop.getByRole('button', { name: 'Lái lại' }).click()
  await drivePhase(desktop, 'starting').waitFor()
  await drivePhase(desktop, 'decision').waitFor()
  const replayPrompt = await desktop.locator('#drive-question-title').textContent()
  assert.ok(!originalRound.includes(driveByPrompt.get(replayPrompt).id))
  await desktop.getByRole('button', { name: 'Tạm dừng' }).click()
  await desktop.getByRole('button', { name: 'Thoát lượt chơi' }).click()
  await drivePhase(desktop, 'intro').waitFor()
  await desktop.getByRole('button', { name: 'Bắt đầu hành trình' }).click()
  await drivePhase(desktop, 'starting').waitFor()
  await desktop.getByRole('button', { name: 'Tạm dừng' }).click()
  await desktop.getByRole('button', { name: 'Thoát lượt chơi' }).click()
  await drivePhase(desktop, 'intro').waitFor()
  assert.equal(await liveDrive.evaluate((node, old) => node === old, driveCanvas), true)
  await go(desktop, '/ai-hay-con-nguoi/ket-qua', driveTitle)
  await desktop.waitForURL('**/ai-drive')
  for (const { to } of Object.values(lessons)) {
    await desktop.goto(base + to)
    const fragment = new URL(base + to).hash
    if (fragment) await desktop.locator(fragment).waitFor()
    else await desktop.locator('main h1').waitFor()
    assert.equal(await desktop.getByRole('heading', { name: 'Lạc khỏi sân chơi?' }).count(), 0)
  }

  await go(desktop, '/ai-co-trach-nhiem', 'Mỗi lựa chọn đều có ý nghĩa.')
  await desktop.getByRole('link', { name: /Deadline lúc nửa đêm/ }).click()
  await desktop.getByRole('radio', { name: 'Dùng AI gợi ý dàn ý, cả nhóm viết và kiểm chứng.' }).check()
  await desktop.getByRole('heading', { name: 'Điều có thể xảy ra' }).waitFor()
  await desktop.getByRole('link', { name: 'Tình huống tiếp theo' }).click()
  await desktop.getByRole('heading', { name: 'Bản tóm tắt thiếu tiếng nói' }).waitFor()
  await desktop.getByRole('link', { name: 'Tất cả tình huống' }).click()
  await desktop.getByRole('button', { name: 'Không chính xác', exact: true }).click()
  await desktop.getByText('Bạn đã kiểm chứng đúng.').waitFor()
  for (const box of await desktop.getByRole('checkbox').all()) await box.check()
  await desktop.getByText(/đã hoàn thành cam kết/).waitFor()
  await desktop.reload()
  for (const box of await desktop.getByRole('checkbox').all()) assert.ok(await box.isChecked())

  await go(desktop, '/khao-sat/ket-qua', assessmentIntro)
  assert.equal(new URL(desktop.url()).pathname, '/danh-gia')
  await go(desktop, '/danh-gia/ket-qua', assessmentIntro)
  assert.equal(new URL(desktop.url()).pathname, '/danh-gia')
  const mirrorCanvas = desktop.locator('.mirror-stage[data-render="webgl"] canvas')
  await mirrorCanvas.waitFor()
  const openingCanvas = await mirrorCanvas.elementHandle()
  await desktop.getByRole('button', { name: 'Tạm dừng chuyển động gương' }).click()
  await desktop.getByRole('button', { name: 'Tiếp tục chuyển động gương' }).waitFor()
  await capture(desktop, 'mirror-intro-1440')
  await desktop.getByRole('button', { name: 'Tiếp tục chuyển động gương' }).click()
  const reflectionBefore = await mirrorCanvas.screenshot()
  await desktop.locator('.mirror-input').click()
  await delay(190)
  assert.notDeepEqual(await mirrorCanvas.screenshot(), reflectionBefore, 'The interaction changes the live rendered frame')
  await desktop.getByRole('button', { name: 'Nhìn lại bản thân' }).click()
  await desktop.waitForFunction(() => {
    const portal = document.querySelector('.mirror[data-state="portal"] .mirror-portal')
    if (!portal) return false
    const value = window.getComputedStyle(portal).clipPath.match(/circle\(([\d.]+)%/)
    return value && Number(value[1]) > 5
  })
  assert.equal(await mirrorCanvas.evaluate((canvas, previous) => canvas === previous, openingCanvas), true)
  await capture(desktop, 'mirror-portal-1440')
  const next = desktop.getByRole('button', { name: 'Tiếp tục', exact: true })
  const firstScenario = await assessmentCase(desktop, 0)
  const firstAnswer = assessmentChoice(firstScenario, assessmentPoints[0])
  await desktop.locator('.mirror[data-screen="question"][data-busy="false"]').waitFor()
  assert.ok(await next.isDisabled())
  assert.equal(await mirrorCanvas.evaluate((canvas, previous) => canvas === previous, openingCanvas), true)
  const firstOrder = await visibleOptionOrder(desktop)
  assert.deepEqual([...firstOrder].sort(), firstScenario.options.map(({ text }) => text).sort())
  assert.equal(await desktop.locator('.question-copy .assessment-kicker, .assessment-option svg').count(), 0)
  assert.equal(await desktop.locator('.assessment-options input:checked').count(), 0)
  const initialChoice = desktop.getByRole('radio', { name: assessmentChoice(firstScenario, 0), exact: true })
  await initialChoice.focus()
  await desktop.keyboard.press('Space')
  assert.ok(await initialChoice.isChecked())
  await desktop.keyboard.press('ArrowDown')
  assert.equal(await initialChoice.isChecked(), false)
  await desktop.getByText(firstAnswer, { exact: true }).click()
  assert.equal(await desktop.getByRole('progressbar').getAttribute('aria-valuenow'), '1')
  await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await capture(desktop, 'mirror-question-1440')
  await next.click()
  const secondScenario = await assessmentCase(desktop, 1)
  const secondAnswer = assessmentChoice(secondScenario, assessmentPoints[1])
  assert.ok(await next.isDisabled())
  assert.equal(await mirrorCanvas.evaluate((canvas, previous) => canvas === previous, openingCanvas), true)
  const secondOrder = await visibleOptionOrder(desktop)
  await desktop.getByText(secondAnswer, { exact: true }).click()
  await desktop.reload()
  await desktop.getByRole('heading', { name: secondScenario.title, exact: true }).waitFor()
  assert.deepEqual(await visibleOptionOrder(desktop), secondOrder)
  assert.ok(await desktop.getByRole('radio', { name: secondAnswer, exact: true }).isChecked())
  await desktop.getByRole('button', { name: 'Quay lại', exact: true }).click()
  await desktop.getByRole('heading', { name: firstScenario.title, exact: true }).waitFor()
  assert.deepEqual(await visibleOptionOrder(desktop), firstOrder)
  assert.ok(await desktop.getByRole('radio', { name: firstAnswer, exact: true }).isChecked())
  const revisedAnswer = assessmentChoice(firstScenario, 4)
  await desktop.getByText(revisedAnswer, { exact: true }).click()
  assert.ok(await desktop.getByRole('radio', { name: revisedAnswer, exact: true }).isChecked())
  await desktop.getByText(firstAnswer, { exact: true }).click()
  await next.click()
  await desktop.getByRole('heading', { name: secondScenario.title, exact: true }).waitFor()
  assert.deepEqual(await visibleOptionOrder(desktop), secondOrder)
  assert.ok(await desktop.getByRole('radio', { name: secondAnswer, exact: true }).isChecked())
  await mirrorCanvas.waitFor()
  const runningCanvas = await mirrorCanvas.elementHandle()
  let requests = 0
  await desktop.route('**' + analysisRoute, async (route) => {
    requests++
    const { priorities, ...payload } = route.request().postDataJSON()
    assert.deepEqual(payload, { consent: true, language: 'vi', groups: { independence: 1, work: 3, verification: 4, control: 1 } })
    assert.ok(['verify-primary-source', 'explain-before-reusing'].includes(priorities[0]))
    assert.deepEqual(priorities.slice(1), [behaviorTopics[secondScenario.id].cue])
    if (requests === 1) { await route.fulfill({ status: 503, json: { error: 'unavailable' } }); return }
    await delay(520)
    await route.fulfill({ json: analysis })
  })
  await answerAssessment(desktop, 1, runningCanvas)
  assert.equal(await mirrorCanvas.evaluate((canvas, previous) => canvas === previous, runningCanvas), true)
  await desktop.locator('.score-visual-value > [aria-hidden]').getByText('65%', { exact: true }).waitFor()
  assert.deepEqual(await desktop.locator('.dimension-list strong').allTextContents(), ['25%', '75%', '100%', '100%', '25%'])
  const workDimension = desktop.locator('.dimension-list button').nth(1)
  await workDimension.focus()
  await desktop.keyboard.press('Enter')
  assert.equal(await workDimension.getAttribute('aria-pressed'), 'true')
  await desktop.locator('#mirror-dimension-note').getByText(/việc đơn giản/).waitFor()
  assert.equal(requests, 0)
  await desktop.getByRole('link', { name: 'Dùng gợi ý có sẵn' }).click()
  assert.equal(requests, 0)
  await desktop.getByText('Thông tin quyền riêng tư', { exact: true }).click()
  await desktop.getByText(/Google xử lý bốn điểm nhóm/).waitFor()
  await desktop.getByRole('button', { name: 'Đồng ý phân tích' }).click()
  await desktop.getByText(/Dịch vụ phân tích bằng AI tạm thời gián đoạn/).waitFor()
  await desktop.getByRole('button', { name: 'Thử lại phân tích' }).click()
  assert.ok(await desktop.getByRole('button', { name: 'Đang phân tích…' }).isDisabled())
  await desktop.getByText('Nhận xét được hỗ trợ bởi AI.').waitFor()
  assert.equal(requests, 2)
  await desktop.getByRole('link', { name: 'Đọc nhận xét đã cập nhật' }).click()
  await desktop.getByRole('heading', { name: 'Điểm mạnh của bạn' }).waitFor()
  assert.deepEqual(await desktop.locator('.mirror-analysis-notes ul li').allTextContents(),
    [...analysis.strengths, ...analysis.areasForImprovement].map(({ title, description }) => `${title}. ${description}`))
  assert.equal(await desktop.locator('.mirror-overview').count(), 0)
  await desktop.getByRole('heading', { name: 'Giải pháp dành riêng cho bạn' }).waitFor()
  assert.equal(await desktop.locator('.mirror-recommendation-list > li').count(), 3)
  assert.equal(await desktop.getByText(/Gemini/i).count(), 0)
  await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await delay(320)
  await capture(desktop, 'mirror-result-1440')
  await desktop.locator('.mirror-dimensions').scrollIntoViewIfNeeded()
  await delay(320)
  await capture(desktop, 'mirror-dimensions-1440')
  await desktop.reload()
  await desktop.getByText('13/20 điểm').waitFor()
  const destination = desktop.locator('.result-destination').first()
  await destination.click()
  await desktop.waitForURL('**/ai-drive')
  await go(desktop, '/danh-gia/ket-qua', assessmentResult)
  await desktop.getByRole('button', { name: 'Đồng ý phân tích' }).click()
  await desktop.getByRole('button', { name: 'Hủy phân tích' }).click()
  await desktop.getByRole('button', { name: 'Đồng ý phân tích' }).waitFor()
  await desktop.getByRole('button', { name: 'Đánh giá lại' }).click()
  await assessmentCase(desktop, 0)
  assert.ok(await next.isDisabled())
  await go(desktop, '/danh-gia/ket-qua', assessmentIntro)
  await go(desktop, '/khong-ton-tai', 'Lạc khỏi sân chơi?')
  await go(desktop, '/ai-co-trach-nhiem/tinh-huong/khong-co', 'Lạc khỏi sân chơi?')
  await desktop.close()

  const pages = [
    ['/', 'Bạn làm chủ AI hay AI làm chủ bạn?'],
    ['/kham-pha-ai', 'AI không xa lạ như bạn nghĩ.'],
    ['/ai-drive', driveTitle],
    ['/ai-co-trach-nhiem', 'Mỗi lựa chọn đều có ý nghĩa.'],
    ['/danh-gia', assessmentIntro],
  ]
  for (const width of [1920, 1440, 1366, 1024, 768, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' })
    observe(page)
    for (const [route, title] of pages) {
      await go(page, route, title)
      await noOverflow(page, `${route} @ ${width}`)
      if (route === '/ai-drive') {
        assert.equal(await page.locator('.drive-canvas canvas').count(), 0)
        await page.locator('.drive-flat-poster').evaluate((image) => image.decode())
        await page.getByRole('button', { name: 'Bắt đầu hành trình' }).click()
        await drivePhase(page, 'decision').waitFor()
        await noOverflow(page, `Drive @ ${width}`)
        assert.equal(await page.getByRole('group', { name: 'Chọn hướng đi' }).getByRole('button').count(), 3)
        if (width === 360) await driveRound(page, { correct: () => false })
      }
    }
    await go(page, '/danh-gia', assessmentIntro)
    assert.equal(await page.locator('.mirror-canvas canvas').count(), 0)
    assert.ok(await page.locator('.mirror-poster').evaluate((image) => image.complete && image.naturalWidth > 0))
    if (width === 390) await capture(page, 'mirror-intro-390')
    await page.getByRole('button', { name: 'Nhìn lại bản thân' }).click()
    await assessmentCase(page, 0)
    await noOverflow(page, `Câu hỏi @ ${width}`)
    if (width === 390) await capture(page, 'mirror-question-390')
    await answerAssessment(page)
    await noOverflow(page, `Kết quả @ ${width}`)
    if (width === 390) await capture(page, 'mirror-result-390')
    await go(page, '/', pages[0][1])
    await page.getByText('Góc nhìn tĩnh').waitFor()
    assert.equal(await page.locator('canvas').count(), 0)
    if (width <= 768) {
      await page.getByRole('button', { name: 'Mở menu' }).click()
      await page.getByRole('navigation', { name: 'Điều hướng di động' }).getByRole('link', { name: /Đánh giá bản thân/ }).waitFor()
      await page.keyboard.press('Escape')
      assert.ok(await page.getByRole('button', { name: 'Mở menu' }).evaluate((node) => node === document.activeElement))
      await page.getByRole('button', { name: 'Mở menu' }).click()
      await page.getByRole('navigation', { name: 'Điều hướng di động' }).getByRole('link', { name: /Khám phá/ }).click()
      await page.getByRole('heading', { name: pages[1][1] }).waitFor()
    }
    if (width === 390) { await go(page, '/', pages[0][1]); await capture(page, 'home-390') }
    await page.close()
    console.log(`Responsive ${width}px passed`)
  }
  const noWebgl = await browser.newPage()
  observe(noWebgl)
  await noWebgl.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await go(noWebgl, '/', pages[0][1])
  await noWebgl.getByText('Góc nhìn tĩnh').waitFor()
  assert.equal(await noWebgl.locator('canvas').count(), 0)
  await go(noWebgl, '/ai-drive', driveTitle)
  assert.equal(await noWebgl.locator('.drive-renderer').getAttribute('data-render'), '2d')
  await noWebgl.locator('.drive-flat-poster').evaluate((image) => image.decode())
  await noWebgl.getByRole('button', { name: 'Bắt đầu hành trình' }).click()
  await driveRound(noWebgl, { correct: () => true })
  console.log(`AI Drive 2D with WebGL disabled passed ${MAX_DRIVE_SCORE} points and ${QUESTIONS_PER_RUN * coinsPerReward} coins.`)
  assert.equal(await noWebgl.locator('.drive-canvas canvas').count(), 0)
  await go(noWebgl, '/danh-gia', assessmentIntro)
  assert.equal(await noWebgl.locator('.mirror-canvas canvas').count(), 0)
  await noWebgl.waitForFunction(() => document.querySelector('.mirror-poster')?.naturalWidth > 0)
  await noWebgl.getByRole('button', { name: 'Nhìn lại bản thân' }).click()
  await answerAssessment(noWebgl)
  assert.equal(await noWebgl.locator('.mirror-canvas canvas').count(), 0)
  assert.equal(await noWebgl.locator('.dimension-list strong').count(), 5)
  await noWebgl.close()
  const touch = await browser.newPage({ viewport: { width: 390, height: 850 }, isMobile: true, hasTouch: true })
  observe(touch)
  await go(touch, '/ai-drive', driveTitle)
  const touchCanvas = touch.locator('.drive-renderer[data-render="webgl"] canvas')
  await touchCanvas.waitFor({ timeout: 20000 })
  const liveTouchCanvas = await touchCanvas.elementHandle()
  await noOverflow(touch, 'Live Drive intro on mobile')
  await touch.getByRole('button', { name: 'Bắt đầu hành trình' }).tap()
  await drivePhase(touch, 'decision').waitFor()
  await capture(touch, 'drive-mobile-junction-390')
  await driveRound(touch, { correct: (index) => index < 3, canvas: liveTouchCanvas, mobile: true })
  await noOverflow(touch, 'Live Drive results on mobile')
  await capture(touch, 'drive-mobile-results-390')
  await touch.close()
  console.log('AI Drive mobile swipe, touch steering and full round passed.')
  assert.deepEqual(failures, [], 'Browser emitted errors or local requests failed')
  console.log('Functional browser scenarios and console/network assertions passed.')
} finally { await browser.close() }
