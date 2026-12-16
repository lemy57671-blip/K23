import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'
import type { AnalysisContent } from './analysisSchema'
import type { MirrorWorld } from './mirrorWorld'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function useMirrorStory(scope: RefObject<HTMLElement | null>, world: MirrorWorld, quiet: boolean, analysis: AnalysisContent, personalized: boolean) {
  useGSAP(() => {
    const root = scope.current
    if (!root || quiet) return
    const insights = root.querySelector<HTMLElement>('[data-mirror-insights]')
    const closing = root.querySelector<HTMLElement>('.mirror-close')
    const stage = root.closest('.mirror')
    if (!insights || !closing || !stage) return
    const media = gsap.matchMedia()
    media.add('(min-width: 761px)', () => {
      gsap.timeline({
        scrollTrigger: { trigger: insights, start: 'top 95%', endTrigger: closing, end: 'top 83%', scrub: .16 },
      })
        .fromTo(world, { scroll: 0 }, { scroll: .94, duration: 1, ease: 'none' }, 0)
        .fromTo(stage, { '--mirror-story-drift': '0%' }, { '--mirror-story-drift': '46.6%', duration: .37, ease: 'power1.inOut' }, 0)
    })
    return () => { media.revert(); world.scroll = 0 }
  }, { scope, dependencies: [world, quiet], revertOnUpdate: true })

  useGSAP(() => {
    const root = scope.current
    if (!root || quiet) return
    root.querySelectorAll<HTMLElement>('[data-story-line]').forEach((line) => {
      gsap.fromTo(line, { yPercent: 42 }, {
        yPercent: 0, duration: .65, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: line.parentElement, start: 'top 89%', once: true },
      })
    })
    root.querySelectorAll<HTMLElement>('[data-story-study]').forEach((study) => {
      const emblem = study.querySelector('.mirror-study-emblem')
      if (!emblem) return
      gsap.fromTo(emblem, { clipPath: 'ellipse(12% 0% at 50% 52%)', rotate: -24 }, {
        clipPath: 'ellipse(76% 70% at 50% 52%)', rotate: 0, duration: .64, ease: 'power2.out', clearProps: 'clipPath,transform',
        scrollTrigger: { trigger: study, start: 'top 91%', once: true },
      })
    })
    if (personalized) {
      gsap.fromTo('[data-analysis-reveal]', { opacity: .65, y: 4 }, {
        opacity: 1, y: 0, duration: .3, stagger: .05, ease: 'power2.out', clearProps: 'opacity,transform',
      })
      ScrollTrigger.refresh(true)
    }
  }, { scope, dependencies: [quiet, analysis, personalized], revertOnUpdate: true })
}
