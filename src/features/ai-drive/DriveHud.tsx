import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Check, Coins, LogOut, Pause, X } from 'lucide-react'
import { useRef, type RefObject } from 'react'
import { MAX_DRIVE_SCORE } from './config'
import { knowledgeScore, type Run } from './game'

gsap.registerPlugin(useGSAP)

const stepLabels = {
  pending: 'Chưa trả lời',
  current: 'Trạm hiện tại',
  correct: 'Trả lời đúng',
  incorrect: 'Trả lời sai',
} as const

const twoDigits = (value: number) => String(value).padStart(2, '0')

function DrivePoints({ points, quiet }: { points: number; quiet: boolean }) {
  const output = useRef<HTMLElement>(null)
  useGSAP(() => {
    const node = output.current
    if (!node) return
    const meter = { value: Number(node.textContent) || 0 }
    if (quiet || points === 0 || points === meter.value) {
      node.textContent = String(points)
      return
    }
    gsap.to(meter, { value: points, duration: .52, ease: 'power2.out', onUpdate: () => {
      node.textContent = String(Math.round(meter.value))
    } })
  }, { dependencies: [points, quiet], revertOnUpdate: true })
  return <p className="drive-hud-score">
    <span className="sr-only" aria-live="polite">{points} trên {MAX_DRIVE_SCORE} điểm</span>
    <strong ref={output} aria-hidden="true">0</strong><small aria-hidden="true">/{MAX_DRIVE_SCORE}<span> điểm</span></small>
  </p>
}

function DriveProgress({ run, quiet }: { run: Run; quiet: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  const { index, phase, picks, questions, collectedHere } = run
  const waitingForCoin = phase === 'branch' && picks[index]?.choiceId === questions[index]?.best && collectedHere === 0
  const shown = waitingForCoin ? picks.slice(0, index) : picks
  const correct = shown.filter(({ choiceId }, step) => choiceId === questions[step].best).length
  const previous = useRef({ index, answered: shown.length, correct })

  useGSAP(() => {
    const prior = previous.current
    previous.current = { index, answered: shown.length, correct }
    if (quiet || !panel.current) return
    if (index !== prior.index) {
      gsap.fromTo('.drive-progress-station', { opacity: .45, y: 3 }, { opacity: 1, y: 0, duration: .28, ease: 'power2.out' })
    }
    if (shown.length > prior.answered) {
      const step = panel.current.querySelector('[data-step="' + shown.length + '"]')
      if (step) {
        gsap.fromTo(step.querySelector('.drive-progress-fill'), { scaleX: .18 }, { scaleX: 1, duration: .32, ease: 'power2.out' })
        gsap.fromTo(step, { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(1.6)' })
      }
    }
    if (correct > prior.correct) {
      gsap.fromTo('.drive-progress-count', { scale: .74, y: 3 }, { scale: 1, y: 0, duration: .33, ease: 'back.out(1.8)' })
    }
  }, { scope: panel, dependencies: [index, shown.length, correct, quiet], revertOnUpdate: true })

  return <div className="drive-mileage" ref={panel}>
    <div className="drive-progress-header">
      <span className="drive-progress-label">Tiến độ</span>
      <p className="drive-progress-station"><strong>{twoDigits(index + 1)}</strong><small>/{twoDigits(questions.length)}</small></p>
    </div>
    <ol className="drive-progress-track" aria-label="Trạng thái từng trạm">
      {questions.map((question, step) => {
        const answer = shown[step]
        const state = answer ? answer.choiceId === question.best ? 'correct' : 'incorrect' : step === index ? 'current' : 'pending'
        return <li className="drive-progress-step" data-step={step + 1} data-state={state} key={question.id}>
          <span className="drive-progress-fill" aria-hidden="true" />
          {state === 'correct' && <Check className="drive-progress-mark" aria-hidden="true" size={10} strokeWidth={3} />}
          {state === 'incorrect' && <X className="drive-progress-mark" aria-hidden="true" size={10} strokeWidth={2.6} />}
          {state === 'current' && <span className="drive-progress-dot" aria-hidden="true" />}
          <span className="sr-only">Trạm {step + 1}. {stepLabels[state]}.</span>
        </li>
      })}
    </ol>
    <p className="drive-hud-correct" aria-hidden="true"><Check size={13} /> <strong className="drive-progress-count">{correct}</strong> câu đúng</p>
    <p className="sr-only" role="status">Trạm {index + 1} trên {questions.length}. {correct} câu đúng.</p>
  </div>
}

export function DriveHud({ run, quiet, coin, onPause, onExit }: {
  run: Run; quiet: boolean; coin: RefObject<HTMLSpanElement | null>; onPause: () => void; onExit: () => void
}) {
  const { points } = knowledgeScore(run.questions, run.picks)
  return <div className="drive-hud">
    <div className="drive-hud-identity">
      <span className="drive-wordmark" aria-label="AI Drive">AI DRIVE<span>.</span></span>
      <DriveProgress run={run} quiet={quiet} />
    </div>
    <div className="drive-hud-right">
      <DrivePoints points={points} quiet={quiet} />
      <span ref={coin} className="drive-hud-coins" role="img" aria-label={run.coins + ' xu'}>
        <Coins size={16} aria-hidden="true" /><strong key={run.coins} aria-hidden="true">{run.coins}</strong>
      </span>
      <button type="button" className="drive-icon" aria-label="Tạm dừng" onClick={onPause}><Pause size={17} aria-hidden="true" /></button>
      <button type="button" className="drive-icon drive-exit" aria-label="Thoát AI Drive" onClick={onExit}><LogOut size={17} aria-hidden="true" /></button>
    </div>
  </div>
}
