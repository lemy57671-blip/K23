import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { DriveRig } from './driveMotion'
import type { DriveOverlays } from './DriveScene'
import type { Lane, Phase } from './game'

const Scene = lazy(() => import('./DriveScene'))

class GraphicsBoundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.fail() }
  render() { return this.state.failed ? null : this.props.children }
}

function DriveFallback({ phase, lane, correct, selected }: { phase: Phase; lane?: Lane; correct: boolean; selected?: Lane }) {
  const outcome = lane === undefined ? 'none' : correct ? 'reward' : 'mud'
  return <div className="drive-flat" aria-hidden="true" data-flat-phase={phase} data-flat-lane={lane ?? selected ?? 1} data-flat-correct={correct}>
    <img src={`${import.meta.env.BASE_URL}images/ai-drive.webp`} width="1050" height="800" alt="" className="drive-flat-poster" />
    <div className="drive-map">
      <div className="drive-map-road" />
      <div className="drive-map-exit drive-map-exit--left" /><div className="drive-map-exit drive-map-exit--right" />
      <div className="drive-map-loop" />
      <div className="drive-map-props" data-outcome={outcome}>
        <span className="drive-map-coins"><i /><i /><i /><i /></span>
        <span className="drive-map-gift" />
        <span className="drive-map-mud" />
        <span className="drive-map-crane" />
      </div>
      <i className="drive-map-dot drive-map-dot--one" /><i className="drive-map-dot drive-map-dot--two" />
      <div className="drive-map-car"><i /><i /><i /><i /><b /></div>
    </div>
  </div>
}

export function DriveStage({ rig, phase, index, lane, correct, topic, previous, quiet, frozen, overlays, selected, coins }: {
  rig: DriveRig; phase: Phase; index: number; lane?: Lane; correct: boolean; topic: number
  previous?: { lane: Lane; correct: boolean }; quiet: boolean; frozen: boolean; overlays: DriveOverlays; selected?: Lane; coins: number
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = frame.current
    if (!node || quiet) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px 0px' })
    observer.observe(node)
    const lost = (event: Event) => { event.preventDefault(); setFailed(true) }
    node.addEventListener('webglcontextlost', lost, true)
    return () => { observer.disconnect(); node.removeEventListener('webglcontextlost', lost, true) }
  }, [quiet])

  useEffect(() => {
    if (!visible || quiet || available || failed) return
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      if (context) {
        context.getExtension('WEBGL_lose_context')?.loseContext()
        setAvailable(true)
      } else setFailed(true)
    } catch { setFailed(true) }
  }, [visible, quiet, available, failed])

  const live = available && !quiet && !failed
  const glReady = live && ready
  return <div ref={frame} className="drive-renderer" data-render={glReady ? 'webgl' : '2d'} aria-hidden="true">
    <DriveFallback phase={phase} lane={lane} correct={correct} selected={selected} />
    {live && <div className="drive-gl">
      <GraphicsBoundary fail={() => setFailed(true)}>
        <Suspense fallback={null}>
          <Scene rig={rig} phase={phase} index={index} lane={lane} correct={correct} topic={topic} previous={previous}
            active={visible && !frozen} overlays={overlays} coins={coins} onReady={() => setReady(true)} />
        </Suspense>
      </GraphicsBoundary>
    </div>}
  </div>
}
