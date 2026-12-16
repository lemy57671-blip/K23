import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { Color, Group, InstancedMesh, MathUtils, Object3D, Vector3, type CubicBezierCurve3 } from 'three'
import { coinPositions } from './course'
import type { DriveRig } from './driveMotion'

const gold = '#ffbf42'
const paleGold = '#ffe59a'
const cream = '#f8f0d9'
const cobalt = '#243cc4'
const accents = [gold, '#e1edab', '#829eff', '#ef9380', cream]

export function KnowledgePillar({ at, rig }: { at: Vector3; rig: DriveRig }) {
  const moving = useRef<Group>(null)
  const piston = useRef<Group>(null)
  useFrame((_state, dt) => {
    if (!moving.current || !piston.current || rig.frozen) return
    const t = MathUtils.smoothstep(rig.junction, .13, .82)
    moving.current.position.y = MathUtils.damp(moving.current.position.y, -1.1 + t * 8.95, 9, dt)
    moving.current.visible = t > .03
    piston.current.visible = t > .03
    piston.current.scale.y = Math.max(.025, t)
  })
  return <group position={at}>
    <group ref={piston} visible={false}>
      {[-1, 1].map(side => <group key={side} position={[side * 3.55, 0, 0]}>
        <mesh position={[0, .19, 0]}><boxGeometry args={[.92, .44, 1.14]} /><meshStandardMaterial color="#a0ade2" metalness={.32} roughness={.42} /></mesh>
        <mesh position={[0, 3.90, 0]}><boxGeometry args={[.46, 7.65, .54]} /><meshStandardMaterial color={cobalt} metalness={.28} roughness={.43} /></mesh>
        <mesh position={[0, 3.98, .285]}><boxGeometry args={[.09, 7.15, .05]} /><meshStandardMaterial color="#a6b9ff" emissive="#8fafff" emissiveIntensity={.45} /></mesh>
        <mesh position={[0, 5.83, .015]}><boxGeometry args={[.62, .48, .65]} /><meshStandardMaterial color="#d0dcfa" metalness={.32} roughness={.36} /></mesh>
      </group>)}
    </group>
    <group ref={moving} position={[0, -1.1, 0]} visible={false}>
      <mesh><boxGeometry args={[7.78, 1.28, .50]} /><meshStandardMaterial color={cobalt} metalness={.25} roughness={.37} /></mesh>
      <mesh position={[0, 0, .26]}><boxGeometry args={[7.48, 1.07, .045]} /><meshStandardMaterial color="#d9e2ff" emissive="#809aff" emissiveIntensity={.14} /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 3.67, 0, .31]}>
        <boxGeometry args={[.045, .87, .048]} /><meshStandardMaterial color="#dff3a9" emissive="#c6ed6e" emissiveIntensity={.9} />
      </mesh>)}
    </group>
  </group>
}

export function CoinRun({ path, rig, hud }: { path: CubicBezierCurve3; rig: DriveRig; hud: RefObject<HTMLSpanElement | null> }) {
  const coins = useRef<InstancedMesh>(null)
  const rims = useRef<InstancedMesh>(null)
  const centers = useMemo(() => coinPositions.map((t) => path.getPointAt(t)), [path])
  const scratch = useMemo(() => ({ piece: new Object3D(), target: new Vector3() }), [])
  const flight = useRef<number[]>([])
  const time = useRef(0)
  useFrame(({ camera, size, gl }, dt) => {
    if (!coins.current || !rims.current || rig.frozen) return
    time.current += Math.min(.045, dt)
    const progress = rig.path === path ? rig.distance / path.getLength() : 0
    const box = hud.current?.getBoundingClientRect()
    const view = gl.domElement.getBoundingClientRect()
    const x = box ? (box.left + box.width / 2 - view.left) / size.width : .88
    const y = box ? (box.top + box.height / 2 - view.top) / size.height : .11
    scratch.target.set(x * 2 - 1, 1 - y * 2, .94).unproject(camera)
    centers.forEach((at, i) => {
      let t = flight.current[i] ?? 0
      if (progress >= coinPositions[i] || t > 0) t = Math.min(1, t + dt * 2.25)
      flight.current[i] = t
      const piece = scratch.piece
      piece.position.set(at.x, at.y + 1.02 + Math.sin(time.current * 3 + i) * .18, at.z)
      piece.position.lerp(scratch.target, t * t)
      piece.position.y += Math.sin(t * Math.PI) * .73
      const scale = Math.max(0, rig.reward * (1 - t) ** 1.35)
      piece.scale.setScalar(scale)
      piece.rotation.set(Math.PI / 2, 0, time.current * 4.4 + i * .83 + t * 3.5, 'YXZ')
      piece.rotateOnWorldAxis(coinAxis, time.current * 4.2 + i * .55)
      piece.updateMatrix()
      coins.current!.setMatrixAt(i, piece.matrix)
      rims.current!.setMatrixAt(i, piece.matrix)
    })
    coins.current.instanceMatrix.needsUpdate = true
    rims.current.instanceMatrix.needsUpdate = true
    coins.current.visible = rims.current.visible = rig.reward > .025
  })
  return <>
    <instancedMesh visible={false} ref={coins} args={[undefined, undefined, coinPositions.length]} frustumCulled={false}>
      <cylinderGeometry args={[.34, .34, .11, 28]} /><meshStandardMaterial color={gold} emissive="#925a14" emissiveIntensity={.26} metalness={.65} roughness={.23} />
    </instancedMesh>
    <instancedMesh visible={false} ref={rims} args={[undefined, undefined, coinPositions.length]} frustumCulled={false}>
      <cylinderGeometry args={[.242, .242, .128, 24]} /><meshStandardMaterial color={paleGold} metalness={.51} roughness={.24} />
    </instancedMesh>
  </>
}

const coinAxis = new Vector3(0, 1, 0)

type BurstProps = { at: Vector3; progress: () => number; kind: 'confetti' | 'mud' | 'water'; count?: number }
export function Burst({ at, progress, kind, count = 24 }: BurstProps) {
  const pool = useRef<InstancedMesh>(null)
  const part = useMemo(() => new Object3D(), [])
  const palette = kind === 'mud' ? ['#8f5540', '#ba7752', '#59341f'] : kind === 'water' ? ['#bdedff', '#86bce9', '#e3fbfb'] : accents
  useFrame(() => {
    if (!pool.current) return
    const t = progress()
    pool.current.visible = t > 0 && t < 1
    if (!pool.current.visible) return
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996323
      const speed = (.65 + i % 7 * .14) * (kind === 'confetti' ? 2.1 : 1.8)
      const lift = kind === 'confetti' ? 3.7 : 3.1
      part.position.set(Math.cos(angle) * speed * t, (.66 + i % 4 * .21) * t * lift - 2.25 * t * t, Math.sin(angle) * speed * t)
      part.rotation.set(t * (4 + i % 8), angle, (i % 5 - 2) * t * 4)
      const scale = (1 - t) * (.12 + i % 5 * .046)
      part.scale.set(scale, scale * (kind === 'confetti' ? .38 : 1.38), scale)
      part.updateMatrix()
      pool.current.setMatrixAt(i, part.matrix)
    }
    pool.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={(node) => {
    pool.current = node
    if (node) palette.forEach((_color, i) => {
      for (let j = i; j < count; j += palette.length) node.setColorAt(j, colors[palette[i]])
    })
  }} args={[undefined, undefined, count]} position={at} visible={false} frustumCulled={false}>
    {kind === 'confetti' ? <boxGeometry args={[1, 1, .5]} /> : <icosahedronGeometry args={[1, 0]} />}
    <meshStandardMaterial metalness={kind === 'confetti' ? .35 : .09} roughness={kind === 'mud' ? .82 : .34} />
  </instancedMesh>
}

const colors = Object.fromEntries([...accents, '#8f5540', '#ba7752', '#59341f', '#bdedff', '#86bce9', '#e3fbfb'].map(color => [color, new Color(color)]))

export function Treasure({ at, rig, finale = false }: { at: Vector3; rig: DriveRig; finale?: boolean }) {
  const box = useRef<Group>(null)
  const hinge = useRef<Group>(null)
  const glow = useRef<Group>(null)
  const time = useRef(0)
  useFrame((_state, dt) => {
    if (!box.current || !hinge.current || !glow.current || rig.frozen) return
    time.current += Math.min(dt, .05)
    const open = Math.min(1, finale ? rig.chest : rig.gift)
    const reveal = finale ? rig.celebration : rig.reward * (1 - rig.pickup * .91)
    box.current.visible = reveal > .02
    box.current.scale.setScalar(Math.max(.001, reveal) * (finale ? 1.36 : .78))
    box.current.rotation.y = finale ? -.28 + Math.sin(time.current * .87) * .18 : Math.sin(time.current * 1.82) * .24
    box.current.position.y = (finale ? .28 : .59) + Math.sin(time.current * 3) * .12 + open * .22
    hinge.current.rotation.x = -open * 1.8
    glow.current.scale.setScalar(open)
    glow.current.rotation.y = time.current * .5
  })
  const tint = finale ? '#2746ca' : '#d3dfaa'
  return <group position={at}>
    <group ref={box} visible={false}>
      <mesh position={[0, .28, 0]}><boxGeometry args={[1.53, .54, 1.02]} /><meshStandardMaterial color={tint} metalness={.25} roughness={.3} /></mesh>
      <mesh position={[0, .56, 0]}><boxGeometry args={[1.35, .035, .84]} /><meshStandardMaterial color={gold} emissive="#ffa835" emissiveIntensity={.58} /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * .50, .295, .008]}>
        <boxGeometry args={[.13, .58, 1.04]} /><meshStandardMaterial color={gold} metalness={.5} roughness={.23} />
      </mesh>)}
      <mesh position={[0, .40, .53]}><boxGeometry args={[.20, .22, .07]} /><meshStandardMaterial color={paleGold} metalness={.56} roughness={.22} /></mesh>
      <group ref={hinge} position={[0, .64, -.54]}>
        <mesh position={[0, .02, .53]}><boxGeometry args={[1.63, .18, 1.08]} /><meshStandardMaterial color={tint} metalness={.3} roughness={.29} /></mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * .5, .083, .54]}>
          <boxGeometry args={[.13, .085, 1.08]} /><meshStandardMaterial color={paleGold} metalness={.56} roughness={.21} />
        </mesh>)}
        {!finale && [-1, 1].map(side => <mesh key={side} rotation={[0, .5, side * -.65]} position={[side * .19, .18, .54]}>
          <torusGeometry args={[.16, .041, 10, 24]} /><meshStandardMaterial color={gold} metalness={.43} roughness={.24} />
        </mesh>)}
      </group>
      <group ref={glow} position={[0, .63, 0]} scale={0}>
        {[0, 1, 2].map(i => <mesh key={i} position={[0, .54, 0]} rotation={[0, i * Math.PI / 3, 0]}>
          <planeGeometry args={[.74 + i * .12, 1.43]} /><shaderMaterial transparent depthWrite={false} side={2}
            vertexShader={glowVertex} fragmentShader={glowFragment} />
        </mesh>)}
      </group>
    </group>
    <Burst at={burstOffset} kind="confetti" progress={() => finale ? rig.chest : Math.min(1, rig.pickup)} />
  </group>
}
const burstOffset = new Vector3(0, 1.24, 0)
const glowVertex = `varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`
const glowFragment = `varying vec2 q; void main(){ float halfWidth=.18+.31*q.y; float beam=1.-smoothstep(halfWidth*.4,halfWidth,abs(q.x-.5)); gl_FragColor=vec4(1.,.76,.29,beam*pow(1.-q.y,1.5)*.43); }`

export function FinaleCoins({ at, rig, count }: { at: Vector3; rig: DriveRig; count: number }) {
  const heading = useRef<InstancedMesh>(null)
  const spinner = useMemo(() => new Object3D(), [])
  const time = useRef(0)
  const shown = Math.min(count, 10)
  useFrame((_state, dt) => {
    if (!heading.current || rig.frozen) return
    time.current += Math.min(dt, .05)
    for (let i = 0; i < shown; i++) {
      const theta = i * Math.PI * 2 / shown + time.current * .62
      const raise = 1.25 + rig.chest * (1.11 + i % 4 * .28)
      spinner.position.set(Math.cos(theta) * 2.9, raise + Math.sin(time.current * 1.8 + i) * .31, Math.sin(theta) * 2.63)
      spinner.scale.setScalar(rig.chest)
      spinner.rotation.set(Math.PI * .5, theta * 2.2, time.current * 2.4)
      spinner.updateMatrix()
      heading.current.setMatrixAt(i, spinner.matrix)
    }
    heading.current.instanceMatrix.needsUpdate = true
  })
  if (!shown) return null
  return <instancedMesh ref={heading} args={[undefined, undefined, shown]} position={at} frustumCulled={false}>
    <cylinderGeometry args={[.24, .24, .086, 22]} /><meshStandardMaterial color={gold} metalness={.72} roughness={.22} />
  </instancedMesh>
}
