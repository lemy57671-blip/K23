import { useReducedMotion } from 'motion/react'
import { useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { paths } from '../../data/content'
import { AssessmentIntro } from './AssessmentIntro'
import { AssessmentQuestion } from './AssessmentQuestion'
import { AssessmentResult } from './AssessmentResult'
import { useMirrorMotion } from './mirrorMotion'
import { MirrorStage } from './MirrorStage'
import { createWorld, type MirrorScreen } from './mirrorWorld'
import { findOption, getQuestion, questionIds, type OptionId } from './questions'
import { calculateScore } from './scoring'
import { createDraft, readDraft, saveDraft, type Draft } from './session'
import './assessment.css'

function screenFor(path: string, draft: Draft | null): MirrorScreen {
  if (path === paths.assessmentStart) return draft?.completed ? 'result' : 'question'
  if (path === paths.assessmentResult && draft?.completed) return 'result'
  return 'intro'
}

function pathFor(screen: MirrorScreen) {
  if (screen === 'question') return paths.assessmentStart
  if (screen === 'result') return paths.assessmentResult
  return paths.assessment
}

function motionStep(draft: Draft | null) {
  return draft ? questionIds.indexOf(draft.questionOrder[draft.step]) : 0
}

export default function Assessment() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, '')
  const navigate = useNavigate()
  const reduced = !!useReducedMotion()
  const [draft, setDraft] = useState(readDraft)
  const [screen, setScreen] = useState(() => screenFor(path, draft))
  const [world] = useState(() => createWorld(screen, motionStep(draft)))
  const [busy, setBusy] = useState(false)
  const [portal, setPortal] = useState(false)
  const [paused, setPaused] = useState(false)
  const shell = useRef<HTMLDivElement>(null)
  const commandedPath = useRef<string | null>(null)
  const quiet = reduced || paused
  const motion = useMirrorMotion(shell, world, quiet)
  const score = useMemo(() => draft?.completed ? calculateScore(draft.answers, draft.questionOrder) : null, [draft])

  const syncRoute = useEffectEvent((current: string) => {
    if (commandedPath.current === current) { commandedPath.current = null; return }
    const wanted = screenFor(current, draft)
    if (current !== pathFor(wanted)) {
      navigate(pathFor(wanted), { replace: true })
      return
    }
    const next = wanted === 'question' && !draft ? readDraft() ?? createDraft() : draft
    if (next && next !== draft) persist(next)
    if (wanted === screen && next === draft) return
    motion.snap(wanted, motionStep(next))
    setBusy(false)
    setPortal(false)
    setScreen(wanted)
    window.scrollTo({ top: 0, behavior: 'instant' })
  })

  useLayoutEffect(() => { syncRoute(path) }, [path])

  const syncQuiet = useEffectEvent(() => {
    if (quiet && !busy) motion.snap(screen, motionStep(draft))
  })
  useLayoutEffect(() => { syncQuiet() }, [quiet])

  function persist(next: Draft) {
    if (next !== draft) setDraft(next)
    saveDraft(next)
  }

  function travel(kind: 'portal' | 'question' | 'completion' | 'scene', destination: MirrorScreen, next = draft, direction = 1) {
    if (busy || motion.active.current) return
    const destinationPath = pathFor(destination)
    setBusy(!quiet)
    setPortal(kind === 'portal' && !quiet)
    motion.run({
      kind, destination, step: motionStep(next), direction,
      swap: (target) => {
        flushSync(() => {
          setScreen(target)
          if (next && target !== 'completion' && (next !== draft || target === 'question')) persist(next)
        })
        window.scrollTo({ top: 0, behavior: 'instant' })
        if (target === destination && destinationPath !== path) {
          commandedPath.current = destinationPath
          navigate(destinationPath, { replace: kind === 'completion' || screen === 'result' })
        }
      },
      finish: () => {
        flushSync(() => {
          setPortal(false)
          setBusy(false)
        })
        const root = shell.current
        if (root?.contains(document.activeElement) || document.activeElement === document.body) {
          root?.querySelector<HTMLElement>('.mirror-content h1')?.focus({ preventScroll: true })
        }
      },
    })
  }

  function select(option: OptionId) {
    if (busy || !draft) return
    const question = getQuestion(draft.questionOrder[draft.step])
    if (findOption(question, option)) persist({ ...draft, answers: { ...draft.answers, [question.id]: option } })
  }

  return <div ref={shell} className="assessment mirror" data-screen={screen} data-state={portal ? 'portal' : screen} data-busy={busy} data-quiet={quiet}>
    <MirrorStage world={world} reduced={reduced} paused={paused} busy={busy} onToggle={() => setPaused(!paused)} revision={`${screen}-${motionStep(draft)}`} />
    <div className="mirror-content" inert={busy}>
      {screen === 'intro' && <AssessmentIntro onEnter={() => travel(score ? 'scene' : 'portal', score ? 'result' : 'question', draft ?? createDraft())} />}
      {screen === 'question' && draft && <AssessmentQuestion key={draft.questionOrder[draft.step]} draft={draft} onSelect={select}
        onExit={() => travel('scene', 'intro')}
        onMove={(step) => travel('question', 'question', { ...draft, step }, Math.sign(step - draft.step))}
        onComplete={() => {
          if (calculateScore(draft.answers, draft.questionOrder)) travel('completion', 'result', { ...draft, completed: true })
        }} />}
      {screen === 'completion' && <section className="mirror-completion" aria-label="Kết thúc bài tự đánh giá">
        <h1 className="mirror-mask" tabIndex={-1}><span data-mirror-line>Nhìn lại chính mình.</span></h1>
      </section>}
      {screen === 'result' && draft && score && <AssessmentResult key={draft.id} score={score} world={world} quiet={quiet} onRestart={() => travel('scene', 'question', createDraft(Math.random, draft.questionOrder))} />}
    </div>
    <div className="mirror-portal" aria-hidden="true" />
  </div>
}
