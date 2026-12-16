import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type RefObject } from 'react'
import { disturb, portalPose, poseFor, type MirrorPose, type MirrorScreen, type MirrorWorld } from './mirrorWorld'

gsap.registerPlugin(useGSAP, ScrollTrigger)

type Transition = {
  kind: 'portal' | 'question' | 'completion' | 'scene'
  destination: MirrorScreen
  step: number
  direction?: number
  swap: (screen: MirrorScreen) => void
  finish: () => void
}

function targets(root: HTMLElement, selector: string) {
  return root.querySelectorAll<HTMLElement>(selector)
}

export function useMirrorMotion(root: RefObject<HTMLDivElement | null>, world: MirrorWorld, quiet: boolean) {
  const active = useRef<gsap.core.Timeline | null>(null)
  const incoming = useRef<gsap.core.Timeline | null>(null)
  const opening = useRef<gsap.core.Timeline | null>(null)
  const departure = useRef<gsap.core.Tween | null>(null)
  const stopped = useRef(false)

  function reveal(rootElement: HTMLDivElement, quick = false) {
    incoming.current?.kill()
    const lines = targets(rootElement, '[data-mirror-line]')
    const natural = targets(rootElement, '[data-mirror-reveal]')
    const options = targets(rootElement, '[data-mirror-option]')
    const timeline = gsap.timeline()
    const duration = quick ? .29 : .55
    if (lines.length) timeline.fromTo(lines, { yPercent: 104 }, { yPercent: 0, duration, stagger: .032, ease: 'power3.out', clearProps: 'transform' }, 0)
    if (natural.length) timeline.fromTo(natural, { y: 12, opacity: .3 }, { y: 0, opacity: 1, duration, stagger: .026, ease: 'power2.out', clearProps: 'transform,opacity' }, .025)
    if (options.length) timeline.fromTo(options, { y: 17, opacity: .08 }, { y: 0, opacity: 1, duration: .27, stagger: .025, ease: 'power3.out', clearProps: 'transform,opacity' }, .04)
    incoming.current = timeline
  }

  function clear() {
    stopped.current = true
    opening.current?.kill()
    active.current?.kill()
    incoming.current?.kill()
    departure.current?.kill()
    active.current = null
    const element = root.current
    if (!element) return
    const overlay = element.querySelector<HTMLElement>('.mirror-portal')
    if (overlay) gsap.set(overlay, { clearProps: 'visibility,clipPath,backgroundPosition' })
    gsap.set(targets(element, '[data-mirror-line],[data-mirror-reveal],[data-mirror-option]'), { clearProps: 'transform,opacity' })
  }

  useGSAP(() => {
    const element = root.current
    if (!element || quiet || stopped.current || element.dataset.screen !== 'intro') return
    const pose = world.pose
    const end = poseFor('intro')
    Object.assign(pose, { x: .25, mx: .06, y: .05, my: -.19, zoom: 1.91, mobileZoom: 1.47, yaw: .61, roll: -.39, light: .76 })
    const lines = targets(element, '[data-mirror-line]')
    const timeline = gsap.timeline({ onComplete: () => { stopped.current = true } })
      .to(pose, { ...end, duration: 1.62, ease: 'power3.out' }, 0)
      .fromTo(lines, { yPercent: 103 }, { yPercent: 0, duration: .81, stagger: .09, ease: 'power4.out', clearProps: 'transform' }, .27)
      .fromTo(targets(element, '[data-mirror-reveal]'), { y: 8, opacity: .80 }, { y: 0, opacity: 1, duration: .42, stagger: .046, clearProps: 'transform,opacity' }, .34)
    opening.current = timeline
    return () => timeline.kill()
  }, { scope: root, dependencies: [quiet], revertOnUpdate: true })

  useGSAP(() => () => {
    active.current?.kill()
    incoming.current?.kill()
    departure.current?.kill()
  }, { scope: root })

  function run({ kind, destination, step, direction = 1, swap, finish }: Transition) {
    const element = root.current
    if (!element || active.current) return
    clear()
    world.scroll = 0
    const end = poseFor(destination, step)
    if (quiet) {
      Object.assign(world.pose, end)
      swap(destination)
      finish()
      return
    }

    const timeline = gsap.timeline({ onComplete: () => { active.current = null; finish() } })
    active.current = timeline
    const lines = targets(element, '[data-mirror-line]')
    const natural = targets(element, '[data-mirror-reveal], [data-mirror-option]')
    const hide = (duration: number) => {
      if (lines.length) timeline.to(lines, { yPercent: -108, duration, ease: 'power2.in' }, 0)
      if (natural.length) timeline.to(natural, { y: -9 * direction, opacity: 0, duration, stagger: { amount: .035 }, ease: 'power1.in' }, 0)
    }
    const cue = (screen: MirrorScreen, time: number, quick = false) => {
      timeline.call(() => { swap(screen); reveal(element, quick) }, undefined, time)
    }
    const move = (pose: Partial<MirrorPose>, duration: number, at: number, ease = 'power3.inOut') => {
      timeline.to(world.pose, { ...pose, duration, ease }, at)
    }

    if (kind === 'portal') {
      const surface = element.querySelector<HTMLElement>('.mirror-portal')
      const from = matchMedia('(max-width: 760px)').matches ? '50% 66%' : '72% 48%'
      const to = matchMedia('(max-width: 760px)').matches ? '67% 20%' : '24% 44%'
      hide(.29)
      move({ yaw: 0, roll: .04, light: 1.23, zoom: 1.18, mobileZoom: 1.05 }, .29, 0)
      timeline.call(() => disturb(world, 1.58, .0, -.05), undefined, .12)
      move(portalPose, .61, .13)
      if (surface) timeline.fromTo(surface,
        { visibility: 'visible', clipPath: `circle(0% at ${from})`, backgroundPosition: '65% 38%' },
        { clipPath: `circle(128% at ${from})`, backgroundPosition: '21% 67%', duration: .54, ease: 'power3.in' }, .2)
      cue(destination, .735)
      move(end, .58, .735, 'power3.out')
      if (surface) timeline.fromTo(surface,
        { clipPath: `circle(138% at ${to})` },
        { clipPath: `circle(0% at ${to})`, backgroundPosition: '76% 30%', duration: .57, ease: 'power3.out', immediateRender: false, clearProps: 'visibility,clipPath,backgroundPosition' }, .745)
      return
    }

    if (kind === 'completion') {
      hide(.23)
      move(poseFor('completion'), .67, 0)
      timeline.call(() => disturb(world, 1.25), undefined, .12)
      cue('completion', .21)
      move({ yaw: -.22, roll: -.015, y: .12, my: .095, spread: .10, morph: .5, light: 1.33 }, .63, .69)
      timeline.call(() => {
        departure.current = gsap.to(targets(element, '[data-mirror-line]'), { yPercent: -103, duration: .20, ease: 'power2.in' })
      }, undefined, 1.08)
      cue(destination, 1.30)
      move(end, .72, 1.24, 'power3.out')
      return
    }

    if (kind === 'question') {
      hide(.15)
      timeline.call(() => disturb(world, .57, direction * .36, 0), undefined, .11)
      move(end, .58, 0)
      cue(destination, .185, true)
      return
    }

    hide(.18)
    move(end, .56, 0)
    cue(destination, .22, true)
  }

  function snap(screen: MirrorScreen, step: number) {
    clear()
    world.scroll = 0
    Object.assign(world.pose, poseFor(screen, step))
  }

  return { run, snap, active }
}
