import { useLayoutEffect, useEffect, useEffectEvent, useState, useRef, type Dispatch, type RefObject } from 'react'
import gsap from 'gsap'
import { approaches, coinPositions, directionFor, finishRoad, gates, laneOffset } from './course'
import type { DriveAction, Run } from './game'
import type { CubicBezierCurve3 } from 'three'

function createRig() {
  return {
    path: null as CubicBezierCurve3 | null,
    distance: 0, lens: 0, reveal: 0, orbit: -.52, junction: 0, lights: .19, assembly: .24,
    pickup: 0, gate: 0, celebration: 0, idleSpin: 0, speed: 0,
    lateral: 0, drop: 0, stuck: 0, splash: 0, crater: 0, lift: 0, crane: 0, cable: 0, wash: 0,
    residue: 0, reward: 0, gift: 0, chest: 0,
    restart: 0, lane: -1, index: 0, frozen: false,
  }
}
export type DriveRig = ReturnType<typeof createRig>

export function useDriveMotion(run: Run, dispatch: Dispatch<DriveAction>, host: RefObject<HTMLDivElement | null>, quiet: boolean, hidden: boolean) {
  const [rig] = useState(createRig)
  const active = useRef<gsap.core.Timeline | null>(null)
  const { phase, index, id, paused, selected } = run
  const motion = useEffectEvent(() => {
    const compact = quiet && phase !== 'steering' ? .10 : 1
    const tl = gsap.timeline({
      paused: paused || hidden,
      onComplete: () => dispatch({ type: 'advance', id, phase, index }),
    })
    active.current = tl
    rig.index = index
    const pick = run.picks[index]
    const correct = pick?.choiceId === run.questions[index]?.best
    const route = pick ? directionFor(index, pick.lane, correct) : undefined
    const branch = pick && gates[index].exits[pick.lane]
    const animate = (to: Partial<DriveRig>, duration: number, at: number, ease = 'power2.inOut') =>
      tl.to(rig, { ...to, duration: duration * compact, ease }, at * compact)

    function roll(path: CubicBezierCurve3, duration: number, ease: string, at = 0) {
      tl.set(rig, { path, distance: 0 }, at * compact)
      animate({ distance: path.getLength() }, duration, at, ease)
    }

    switch (phase) {
      case 'intro': {
        Object.assign(rig, createRig(), { restart: id, reveal: .66, orbit: -1.18, idleSpin: -.12 })
        animate({ orbit: .16, reveal: 1, idleSpin: .26, assembly: .54, lights: .44 }, 1.67, 0, 'power3.out')
        const lines = host.current?.querySelectorAll('[data-drive-opening]')
        if (lines?.length && !quiet) {
          tl.fromTo(lines, { yPercent: 104 }, { yPercent: 0, duration: .74, stagger: .08, ease: 'power4.out', clearProps: 'transform' }, .22)
        }
        break
      }
      case 'starting':
        if (rig.path) Object.assign(rig, createRig(), { restart: id, reveal: 1 })
        animate({ lens: .23, reveal: .82, lights: 1.8, idleSpin: .02 }, .33, 0)
        animate({ lens: 1, assembly: 1, reveal: 1, orbit: 0 }, 1.06, .27, 'power3.inOut')
        break
      case 'driving':
        Object.assign(rig, { lane: -1, pickup: 0, gate: 0, crater: 0, splash: 0, reward: 0, gift: 0, wash: 0, crane: 0, cable: 0 })
        animate({ junction: 0, lights: .8 }, .5, 0)
        roll(approaches[index].road, index === 0 ? 2.4 : 1.94, 'power1.in')
        break
      case 'approaching':
        animate({ junction: 1 }, 1.12, 0, 'power3.out')
        roll(approaches[index].brake, 1.45, 'power2.out')
        break
      case 'steering':
        roll(gates[index].runway, 1.48, 'power1.inOut')
        animate({ junction: .91 }, .9, 0)
        break
      case 'committing': {
        if (selected === undefined) break
        const pending = gates[index].exits[selected]
        rig.lane = selected
        rig.lateral -= laneOffset(selected)
        animate({ junction: .48, lights: 1.28 }, .82, 0)
        animate({ lateral: 0 }, .33, 0, 'power2.out')
        roll(pending.out, 1.36, 'power1.inOut')
        break
      }
      case 'branch':
        if (!route) break
        animate({ junction: correct ? .05 : 0 }, .64, 0)
        if (correct) {
          const start = .57
          const duration = 2.24
          animate({ gate: 1, lights: 1.65 }, .54, 0, 'power2.out')
          animate({ reward: 1 }, .36, .12, 'power2.out')
          roll(route.action, duration, 'none', start)
          coinPositions.forEach((t, i) => tl.call(() => dispatch({ type: 'collect', id, index, coin: i + 1 }), [], (start + duration * t) * compact))
          animate({ gift: 1 }, .52, start + duration * .88, 'back.out(1.2)')
          animate({ pickup: 1 }, .53, start + duration * .97, 'power2.out')
        } else {
          animate({ crater: 1 }, .82, .12, 'power2.inOut')
          roll(route.action, 2.18, 'power1.out', .36)
          animate({ drop: .99 }, .67, 1.10, 'power2.in')
          animate({ drop: .81, stuck: 1, residue: 1 }, .67, 1.77, 'elastic.out(1, .65)')
          animate({ splash: 1 }, 1.03, 1.73, 'none')
        }
        break
      case 'rescuing':
        if (!branch) break
        animate({ crane: 1 }, .70, 0, 'power2.out')
        animate({ cable: 1 }, .63, .48, 'power2.inOut')
        animate({ stuck: 0, drop: 0, lift: 2.65 }, .76, 1.12, 'power2.inOut')
        roll(branch.lift, 1.04, 'power2.inOut', 1.81)
        animate({ lift: 0 }, .68, 2.73, 'power2.inOut')
        animate({ wash: 1, residue: 0 }, .78, 2.66, 'power2.out')
        animate({ cable: 0 }, .32, 3.40, 'power2.out')
        break
      case 'merging':
        if (!route) break
        Object.assign(rig, { stuck: 0, drop: 0, lift: 0, residue: 0 })
        animate({ pickup: 1, gate: 1, junction: 0 }, .65, 0)
        roll(route.merge, 1.63, 'power1.inOut')
        break
      case 'finishing':
        animate({ celebration: 1, lights: 1.72, junction: .03 }, 1.09, 0)
        roll(finishRoad, 3.18, 'power1.inOut', .34)
        animate({ lens: 0, orbit: .44, reveal: .89, idleSpin: .22 }, 1.46, 2.79, 'power3.inOut')
        animate({ chest: 1 }, .91, 3.88, 'power2.out')
        break
      case 'results':
        animate({ orbit: -.11, idleSpin: .27, lights: .7 }, 1.55, 0)
        break
      case 'decision':
      case 'feedback':
        break
    }
    return () => { if (active.current === tl) active.current = null; tl.kill() }
  })

  useLayoutEffect(() => motion(), [id, index, phase])
  useEffect(() => {
    if (phase !== 'steering' || selected === undefined || paused || hidden) return
    const steering = gsap.to(rig, { lateral: laneOffset(selected), duration: quiet ? .065 : .31, ease: 'power3.out' })
    return () => { steering.kill() }
  }, [phase, selected, paused, hidden, quiet, rig])

  useLayoutEffect(() => {
    rig.frozen = paused || hidden
    if (rig.frozen) active.current?.pause()
    else active.current?.resume()
  }, [paused, hidden, rig, phase])

  return rig
}
