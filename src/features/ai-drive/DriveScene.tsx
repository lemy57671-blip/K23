import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, MathUtils, Matrix4, Quaternion, SRGBColorSpace, Vector3, type PerspectiveCamera } from 'three'
import { approaches, directionFor, finishGate, finishPosition, finishRoad, garagePosition, gates, groundDepth, stationSpacing } from './course'
import { topics } from './questions'
import type { DriveRig } from './driveMotion'
import type { Lane, Phase } from './game'
import { Road, Trace } from './Road'
import { SmartCar } from './SmartCar'
import { CoinRun, FinaleCoins, KnowledgePillar, Treasure } from './ArcadeProps'
import { MudTrap, RescueRig } from './ObstacleScenery'

export type DriveOverlays = {
  signs: RefObject<(HTMLButtonElement | null)[]>
  question: RefObject<HTMLElement | null>
  coin: RefObject<HTMLSpanElement | null>
}

type Props = {
  rig: DriveRig; index: number; phase: Phase; lane?: Lane; correct: boolean; topic: number
  previous?: { lane: Lane; correct: boolean }
  active: boolean; overlays: DriveOverlays; onReady: () => void; coins: number
}

function FollowCamera({ rig, vehicle, overlays, active, onReady }: Pick<Props, 'rig' | 'overlays' | 'active' | 'onReady'> & { vehicle: RefObject<Group | null> }) {
  const eye = useRef(new Vector3(3, 2.5, 6))
  const look = useRef(new Vector3())
  const angles = useMemo(() => ({
    body: new Vector3(), forward: new Vector3(), focus: new Vector3(), desired: new Vector3(), studio: new Vector3(),
    studioLook: new Vector3(), projected: new Vector3(), up: new Vector3(0, 1, 0),
  }), [])
  const first = useRef(true)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => { invalidate() }, [invalidate, active])
  useFrame(({ camera, size }, delta) => {
    const car = vehicle.current
    if (!car) return
    const mobile = size.width < 760
    const dt = Math.min(delta || .016, .05)
    const { body, forward, focus, desired, studio, studioLook, projected, up } = angles
    body.copy(car.position)
    const yaw = car.rotation.y
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw))
    const closer = rig.junction
    const closeUp = Math.min(1, rig.stuck * .94 + rig.crane * .45)
    const rear = (mobile ? 7.0 + closer * 6.8 : 7.8 + closer * 6.7) - closeUp * 1.45
    desired.copy(body).addScaledVector(forward, -rear)
    desired.x += rig.crane * 1.52
    desired.y += 4.25 + closer * 6.5 + (mobile ? .35 : 0) + rig.crane * .63
    focus.copy(body).addScaledVector(forward, 6.5 + closer * 5.9 - closeUp * 4.45)
    focus.y += .48 - closer * .13 + rig.crane * .65
    const span = 6.8 * rig.reveal + (mobile ? 1.08 : .45)
    studio.set(Math.sin(rig.orbit + .71) * span, 1.24 + 2.16 * rig.reveal, Math.cos(rig.orbit + .71) * span).add(body)
    studioLook.copy(body)
    studioLook.x -= mobile ? .14 : 2.34 * rig.reveal
    studioLook.x += rig.celebration * (mobile ? .92 : .54)
    studioLook.y += mobile ? 1.69 : .63
    if (rig.celebration > .4) studioLook.y += .12
    desired.lerpVectors(studio, desired, rig.lens)
    focus.lerpVectors(studioLook, focus, rig.lens)
    if (first.current) { eye.current.copy(desired); look.current.copy(focus) }
    const lambda = rig.lens > .92 ? 6.5 : 5.1
    eye.current.lerp(desired, 1 - Math.exp(-lambda * dt))
    look.current.lerp(focus, 1 - Math.exp(-(lambda + 1.3) * dt))
    camera.position.copy(eye.current)
    up.set(Math.sin(yaw) * .025 * (1 - closer) * rig.lens, 1, 0)
    camera.up.copy(up)
    camera.lookAt(look.current)
    const finale = rig.celebration * (1 - rig.lens)
    const fov = (mobile ? 37 + 18 * closer + 15 * finale : 33 + 4 * finale) + 9 * rig.lens - closer * 4
    const lens = camera as PerspectiveCamera
    if (Math.abs(lens.fov - fov) > .015) { lens.fov = fov; lens.updateProjectionMatrix() }
    camera.updateMatrixWorld()

    const board = overlays.question.current
    if (board) {
      projected.copy(gates[rig.index].board)
      projected.y += 7.85
      projected.z += .29
      projected.project(camera)
      board.style.setProperty('--board-x', MathUtils.clamp((projected.x + 1) * 50, 34, 66) + '%')
      board.style.setProperty('--board-y', MathUtils.clamp((1 - projected.y) * 50, mobile ? 14 : 17, mobile ? 29 : 34) + '%')
    }
    overlays.signs.current.forEach((node, lane) => {
      if (!node || mobile) return
      const { out } = gates[rig.index].exits[lane]
      out.getPointAt(.81, projected)
      projected.y += 2.65
      projected.project(camera)
      const lo = 12 + lane * 27, hi = 34 + lane * 27
      node.style.setProperty('--x', MathUtils.clamp((projected.x + 1) * 50, lo, hi) + '%')
      node.style.setProperty('--y', MathUtils.clamp((1 - projected.y) * 50, 43, 64) + '%')
    })
    if (first.current) {
      first.current = false
      queueMicrotask(onReady)
    }
    if (active) invalidate()
  })

  return null
}

const propColors = ['#b3c3f6', '#dcd7f2', '#f5f0e1', '#d8ebac', '#788eeb'].map((hex) => new Color(hex))
const stock = new BoxGeometry(1, 1, 1)
function Trees({ rig }: { rig: DriveRig }) {
  const tops = useRef<InstancedMesh>(null)
  const trunks = useRef<InstancedMesh>(null)
  const count = gates.length * 4
  const tree = useMemo(() => ({ point: new Vector3(), rotation: new Quaternion(), matrix: new Matrix4(), scale: new Vector3(1, 1, 1), axis: new Vector3(0, 0, 1) }), [])
  useFrame(({ clock }) => {
    if (!tops.current || rig.frozen) return
    const { point, rotation, matrix, scale, axis } = tree
    for (let i = 0; i < count; i++) {
      if (Math.abs(Math.floor(i / 4) - rig.index) > 1) continue
      const z = -19 + i * 7.7 % 47 - Math.floor(i / 4) * stationSpacing
      const x = (i % 2 ? 1 : -1) * (16.45 + i * .83 % 3.8)
      const breeze = Math.sin(clock.elapsedTime * 1.65 + i * .61) * .105
      point.set(x - breeze * .43, -1.72, z)
      rotation.setFromAxisAngle(axis, breeze)
      tops.current.setMatrixAt(i, matrix.compose(point, rotation, scale))
    }
    tops.current.instanceMatrix.needsUpdate = true
  })
  useEffect(() => {
    if (!tops.current || !trunks.current) return
    const matrix = new Matrix4(), scale = new Vector3(1, 1, 1), rotation = new Quaternion(), point = new Vector3()
    for (let i = 0; i < count; i++) {
      const z = -19 + i * 7.7 % 47 - Math.floor(i / 4) * stationSpacing
      const x = (i % 2 ? 1 : -1) * (16.45 + i * .83 % 3.8)
      point.set(x, -2.81, z)
      trunks.current.setMatrixAt(i, matrix.compose(point, rotation, scale))
      point.y = -1.72
      tops.current.setMatrixAt(i, matrix.compose(point, rotation, scale))
    }
    for (const mesh of [tops.current, trunks.current]) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere() }
  }, [count])
  return <>
    <instancedMesh ref={tops} args={[undefined, undefined, count]}><coneGeometry args={[.73, 1.67, 8]} /><meshStandardMaterial color="#b9d18e" roughness={.82} /></instancedMesh>
    <instancedMesh ref={trunks} args={[undefined, undefined, count]}><cylinderGeometry args={[.096, .13, 1.36, 7]} /><meshStandardMaterial color="#b3ad9d" roughness={.91} /></instancedMesh>
  </>
}

function Landscape({ index, mobile, rig }: { index: number; mobile: boolean; rig: DriveRig }) {
  const blocks = useRef<InstancedMesh>(null)
  const perSector = mobile ? 18 : 27
  const count = perSector * (gates.length + 1)
  useEffect(() => {
    const mesh = blocks.current
    if (!mesh) return
    const matrix = new Matrix4(), rotation = new Quaternion(), size = new Vector3(), point = new Vector3()
    const up = new Vector3(0, 1, 0)
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? -1 : 1
      const area = Math.floor(i / perSector) * stationSpacing
      const z = 16 - ((i * 13.71 + 5) % 60) - area
      const x = side * (21.7 + (i * 9.319) % 16.5)
      const h = .46 + ((i * 1.133) % 5.8)
      point.set(x, -3.3 + h * .5, z)
      size.set(.8 + i * .47 % 3.1, h, .9 + i * .83 % 4.1)
      rotation.setFromAxisAngle(up, i % 4 === 0 ? i * .24 : 0)
      mesh.setMatrixAt(i, matrix.compose(point, rotation, size))
      mesh.setColorAt(i, propColors[i % propColors.length])
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count, perSector])
  const sectors = Array.from({ length: gates.length + 1 }, (_, i) => i).filter((i) => i >= index - 1 && i <= index + 1)
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.55, 80 - groundDepth / 2]}>
      <planeGeometry args={[210, groundDepth]} /><meshStandardMaterial color="#e8e9f8" roughness={.93} />
    </mesh>
    <instancedMesh ref={blocks} args={[stock, undefined, count]}>
      <meshStandardMaterial color="#f6f4eb" roughness={.67} />
    </instancedMesh>
    <Trees rig={rig} />
    {[-1, 1].flatMap(side => sectors.map(i =>
      <group key={side + ':' + i} position={[side * (17.4 + (i % 2) * 4.3), -.8 + (i % 2) * 2, -13 - i * stationSpacing]} rotation={[0, i * .26, .25]}>
        <mesh><torusGeometry args={[1.72 + i * .2, .16, 12, 40]} /><meshStandardMaterial color={i % 2 ? '#c4d0f8' : '#d8ebac'} metalness={.20} roughness={.33} /></mesh>
        {!mobile && <mesh position={[0, -2.26, 0]}><boxGeometry args={[2.65, .19, 2.35]} /><meshStandardMaterial color="#f9f5e7" roughness={.39} /></mesh>}
      </group>))}
  </>
}

function Signal({ at, rig, lane }: { at: Vector3; rig: DriveRig; lane: number }) {
  const group = useRef<Group>(null)
  useFrame((_state, dt) => {
    if (!group.current || rig.frozen) return
    const t = MathUtils.smoothstep(rig.junction, .25 + lane * .045, .88 + lane * .026)
    group.current.scale.y = MathUtils.damp(group.current.scale.y, .035 + t * .965, 8, dt)
    group.current.visible = t > .023
  })
  return <group ref={group} position={[at.x, at.y - .04, at.z]} visible={false}>
    {[-1, 1].map(x => <mesh key={x} position={[x * 1.85, 1.06, .08]}>
      <boxGeometry args={[.117, 2.23, .14]} /><meshStandardMaterial color="#aebde8" metalness={.44} roughness={.36} />
    </mesh>)}
    <mesh position={[0, 2.18, .08]}><boxGeometry args={[3.87, .23, .25]} /><meshStandardMaterial color="#2848ef" roughness={.42} /></mesh>
    <mesh position={[0, 2.31, .08]}><boxGeometry args={[3.14, .045, .26]} /><meshStandardMaterial color="#f3f3ec" roughness={.45} /></mesh>
  </group>
}

function Arch({ position, rig, finish = false }: { position: Vector3; rig: DriveRig; finish?: boolean }) {
  const bar = useRef<Group>(null)
  const plaque = useMemo(() => {
    if (!finish) return undefined
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 144
    const ink = canvas.getContext('2d')
    if (!ink) return undefined
    ink.fillStyle = '#243dcc'
    ink.fillRect(0, 0, 768, 144)
    ink.strokeStyle = '#aebeff'
    ink.lineWidth = 4
    ink.strokeRect(8, 8, 752, 128)
    ink.font = 'bold 81px monospace'
    ink.textAlign = 'center'
    ink.textBaseline = 'middle'
    ink.fillStyle = '#f9f7e9'
    ink.fillText('HUMAN CONTROL', 384, 76)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return texture
  }, [finish])
  useEffect(() => () => plaque?.dispose(), [plaque])
  useFrame((_state, delta) => {
    if (!bar.current || rig.frozen) return
    const t = finish ? rig.celebration : rig.gate
    bar.current.position.y = MathUtils.damp(bar.current.position.y, .86 + t * 2.48, 8, delta)
  })
  return <group position={position}>
    {[-1, 1].map(x => <group key={x} position={[x * 2.17, 0, 0]}>
      <mesh position={[0, 1.63, 0]}><boxGeometry args={[.32, 3.31, .60]} /><meshStandardMaterial color={finish ? '#2848ef' : '#8da0d8'} roughness={.48} /></mesh>
      <mesh position={[0, 3.26, 0]}><boxGeometry args={[.58, .35, .66]} /><meshStandardMaterial color="#f3eedc" roughness={.4} /></mesh>
    </group>)}
    <group ref={bar} position={[0, .86, 0]}>
      <mesh><boxGeometry args={[4.26, .125, .16]} /><meshStandardMaterial color="#d8ebac" emissive="#889f48" emissiveIntensity={.34} roughness={.34} /></mesh>
    </group>
    {finish && <mesh position={[0, 3.47, 0]}><boxGeometry args={[4.86, .30, .55]} /><meshStandardMaterial color="#2848ef" roughness={.28} /></mesh>}
    {plaque && <mesh position={[0, 3.65, .306]}><planeGeometry args={[4.70, .80]} /><meshBasicMaterial map={plaque} /></mesh>}
  </group>
}

function Emblem({ topic }: { topic: number }) {
  const tint = ['#d8ebac', '#dcd7f2', '#adbef5'][topic % 3]
  const hardware = '#5278eb'
  const ring = (size: number, width: number) => <mesh><torusGeometry args={[size, width, 9, 26]} /><meshPhysicalMaterial color={tint} metalness={.4} roughness={.25} clearcoat={.8} /></mesh>
  if (topic === 0) return <group rotation={[0, -.3, -.23]}>
    {[-1, 1].map(side => <mesh key={side} position={[side * .19, 0, 0]} rotation={[0, side * .2, 0]}><boxGeometry args={[.38, .53, .115]} /><meshStandardMaterial color={tint} roughness={.35} /></mesh>)}
    <mesh position={[0, 0, -.08]}><boxGeometry args={[.054, .55, .10]} /><meshStandardMaterial color={hardware} roughness={.32} /></mesh>
  </group>
  if (topic === 1) return <group><mesh scale={[1.24, .88, .51]}><sphereGeometry args={[.31, 18, 11]} /><meshPhysicalMaterial color={tint} metalness={.3} roughness={.30} clearcoat={.8} /></mesh>
    <mesh position={[-.16, -.21, 0]} rotation={[0, 0, -.42]}><coneGeometry args={[.11, .26, 14]} /><meshStandardMaterial color={tint} /></mesh>
  </group>
  if (topic === 2) return <group>{ring(.31, .071)}
    <mesh rotation={[0, 0, .25]} scale={[.54, 1.38, .49]}><octahedronGeometry args={[.235, 0]} /><meshPhysicalMaterial color={hardware} metalness={.5} roughness={.25} clearcoat={1} /></mesh>
  </group>
  if (topic === 3) return <group position={[-.07, .08, 0]}>{ring(.241, .066)}
    <mesh position={[.22, -.27, 0]} rotation={[0, 0, .79]}><boxGeometry args={[.095, .43, .105]} /><meshStandardMaterial color={hardware} metalness={.4} roughness={.31} /></mesh>
  </group>
  if (topic === 4) return <group>
    <group position={[0, .143, 0]}>{ring(.17, .055)}</group>
    <mesh position={[0, -.1, 0]}><boxGeometry args={[.46, .36, .22]} /><meshPhysicalMaterial color={tint} roughness={.27} metalness={.35} clearcoat={1} /></mesh>
    <mesh position={[0, -.12, .12]} scale={[.67, 1.2, .32]}><sphereGeometry args={[.067, 12, 9]} /><meshStandardMaterial color={hardware} /></mesh>
  </group>
  return <group>{ring(.31, .068)}
    {[0, 1, 2].map(i => <mesh key={i} rotation={[0, 0, i * Math.PI / 3]}><boxGeometry args={[.063, .52, .087]} /><meshStandardMaterial color={hardware} roughness={.35} metalness={.35} /></mesh>)}
  </group>
}

function Tokens({ position, rig, count, topic = 0 }: { position: Vector3; rig: DriveRig; count: number; topic?: number }) {
  const host = useRef<Group>(null)
  useFrame(({ clock }, dt) => {
    if (!host.current || rig.frozen) return
    host.current.visible = count > 1 || (rig.gift > .28 && rig.pickup < .97)
    host.current.children.forEach((token, index) => {
      const t = clock.elapsedTime % 100
      const x = count === 1 ? 0 : Math.cos(t * .41 + index / count * Math.PI * 2) * (2.6 + index % 2 * .24)
      const z = count === 1 ? .18 : Math.sin(t * .41 + index / count * Math.PI * 2) * 2.73
      const progress = count === 1 ? rig.pickup : rig.celebration
      token.position.set(x, 1.25 + Math.sin(t * 1.85 + index) * .25 + progress * (count === 1 ? 1.2 : .85), z)
      token.rotation.set(.2 + t * .22, t * .73 + index, .22)
      const scale = count === 1 ? 1 - progress * .94 : progress
      token.scale.setScalar(MathUtils.damp(token.scale.x, Math.max(.02, scale), 8, dt))
    })
  })
  return <group position={position} ref={host} visible={count > 1}>
    {Array.from({ length: count }, (_, i) => <group key={i}><Emblem topic={count === 1 ? topic : i} /></group>)}
  </group>
}

function Showroom({ rig, at, end = false }: { rig: DriveRig; at: Vector3; end?: boolean }) {
  const platform = useRef<Group>(null)
  useFrame((_state, dt) => {
    if (!platform.current || rig.frozen) return
    const visible = end ? rig.celebration : 1 - rig.lens
    platform.current.position.y = MathUtils.damp(platform.current.position.y, -.34 - (1 - visible) * .83, 7, dt)
    platform.current.scale.x = 1 + Math.sin(rig.idleSpin) * .07
    platform.current.rotation.y = rig.idleSpin * .75
  })
  return <group position={at}>
    <group position={[0, -.34, 0]} ref={platform}>
      <mesh><cylinderGeometry args={[2.91, 3.02, .64, 64]} /><meshStandardMaterial color={end ? '#c4d3f8' : '#d5ddf8'} metalness={.20} roughness={.48} /></mesh>
      <mesh position={[0, -.29, 0]}><cylinderGeometry args={[3.10, 3.17, .12, 64]} /><meshStandardMaterial color="#7189d9" metalness={.44} roughness={.40} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .326, 0]}><ringGeometry args={[2.27, 2.29, 72]} /><meshBasicMaterial color="#8d9bd3" /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 2.25, .329, .38]}>
        <boxGeometry args={[.075, .015, .35]} /><meshStandardMaterial color="#536edc" roughness={.55} />
      </mesh>)}
    </group>
  </group>
}

function World(props: Props) {
  const { index, phase, lane, correct, rig, topic, previous, overlays, coins } = props
  const vehicle = useRef<Group>(null)
  const mobile = useThree((state) => state.size.width < 760)
  const liveGate = gates[index]
  const exit = lane === undefined ? undefined : liveGate.exits[lane]
  const tail = previous && index > 0 ? directionFor(index - 1, previous.lane, previous.correct) : undefined
  const recovery = !!exit && !correct
  const isFinish = phase === 'finishing' || phase === 'results'
  const isLast = index === gates.length - 1
  const roadVisible = phase !== 'intro' && phase !== 'starting'
  const bridge = approaches[index].road.getPointAt(.48)
  const giftAt = useMemo(() => exit?.reward.getPointAt(.89), [exit])
  const chestAt = useMemo(() => finishPosition.clone().add(new Vector3(-.15, 0, -2.94)), [])
  return <>
    <color attach="background" args={['#eef0fc']} />
    <fog attach="fog" args={['#eef0fc', 38, 105]} />
    <hemisphereLight args={['#fffdf5', '#bcc9ed', 1.5]} />
    <directionalLight color="#fffae5" intensity={2.23} position={[6, 16, 10]} />
    <directionalLight color="#b6caff" intensity={.82} position={[-9, 8, -6]} />
    <Environment resolution={mobile ? 128 : 192} frames={1}>
      <color attach="background" args={['#aab2cb']} />
      <Lightformer intensity={2.5} color="#fff9ed" position={[-1, 8, 5]} scale={[12, 6, 1]} target={[0, 0, 0]} />
      <Lightformer color="#ffffff" intensity={2.9} position={[5, 3, -3]} scale={[4, 8, 1]} target={[0, 0, 0]} />
      <Lightformer color="#c2cfff" intensity={1.7} position={[-5, 3, -5]} scale={[5, 6, 1]} target={[0, 0, 0]} />
    </Environment>
    <Landscape mobile={mobile} index={index} rig={rig} />
    {index === 0 && <Showroom at={garagePosition} rig={rig} />}
    <Road curve={approaches[index].road} width={5.15} rig={rig} stage={index === 0 ? 'start' : 'fixed'} order={1} />
    <Road curve={approaches[index].brake} width={5.15} rig={rig} stage={index === 0 ? 'start' : 'fixed'} order={2} />
    {index > 0 && <group position={[bridge.x, -3.5, bridge.z]}>
      {[-1, 1].map(side => <mesh key={side} position={[side * 1.26, (bridge.y + 3.4) * .5, 0]}>
        <boxGeometry args={[.49, bridge.y + 3.4, .73]} /><meshStandardMaterial color="#a8b9eb" roughness={.61} />
      </mesh>)}
    </group>}
    {tail && <Road curve={tail.merge} rig={rig} />}
    {roadVisible && <>
      <Road curve={liveGate.runway} width={5.15} endWidth={7.87} rig={rig} stage="junction" order={0} />
      <KnowledgePillar at={liveGate.board} rig={rig} />
    </>}
    {roadVisible && liveGate.exits.map(({ out, straight }, i) => <group key={i}>
      <Road curve={out} rig={rig} stage="junction" order={i} />
      {!exit && <Road curve={straight} rig={rig} stage="junction" order={i} />}
      {!isFinish && <Signal at={out.getPointAt(.81)} rig={rig} lane={i} />}
    </group>)}
    {exit && (recovery ? <>
      <Road curve={exit.mudApproach} rig={rig} />
      <Road curve={exit.rejoin} rig={rig} />
      <MudTrap at={exit.recovery} rig={rig} />
      <RescueRig rig={rig} from={exit.recovery} landing={exit.landing} side={exit.side} vehicle={vehicle} />
      {(phase === 'feedback' || phase === 'rescuing') && <group position={[exit.recovery.x - exit.side * 3.62, exit.recovery.y, exit.recovery.z -.68]}>
        <mesh position={[0, .64, 0]}><boxGeometry args={[.24, 1.4, .28]} /><meshStandardMaterial color="#8b9aca" metalness={.3} roughness={.48} /></mesh>
        <mesh position={[0, 1.47, 0]}><boxGeometry args={[1.94, .77, .22]} /><meshStandardMaterial color="#dce6ff" roughness={.43} /></mesh>
        <mesh position={[0, 1.47, .12]} rotation={[0, 0, Math.PI * .25]}><ringGeometry args={[.13, .19, 4]} /><meshBasicMaterial color="#2848ef" /></mesh>
      </group>}
    </> : <>
      <Road curve={exit.reward} rig={rig} />
      <Road curve={exit.rewardMerge} rig={rig} />
      <Trace path={exit.reward} rig={rig} correct />
      <Arch position={exit.reward.getPointAt(.03)} rig={rig} />
      <CoinRun key={index} path={exit.reward} rig={rig} hud={overlays.coin} />
      {giftAt && <><Treasure at={giftAt} rig={rig} /><Tokens position={giftAt} rig={rig} count={1} topic={topic} /></>}
    </>)}
    {roadVisible && !isLast && <Road curve={approaches[index + 1].road} width={5.15} rig={rig} />}
    {isFinish && <>
      <Road curve={finishRoad} width={5.28} rig={rig} stage="finish" order={0} />
      <Arch position={finishGate} rig={rig} finish />
      <Showroom at={finishPosition} rig={rig} end />
      <Tokens position={finishPosition} rig={rig} count={topics.length} />
      <Treasure at={chestAt} rig={rig} finale />
      <FinaleCoins at={chestAt} rig={rig} count={coins} />
    </>}
    <SmartCar object={vehicle} rig={rig} />
    <FollowCamera {...props} vehicle={vehicle} />
  </>
}

function FrameBudget() {
  const setDpr = useThree((state) => state.setDpr)
  const budget = useRef({ elapsed: 0, frames: 0, reduced: false })
  useFrame(({ size, viewport }, dt) => {
    const sample = budget.current
    if (sample.reduced || dt >= .15) return
    sample.elapsed += dt
    sample.frames++
    if (sample.elapsed < 1.6) return
    if (sample.frames / sample.elapsed < (size.width < 760 ? 32 : 44)) {
      setDpr(Math.max(.78, viewport.dpr * .82))
      sample.reduced = true
    }
    sample.elapsed = sample.frames = 0
  })
  return null
}

export default function DriveScene(props: Props) {
  return <Canvas className="drive-canvas" camera={{ position: [6, 3, 9], fov: 35, near: .14, far: 140 }}
    dpr={matchMedia('(max-width: 760px)').matches ? 1 : [1, 1.44]} frameloop="demand"
    gl={{ alpha: false, antialias: true, powerPreference: 'low-power' }}>
    <World {...props} />
    <FrameBudget />
  </Canvas>
}
