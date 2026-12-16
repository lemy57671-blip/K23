import { ArrowDown, ArrowUpRight, ChevronDown, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { paths } from '../../data/content'
import { MAX_DRIVE_SCORE } from './config'
import { DriveAnswerDetails } from './DriveAnswerDetails'
import { knowledgeScore, type Run } from './game'
import { topics } from './questions'

gsap.registerPlugin(useGSAP)

const percentFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

export function DriveResultHero({ run, quiet, again }: { run: Run; quiet: boolean; again: () => void }) {
  const section = useRef<HTMLDivElement>(null)
  const output = useRef<HTMLSpanElement>(null)
  const pointOutput = useRef<HTMLSpanElement>(null)
  const { correct, total, percent, points } = knowledgeScore(run.questions, run.picks)
  const fraction = !Number.isInteger(percent)
  const accuracy = percentFormat.format(percent) + '%'
  useGSAP(() => {
    if (quiet) return
    const meter = { value: 0, points: 0 }
    gsap.timeline()
      .from('[data-drive-score]', { yPercent: 106, duration: .72, ease: 'power4.out' })
      .to(meter, { value: percent, points, duration: .83, ease: 'power2.out', onUpdate: () => {
        if (output.current) output.current.textContent = (fraction ? percentFormat.format(meter.value) : Math.round(meter.value)) + '%'
        if (pointOutput.current) pointOutput.current.textContent = String(Math.round(meter.points))
      } }, 0)
  }, { scope: section, dependencies: [percent, points, quiet, fraction], revertOnUpdate: true })

  return <div className="drive-result-hero" ref={section}>
    <p className="drive-micro">HUMAN CONTROL</p>
    <h1 tabIndex={-1} data-drive-focus>Bạn đã về đích.</h1>
    <p className="drive-score" data-fraction={fraction}><span className="sr-only">{accuracy} trả lời chính xác</span><span ref={output} aria-hidden="true" data-drive-score>{accuracy}</span></p>
    <p className="drive-points">{correct}/{total} câu trả lời đúng</p>
    <p className="drive-final-points">
      <span className="sr-only">{points} trên {MAX_DRIVE_SCORE} điểm</span><span ref={pointOutput} data-drive-total aria-hidden="true">{points}</span><span aria-hidden="true">/{MAX_DRIVE_SCORE} điểm</span>
      <span className="drive-reward-summary"> · {run.coins} xu · {correct} hộp quà</span>
    </p>
    <p className="drive-result-note">AI là động cơ. Bạn là người cầm lái.</p>
    <div className="drive-result-actions">
      <button type="button" className="drive-button" onClick={again}><RotateCcw size={17} aria-hidden="true" /> Lái lại</button>
      <a className="drive-link" href="#drive-review">{correct < total ? 'Ôn lại câu sai' : 'Xem tổng kết'} <ArrowDown size={17} aria-hidden="true" /></a>
    </div>
  </div>
}

export function DriveReview({ run }: { run: Run }) {
  const entries = run.questions.map((question, index) => {
    const choice = question.options.find((option) => option.id === run.picks[index].choiceId)!
    const best = question.options.find((option) => option.id === question.best)!
    const topic = topics.find(({ id }) => id === question.topic)!.label
    return { question, index, choice, best, topic }
  })
  const missed = entries.filter(({ choice, best }) => choice.id !== best.id)
  const correct = entries.filter(({ choice, best }) => choice.id === best.id)

  return <section className="wrap drive-review" id="drive-review" aria-labelledby="drive-review-title">
    <div>
      <p className="drive-micro">{run.learned}/{run.questions.length} trạm đã hoàn thành</p>
      <h2 id="drive-review-title">Kiến thức cần ghi nhớ</h2>
      <Link className="drive-link" to={paths.home}>Về trang chủ <ArrowUpRight aria-hidden="true" size={16} /></Link>
    </div>
    <div>
      {missed.length ? <ul className="drive-review-list">
        {missed.map(({ question, index, choice, best, topic }) => <li key={question.id} className="drive-review-row">
          <span className="drive-review-number" aria-label={'Trạm ' + (index + 1)}>{String(index + 1).padStart(2, '0')}</span>
          <details>
            <summary><span><small>{topic}</small><span>{question.prompt}</span></span><ChevronDown size={17} aria-hidden="true" /></summary>
            <DriveAnswerDetails choice={choice} best={best} takeaway={question.takeaway} />
          </details>
        </li>)}
      </ul> : <p className="drive-review-empty">Bạn trả lời đúng tất cả câu hỏi trong lượt này.</p>}
      {!!correct.length && <details className="drive-review-correct">
        <summary>Kiến thức đã trả lời đúng ({correct.length}) <ChevronDown size={17} aria-hidden="true" /></summary>
        <ul className="drive-review-topics">
          {correct.map(({ question, topic }) => <li key={question.id}><strong>{topic}</strong><p>{question.takeaway}</p></li>)}
        </ul>
      </details>}
    </div>
  </section>
}
