import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Flag } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type PointerEvent } from 'react'
import { Modal } from '../../components/Modal'
import { DriveReview, DriveResultHero } from './DriveResults'
import { DriveAnswerDetails } from './DriveAnswerDetails'
import { DriveStage } from './DriveStage'
import { DriveHud } from './DriveHud'
import { useDriveMotion } from './driveMotion'
import { drawRound, driveReducer, initialRun, lanes, steeringEnabled, type Lane, type Phase } from './game'
import { POINTS_PER_CORRECT_ANSWER, QUESTIONS_PER_RUN } from './config'
import { topics, type TopicId } from './questions'
import './drive.css'

const arrows = [ArrowLeft, ArrowUp, ArrowRight] as const
const status: Partial<Record<Phase, string>> = {
  starting: 'Khởi hành', driving: 'Đang trên đường', approaching: 'Sắp đến ngã rẽ',
  committing: 'Qua cổng xác nhận', merging: 'Nhập lại đường chính', finishing: 'HUMAN CONTROL',
}

export default function DriveExperience() {
  const [run, dispatch] = useReducer(driveReducer, initialRun)
  const [hidden, setHidden] = useState(document.hidden)
  const quiet = !!useReducedMotion()
  const container = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const signRefs = useRef<(HTMLButtonElement | null)[]>([])
  const questionRef = useRef<HTMLElement>(null)
  const coinRef = useRef<HTMLSpanElement>(null)
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const lastSwipe = useRef(-Infinity)
  const previous = useRef<string[]>([])
  const omittedTopics = useRef<TopicId[]>([])
  const runId = useRef(0)
  const starting = useRef(false)
  const rig = useDriveMotion(run, dispatch, container, quiet, hidden)
  const { phase, index, paused, selected } = run
  const question = run.questions[index]
  const pick = run.picks[index]
  const lastPick = run.picks[index - 1]
  const choice = question?.options.find((option) => option.id === pick?.choiceId)
  const best = question?.options.find((option) => option.id === question.best)
  const correct = !!choice && choice.id === question.best
  const playable = phase !== 'intro' && phase !== 'results'
  const canSteer = steeringEnabled(phase)
  const showQuestion = phase === 'approaching' || canSteer
  const [exitMenu, setExitMenu] = useState(false)
  const showFeedback = phase === 'feedback' || phase === 'rescuing'

  useLayoutEffect(() => {
    const surface = screen.current
    const hud = surface?.querySelector<HTMLElement>('.drive-hud')
    const identity = hud?.querySelector<HTMLElement>('.drive-hud-identity')
    const controls = hud?.querySelector<HTMLElement>('.drive-hud-right')
    if (!surface || !hud || !identity || !controls) return
    const region = questionRef.current
    const board = region?.querySelector<HTMLElement>('.drive-situation')
    const signs = [...(region?.querySelectorAll<HTMLElement>('.drive-sign') ?? [])]
    const measure = () => {
      const area = surface.getBoundingClientRect()
      const identityBox = identity.getBoundingClientRect()
      const controlsBox = controls.getBoundingClientRect()
      const identityReach = identityBox.right - area.left
      const reach = Math.max(identityReach, area.right - controlsBox.left)
      const bottom = hud.getBoundingClientRect().bottom - area.top
      const boardHeight = board?.offsetHeight ?? 0
      const signHeights = signs.map((sign) => sign.offsetHeight)
      surface.style.setProperty('--drive-hud-edge', Math.ceil(reach) + 'px')
      surface.style.setProperty('--drive-hud-bottom', Math.ceil(bottom) + 'px')
      surface.style.setProperty('--drive-identity-edge', Math.ceil(identityReach) + 'px')
      surface.style.setProperty('--drive-controls-bottom', Math.ceil(controlsBox.bottom - area.top) + 'px')
      if (boardHeight) region?.style.setProperty('--drive-board-height', boardHeight + 'px')
      signs.forEach((sign, index) => sign.style.setProperty('--drive-sign-height', signHeights[index] + 'px'))
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const item of [surface, hud, identity, controls, board, ...signs]) {
      if (item) observer.observe(item)
    }
    return () => observer.disconnect()
  }, [playable, showQuestion, canSteer])

  useEffect(() => {
    const visibilityChanged = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', visibilityChanged)
    return () => document.removeEventListener('visibilitychange', visibilityChanged)
  }, [])

  useEffect(() => {
    if (phase === 'intro' || phase === 'results') starting.current = false
  }, [phase])

  useEffect(() => {
    if (!canSteer || paused || hidden) return
    const steer = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return
      const fromField = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))
      if (fromField) return
      const lane = lanes.findIndex(({ key, arrow }) => event.key === arrow || event.key.toUpperCase() === key)
      if (lane < 0) return
      event.preventDefault()
      dispatch({ type: 'choose', lane: lane as Lane })
    }
    window.addEventListener('keydown', steer)
    return () => window.removeEventListener('keydown', steer)
  }, [canSteer, paused, hidden])

  useLayoutEffect(() => {
    if (phase === 'intro' || phase === 'starting' || phase === 'results') window.scrollTo({ top: 0, behavior: 'instant' })
    if (phase === 'decision' || phase === 'feedback' || phase === 'results') {
      container.current?.querySelector<HTMLElement>('[data-drive-focus]')?.focus({ preventScroll: true })
    }
  }, [phase])

  function start() {
    if (starting.current) return
    const questions = drawRound(Math.random, previous.current, omittedTopics.current)
    previous.current = questions.map(({ id }) => id)
    const omitted = topics.find(({ id }) => !questions.some(({ topic }) => id === topic))!
    omittedTopics.current.push(omitted.id)
    if (omittedTopics.current.length === topics.length) omittedTopics.current = []
    starting.current = true
    dispatch({ type: 'start', id: ++runId.current, questions })
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (canSteer && !paused && event.pointerType === 'touch') {
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
  }
  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== event.pointerId || !canSteer || paused) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    lastSwipe.current = performance.now()
    dispatch({ type: 'choose', lane: Math.max(0, Math.min(2, (selected ?? 1) + Math.sign(dx))) as Lane })
  }
  function touchSign(event: PointerEvent<HTMLButtonElement>, lane: Lane) {
    const start = gesture.current
    if (event.pointerType !== 'touch' || !start || start.id !== event.pointerId ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 16) return
    lastSwipe.current = -Infinity
    dispatch({ type: 'choose', lane })
  }
  function pause(exit = false) {
    setExitMenu(exit)
    dispatch({ type: 'pause' })
  }

  return <div className="drive" ref={container} data-phase={phase} data-paused={paused} data-lane={selected} data-route={pick ? correct ? 'correct' : 'recovery' : 'main'}>
    <div className="drive-screen" ref={screen} onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={() => { gesture.current = null }}>
      <DriveStage rig={rig} phase={phase} index={index} lane={pick?.lane} correct={correct}
        topic={topics.findIndex(({ id }) => id === question?.topic)}
        previous={lastPick && { lane: lastPick.lane, correct: lastPick.choiceId === run.questions[index - 1].best }}
        quiet={quiet} frozen={paused || hidden} selected={selected} coins={run.coins}
        overlays={{ signs: signRefs, question: questionRef, coin: coinRef }} />
      <div className="drive-light-leak" aria-hidden="true" />
      {(phase === 'intro' || phase === 'starting') && <section className="drive-hero" inert={phase === 'starting'}>
        <h1><span className="drive-mask"><span data-drive-opening>AI DRIVE<span className="drive-dot">.</span></span></span></h1>
        <p className="drive-subtitle">Bạn là người cầm lái.</p>
        <p className="drive-lead">{QUESTIONS_PER_RUN} ngã rẽ. Kiểm tra cách bạn sử dụng AI.</p>
        <button type="button" className="drive-button drive-start" onClick={start}>Bắt đầu hành trình <ArrowUpRight size={19} aria-hidden="true" /></button>
        <small>Khoảng 2–3 phút</small>
      </section>}

      {playable && <DriveHud run={run} quiet={quiet} coin={coinRef} onPause={() => pause()} onExit={() => pause(true)} />}

      {showQuestion && <section className="drive-choice" ref={questionRef} aria-labelledby="drive-question-title">
        <div className="drive-situation">
          <h2 id="drive-question-title" data-drive-focus tabIndex={-1}>{question.prompt}</h2>
        </div>
        {canSteer && <div className="drive-signs" role="group" aria-label="Chọn hướng đi">
          {question.exits.map((option, i) => {
            const Icon = arrows[i]
            const control = lanes[i]
            return <button type="button" className="drive-sign" key={option.id} data-lane={control.id}
              aria-pressed={selected === i}
              ref={(node) => { signRefs.current[i] = node }} aria-keyshortcuts={control.key + ' ' + control.arrow}
              aria-label={control.label + ': ' + option.text}
              onPointerUp={(event) => touchSign(event, i as Lane)}
              onClick={(event) => {
                if (event.detail > 0 && performance.now() - lastSwipe.current < 380) return
                dispatch({ type: 'choose', lane: i as Lane })
              }}>
              <Icon aria-hidden="true" size={23} />
              <span>{option.label}</span>
              <kbd aria-hidden="true">{control.key}</kbd>
            </button>
          })}
        </div>}
        {canSteer && <p className="drive-steering-hint">
          <span className="drive-hint-keys">{selected === undefined ? 'A · W · D hoặc chọn biển chỉ đường' : 'Có thể đổi làn trước vạch'}</span>
          <span className="drive-hint-touch">{selected === undefined ? 'Vuốt ngang hoặc chạm để chọn hướng' : 'Có thể đổi làn trước vạch'}</span>
        </p>}
      </section>}

      {showFeedback && choice && best && <section className="drive-feedback" aria-labelledby="drive-feedback-title"
        data-closing={phase === 'rescuing'} inert={phase === 'rescuing'}>
        <div className="drive-feedback-rule" aria-hidden="true"><Flag size={22} /></div>
        <div>
          <h2 id="drive-feedback-title" data-drive-focus tabIndex={-1}>{correct ? 'Chính xác! +' + POINTS_PER_CORRECT_ANSWER + ' điểm' : 'Úi! Bạn đã chọn nhầm đường.'}</h2>
          {correct ? <p className="drive-takeaway">{choice.reason}</p> : <DriveAnswerDetails choice={choice} best={best} takeaway={question.takeaway} />}
          <div className="drive-feedback-actions">
            <button type="button" className="drive-button" onClick={() => dispatch({ type: 'continue' })}>{!correct ? 'Giải cứu xe & tiếp tục' : index + 1 === QUESTIONS_PER_RUN ? 'Về đích' : 'Lái tiếp'} <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
      </section>}

      {phase === 'rescuing' && <button type="button" className="drive-road-status drive-rescue-skip" onClick={() => dispatch({ type: 'skip-rescue' })}>Bỏ qua cứu hộ <ArrowRight size={15} aria-hidden="true" /></button>}

      {status[phase] && <div className={'drive-road-status' + (phase === 'finishing' ? ' drive-road-status--finish' : '')} role="status">
        {phase === 'finishing' ? <><Flag aria-hidden="true" size={24} />{status[phase]}</> : status[phase]}
      </div>}
      {phase === 'results' && <DriveResultHero run={run} quiet={quiet} again={start} />}
      <a href="#drive-review" className="drive-to-review" hidden={phase !== 'results'} aria-label="Cuộn đến bài học"><ArrowDown size={18} aria-hidden="true" /></a>
    </div>

    {phase === 'results' && <DriveReview run={run} />}

    {paused && <Modal title={exitMenu ? 'Thoát lượt chơi?' : 'Tạm dừng hành trình'} onClose={() => dispatch({ type: 'pause' })}>
      <div className="drive-pause-actions">
        <button type="button" className="drive-button" onClick={() => dispatch({ type: 'pause' })}>Lái tiếp <ArrowRight size={16} aria-hidden="true" /></button>
        <button type="button" className="button button--outline" onClick={() => dispatch({ type: 'exit' })}>Thoát lượt chơi</button>
      </div>
    </Modal>}
  </div>
}
