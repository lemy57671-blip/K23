import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { Crosshair, MoveUpRight } from 'lucide-react'

const Scene = lazy(() => import('./ThinkingScene'))

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

export function ThinkingObject() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [active, setActive] = useState(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const attitude = useRef({ x: 0, y: 0, drag: 0, scroll: 0 })
  const previous = useRef<number | null>(null)
  useEffect(() => {
    if (reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if ((navigator.hardwareConcurrency || 8) <= 2) return
    const testCanvas = document.createElement('canvas')
    const gl = testCanvas.getContext('webgl2')
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      setEnabled(true)
    }
  }, [reduce])
  useEffect(() => {
    const element = panel.current
    if (!element || !enabled || reduce) return
    let visible = true
    const update = () => setActive(visible && !document.hidden)
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    const scroll = () => { attitude.current.scroll = Math.min(window.scrollY / Math.max(innerHeight, 1), 1) }
    watch.observe(element)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('scroll', scroll, { passive: true })
    scroll()
    return () => {
      watch.disconnect()
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('scroll', scroll)
    }
  }, [enabled, reduce])
  useEffect(() => {
    const element = panel.current
    const lose = (event: Event) => {
      event.preventDefault()
      setFailed(true)
    }
    element?.addEventListener('webglcontextlost', lose, true)
    return () => element?.removeEventListener('webglcontextlost', lose, true)
  }, [])

  const live = enabled && !reduce && !failed
  return <div className="object-stage" ref={panel}
    onPointerMove={(event) => {
      if (!live) return
      const bounds = event.currentTarget.getBoundingClientRect()
      attitude.current.x = 2 * (event.clientX - bounds.left) / bounds.width - 1
      attitude.current.y = 2 * (event.clientY - bounds.top) / bounds.height - 1
      if (previous.current !== null) {
        attitude.current.drag += (event.clientX - previous.current) * .012
        previous.current = event.clientX
      }
    }}
    onPointerDown={(event) => {
      if (!live || !event.isPrimary || event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return
      previous.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    }}
    onPointerUp={() => { previous.current = null }}
    onPointerCancel={() => { previous.current = null }}
    onPointerLeave={() => { attitude.current.x = 0; attitude.current.y = 0; previous.current = null }}
  >
    <div className="stage-orbit stage-orbit--one" aria-hidden="true" /><div className="stage-orbit stage-orbit--two" aria-hidden="true" />
    <span className="stage-cross stage-cross--top" aria-hidden="true">+</span><span className="stage-cross stage-cross--bottom" aria-hidden="true">+</span>
    <div className="object-shadow" aria-hidden="true" />
    <picture className={`object-fallback ${live && ready ? 'object-fallback--hidden' : ''}`}>
      <source srcSet={`${import.meta.env.BASE_URL}images/thinking-object.webp`} type="image/webp" />
      <img src={`${import.meta.env.BASE_URL}images/thinking-fallback.svg`} alt="Hai vòng gốm xanh và trắng đan vào nhau, bên cạnh một viên cầu xanh chanh" width="640" height="540" onError={(event) => {
        const picture = event.currentTarget.parentElement
        picture?.querySelector('source')?.remove()
        event.currentTarget.src = `${import.meta.env.BASE_URL}images/thinking-fallback.svg`
      }} />
    </picture>
    {live && <div className={`object-canvas ${ready ? 'object-canvas--ready' : ''}`} aria-hidden="true">
      <SceneBoundary onFailure={() => setFailed(true)}><Suspense fallback={null}>
        <Scene attitude={attitude} active={active} onReady={() => setReady(true)} />
      </Suspense></SceneBoundary>
    </div>}
    <div className="stage-caption"><span><Crosshair size={15} aria-hidden="true" /> Khối tư duy</span>
      {live && ready ? <button type="button" aria-label="Xoay khối tư duy" onClick={() => { attitude.current.drag += Math.PI / 3 }}>
        Kéo để xoay <MoveUpRight size={14} aria-hidden="true" />
      </button> : <span>Góc nhìn tĩnh <MoveUpRight size={14} aria-hidden="true" /></span>}
    </div>
  </div>
}
