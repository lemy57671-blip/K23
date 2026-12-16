import { CubicBezierCurve3, Vector3 } from 'three'
import { QUESTIONS_PER_RUN } from './config.ts'
import type { Lane } from './game.ts'

const profiles = [[0, .13], [-3.25, .64], [2.5, 1.85], [-1.8, .54], [3.3, 1.41], [0, .13], [-2.6, 1.20], [1.55, .42]]
const y = .13
const v = (x: number, z: number, height = y) => new Vector3(x, height, z)
const curve = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => {
  const result = new CubicBezierCurve3(a, b, c, d)
  result.arcLengthDivisions = 160
  return result
}

// Every shared endpoint has a forward tangent. These are also the paths used to extrude the road.
const toward = (point: Vector3, distance: number) => point.clone().add(v(0, -distance, 0))
export const garagePosition = v(0, 0)
export const stationSpacing = 54
export const coinPositions = [.19, .36, .53, .70] as const
export const laneOffset = (lane: Lane) => (lane - 1) * 1.76

function firstSection(path: CubicBezierCurve3, t: number) {
  const a = path.v0.clone().lerp(path.v1, t)
  const b = path.v1.clone().lerp(path.v2, t)
  const c = path.v2.clone().lerp(path.v3, t)
  const ab = a.clone().lerp(b, t)
  return curve(path.v0, a, ab, ab.clone().lerp(b.lerp(c, t), t))
}

export const gates = Array.from({ length: QUESTIONS_PER_RUN }, (_, index) => {
  const [x, height] = profiles[index % profiles.length]
  const stop = v(x, -21 - stationSpacing * index, height)
  const line = toward(stop, 4.8)
  const join = v(x + (index % 2 ? 1.1 : -.85), stop.z - 34, stop.y)
  const runway = curve(stop, toward(stop, 1.5), toward(line, -1.5), line)
  const board = v(x, stop.z - 3.5, stop.y)
  const exits = ([0, 1, 2] as const).map((lane) => {
    const offset = (lane - 1) * 8.35
    const side = lane === 0 ? -1 : 1
    const entry = v(x + laneOffset(lane), line.z, line.y)
    const marker = v(x + offset, stop.z - 15, stop.y)
    const rewardEnd = v(marker.x + side * 1.15, stop.z - 25.6, stop.y)
    const recovery = v(marker.x + side * 3.05, stop.z - 23, stop.y)
    const landing = v(recovery.x, stop.z - 29.1, stop.y)
    const review = curve(marker, toward(marker, 2.8), toward(recovery, -2.85), recovery)
    return {
      marker, rewardEnd, recovery, landing, side,
      out: curve(entry, toward(entry, 2.25), toward(marker, -3.3), marker),
      straight: curve(marker, toward(marker, 6), toward(join, -7.4), join),
      reward: curve(marker, toward(marker, 3.7), toward(rewardEnd, -3.6), rewardEnd),
      rewardMerge: curve(rewardEnd, toward(rewardEnd, 2.65), toward(join, -2.8), join),
      review,
      mudApproach: firstSection(review, .50),
      lift: curve(recovery, toward(recovery, 1.8), toward(landing, -1.8), landing),
      rejoin: curve(landing, toward(landing, 1.65), toward(join, -1.65), join),
    }
  })
  return { stop, join, runway, board, exits }
})
export const approaches = gates.map(({ stop }, index) => {
  const start = index ? gates[index - 1].join : garagePosition
  const before = v(stop.x, stop.z + 5.6, stop.y)
  return {
    road: curve(start, toward(start, 6), toward(before, -7), before),
    brake: curve(before, toward(before, 1.7), toward(stop, -1.7), stop),
  }
})
const last = gates.at(-1)!.join
export const finishPosition = v(last.x, last.z - 27, .52)
export const finishRoad = curve(last, toward(last, 10), toward(finishPosition, -8), finishPosition)
export const finishGate = finishRoad.getPointAt(.72)
export const groundDepth = Math.abs(finishPosition.z) + 140

export function directionFor(index: number, lane: Lane, correct: boolean) {
  const branch = gates[index].exits[lane]
  return { out: branch.out, action: correct ? branch.reward : branch.review, merge: correct ? branch.rewardMerge : branch.rejoin }
}
