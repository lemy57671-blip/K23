import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { formatPercent } from './scoring'

export function ScoreVisualization({ percent, quiet }: { percent: number; quiet: boolean }) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLSpanElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const offset = 100 - percent

  useGSAP(() => {
    if (quiet) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ticker = { value: 0 }
      gsap.timeline({ defaults: { duration: .88, ease: 'power2.out' } })
        .fromTo(ring.current, { strokeDashoffset: 100 }, { strokeDashoffset: offset }, 0)
        .to(ticker, { value: percent, onUpdate: () => {
          if (number.current) number.current.textContent = formatPercent(ticker.value)
        } }, 0)
        .fromTo(number.current, { yPercent: 56, scale: .94 }, { yPercent: 0, scale: 1, clearProps: 'transform' }, 0)
      return () => {
        if (number.current) number.current.textContent = formatPercent(percent)
      }
    })
    return () => media.revert()
  }, { scope, dependencies: [offset, percent, quiet], revertOnUpdate: true })

  return <div className="score-visual" ref={scope}>
    <svg className="score-ring" width="200" height="200" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="89" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray=".25 1.15" pathLength="100" />
      <circle ref={ring} className="score-ring-progress" cx="100" cy="100" r="89" fill="none" stroke="var(--mirror-blue)" strokeWidth="2.5"
        pathLength="100" strokeDasharray="100" strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 100 100)" visibility={percent ? 'visible' : 'hidden'} />
    </svg>
    <div className="score-visual-value mirror-mask">
      <span className="sr-only">{formatPercent(percent)}</span>
      <span ref={number} aria-hidden="true" data-count-line>{formatPercent(percent)}</span>
      <small>Chỉ số tự đánh giá</small>
    </div>
  </div>
}
