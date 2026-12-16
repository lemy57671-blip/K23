import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function HomeEffects({ scope, magnetic, started }: {
  scope: RefObject<HTMLDivElement | null>
  magnetic: RefObject<HTMLSpanElement | null>
  started: number
}) {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (performance.now() - started < 450) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.hero-line', { yPercent: 80, opacity: 0, duration: .65, stagger: .09 })
          .from('.hero-support', { y: 13, opacity: 0, duration: .42, stagger: .06 }, '-=.34')
      }

      gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((item) => {
        gsap.from(item, { y: 27, autoAlpha: .45, duration: .65, ease: 'power2.out',
          scrollTrigger: { trigger: item, start: 'top 92%', once: true } })
      })
      gsap.from('.gallery-image', { clipPath: 'inset(13% 0 0 round 13px)', duration: .75, stagger: .07, ease: 'power2.out',
        scrollTrigger: { trigger: '.gallery-track', start: 'top 90%', once: true } })
      gsap.fromTo('.drive-home-bay img', { xPercent: -6, yPercent: 3 }, { xPercent: 2, yPercent: -2, ease: 'none',
        scrollTrigger: { trigger: '.drive-home', start: 'top 93%', end: 'bottom 38%', scrub: .35 } })

      const button = magnetic.current
      if (!button) return
      const moveX = gsap.quickTo(button, 'x', { duration: .34, ease: 'power3.out' })
      const moveY = gsap.quickTo(button, 'y', { duration: .34, ease: 'power3.out' })
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        const box = button.getBoundingClientRect()
        moveX((event.clientX - box.left - box.width / 2) * .12)
        moveY((event.clientY - box.top - box.height / 2) * .19)
      }
      const reset = () => { moveX(0); moveY(0) }
      button.addEventListener('pointermove', move)
      button.addEventListener('pointerleave', reset)
      return () => {
        button.removeEventListener('pointermove', move)
        button.removeEventListener('pointerleave', reset)
      }
    }, scope.current ?? undefined)
    return () => media.revert()
  }, { scope, dependencies: [started] })
  return null
}
