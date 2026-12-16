import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import { disturb, type MirrorWorld } from './mirrorWorld'

const Scene = lazy(() => import('./MirrorScene'))

class MirrorBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

export function MirrorStage({ world, reduced, paused, busy, onToggle, revision }: {
  world: MirrorWorld; reduced: boolean; paused: boolean; busy: boolean; onToggle: () => void; revision: string
}) {
  const field = useRef<HTMLDivElement>(null)
  const [supported, setSupported] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = field.current
    if (!node || reduced) return
    let intersecting = false
    const update = () => setVisible(intersecting && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; update() })
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    const contextLost = (event: Event) => { event.preventDefault(); setFailed(true) }
    node.addEventListener('webglcontextlost', contextLost, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      node.removeEventListener('webglcontextlost', contextLost, true)
    }
  }, [reduced])

  useEffect(() => {
    if (!visible || reduced || supported || failed) return
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      if (!context) { setFailed(true); return }
      context.getExtension('WEBGL_lose_context')?.loseContext()
      setSupported(true)
    } catch { setFailed(true) }
  }, [visible, reduced, supported, failed])

  const live = !reduced && supported && !failed
  return <div ref={field} className="mirror-stage" data-render={live && ready ? 'webgl' : 'poster'}>
    <div className="mirror-field" aria-hidden="true">
      <div className="mirror-orbit mirror-orbit--outer" />
      <div className="mirror-orbit mirror-orbit--inner" />
      <span className="mirror-plot mirror-plot--a">+</span>
      <span className="mirror-plot mirror-plot--b">+</span>
      <div className="mirror-contact" />
    </div>
    <img className="mirror-poster" src={`${import.meta.env.BASE_URL}images/the-mirror.webp`} width="760" height="760" alt="" />
    {live && <div className="mirror-render" aria-hidden="true">
      <MirrorBoundary onFailure={() => setFailed(true)}>
        <Suspense fallback={null}>
          <Scene world={world} active={visible && !paused} onReady={() => setReady(true)} revision={revision} />
        </Suspense>
      </MirrorBoundary>
    </div>}
    {live && ready && !paused && <button type="button" className="mirror-input" aria-label="Tạo gợn trên tấm gương" disabled={busy}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return
        const rect = event.currentTarget.getBoundingClientRect()
        world.pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2
        world.pointer.y = ((event.clientY - rect.top) / rect.height - .5) * 2
      }}
      onPointerLeave={() => { world.pointer.x = 0; world.pointer.y = 0 }}
      onClick={(event) => {
        if (!event.detail) { disturb(world, .85); return }
        const rect = event.currentTarget.getBoundingClientRect()
        disturb(world, .85, ((event.clientX - rect.left) / rect.width - .5) * 1.4, ((rect.bottom - event.clientY) / rect.height - .5) * 1.8)
      }} />}
    {live && ready && <button type="button" className="mirror-motion-control" disabled={busy} onClick={onToggle} aria-label={paused ? 'Tiếp tục chuyển động gương' : 'Tạm dừng chuyển động gương'}>
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
    </button>}
  </div>
}
