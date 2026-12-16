export type MirrorScreen = 'intro' | 'question' | 'completion' | 'result'
export type MirrorPose = {
  x: number; y: number; mx: number; my: number; zoom: number; mobileZoom: number;
  yaw: number; roll: number; morph: number; energy: number; separation: number; spread: number; light: number
}

const reflection = { x: .226, y: .015, mx: 0, my: -.18, zoom: 1.055, mobileZoom: .89, yaw: -.31, roll: -.23, morph: .18, energy: .82, separation: 0, spread: .04, light: 1.03 }
const question = { x: -.261, y: .058, mx: .17, my: .355, zoom: .79, mobileZoom: .425, yaw: .23, roll: -.22, morph: .25, energy: .30, separation: 0, spread: .08, light: .98 }
const chapters = [
  {},
  { morph: .59, yaw: .37, roll: -.12, energy: .46, light: 1.12 },
  { morph: .49, yaw: .12, roll: -.26, separation: 1, spread: .53, light: 1.07 },
  { morph: .36, yaw: -.16, roll: -.07, separation: 1, spread: .69, light: 1.16 },
  { morph: .79, yaw: .14, roll: .11, separation: 1, spread: .23, light: 1.10 },
] satisfies Partial<MirrorPose>[]

export const portalPose: Partial<MirrorPose> = {
  x: 0, y: 0, mx: 0, my: 0, zoom: 2.65, mobileZoom: 2.32, yaw: 0, roll: 0, morph: 1.12, energy: 1, light: 1.33,
}

export function poseFor(screen: MirrorScreen, step = 0): MirrorPose {
  if (screen === 'question') return { ...question, ...chapters[Math.floor(step / 2)], y: question.y + (step % 2 ? .025 : 0) }
  if (screen === 'completion') return { ...reflection, x: 0, y: .075, my: .10, zoom: .93, mobileZoom: .89, yaw: .18, roll: .37, morph: .85, energy: .95, separation: 1, spread: .88, light: 1.2 }
  if (screen === 'result') return { ...reflection, x: .234, y: .06, my: -.21, zoom: .91, mobileZoom: .76, yaw: -.23, roll: -.10, morph: .82, energy: .47, separation: 1, spread: .054, light: 1.15 }
  return { ...reflection }
}

export function createWorld(screen: MirrorScreen, step: number) {
  return { pose: poseFor(screen, step), pointer: { x: 0, y: 0 }, ripple: { at: -10, x: 0, y: 0, strength: 0 }, scroll: 0 }
}

export type MirrorWorld = ReturnType<typeof createWorld>

export function disturb(world: MirrorWorld, strength: number, x = 0, y = 0) {
  world.ripple = { at: performance.now() / 1000, x, y, strength }
}
