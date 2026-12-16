import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { BufferGeometry, Float32BufferAttribute, Group, MathUtils, Vector3, type MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { DriveRig } from './driveMotion'
import { garagePosition } from './course'

const finish = '#1942ed'
const glass = '#97b9dc'
const hood = [
  [-1.91, .62, .23, .64], [-1.74, .84, .19, .80], [-1.39, .98, .18, .90],
  [-.72, 1.01, .17, .98], [.05, .93, .18, .98], [.64, .99, .18, .90],
  [1.34, 1.01, .19, .81], [1.69, .88, .25, .80], [1.83, .65, .38, .68],
]
const canopy = [
  [-.87, .48, .78, .92], [-.64, .69, .83, 1.16], [-.27, .68, .87, 1.50],
  [.22, .66, .86, 1.58], [.62, .64, .85, 1.43], [.99, .59, .80, 1.02], [1.11, .40, .77, .87],
]

function loft(profile: number[][]) {
  const rings = 45, sides = 36
  const sections = new Float32Array((rings + 1) * sides * 3)
  const index: number[] = []
  function interpolate(i: number, t: number, field: number) {
    const a = profile[Math.max(0, i - 1)][field], b = profile[i][field]
    const c = profile[i + 1][field], d = profile[Math.min(profile.length - 1, i + 2)][field]
    return .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (-a + 3 * b - 3 * c + d) * t ** 3)
  }

  for (let ring = 0; ring <= rings; ring++) {
    const s = ring / rings * (profile.length - 1)
    const i = Math.min(Math.floor(s), profile.length - 2), t = s - i
    const z = interpolate(i, t, 0), width = interpolate(i, t, 1), low = interpolate(i, t, 2), high = interpolate(i, t, 3)
    const cap = ring === 0 || ring === rings ? .045 : Math.min(1, Math.sqrt(Math.min(ring, rings - ring) / 4))
    for (let j = 0; j < sides; j++) {
      const angle = j / sides * Math.PI * 2
      const x = Math.cos(angle), h = Math.sin(angle)
      const n = (ring * sides + j) * 3
      sections.set([Math.sign(x) * Math.abs(x) ** .65 * width * cap, (high + low) / 2 + Math.sign(h) * Math.abs(h) ** .82 * (high - low) * .5 * cap, z], n)
      if (ring === rings) continue
      const a = ring * sides + j, b = ring * sides + ((j + 1) % sides), c = a + sides, d = b + sides
      index.push(a, b, c, b, d, c)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new Float32BufferAttribute(sections, 3))
  mesh.setIndex(index)
  mesh.computeVertexNormals()
  return mesh
}

const axles = [[-1.025, -.96], [1.025, -.96], [-1.033, 1.02], [1.033, 1.02]] as const

export function SmartCar({ rig, object }: { rig: DriveRig; object: RefObject<Group | null> }) {
  const chassis = useRef<Group>(null)
  const splatters = useRef<Group>(null)
  const wheelPivot = useRef<(Group | null)[]>([])
  const rim = useRef<(Group | null)[]>([])
  const headlamps = useRef<(MeshStandardMaterial | null)[]>([])
  const previous = useRef({ point: garagePosition.clone(), yaw: 0, time: 0, roll: 0, lateral: 0, restart: -1 })
  const body = useMemo(() => loft(hood), [])
  const cockpit = useMemo(() => loft(canopy), [])
  const bumper = useMemo(() => new RoundedBoxGeometry(1.34, .105, .17, 3, .05), [])
  const skirt = useMemo(() => new RoundedBoxGeometry(.15, .19, 2.05, 3, .06), [])
  const at = useMemo(() => new Vector3(), [])
  const tangent = useMemo(() => new Vector3(), [])
  useEffect(() => () => { [body, cockpit, bumper, skirt].forEach((geometry) => geometry.dispose()) }, [body, cockpit, bumper, skirt])

  useFrame((_state, rawDelta) => {
    const car = object.current
    if (!car || rig.frozen) return
    const dt = Math.min(.045, rawDelta || .016)
    const cache = previous.current
    cache.time += dt
    if (rig.restart !== cache.restart) {
      cache.restart = rig.restart
      cache.point.copy(garagePosition)
      car.rotation.y = 0
    }
    const path = rig.path
    if (path) {
      const t = MathUtils.clamp(rig.distance / path.getLength(), 0, 1)
      path.getPointAt(t, at)
      path.getTangentAt(t, tangent)
    } else {
      at.copy(garagePosition)
      tangent.set(0, 0, -1)
    }
    const yaw = Math.atan2(-tangent.x, -tangent.z)
    at.x += rig.lateral
    const traveled = at.distanceTo(cache.point)
    const slide = MathUtils.clamp((rig.lateral - cache.lateral) / dt * -.095, -.36, .36)
    cache.lateral = rig.lateral
    rig.speed = MathUtils.damp(rig.speed, Math.min(traveled / dt, 35), 10, dt)
    const turn = Math.atan2(Math.sin(yaw - cache.yaw), Math.cos(yaw - cache.yaw))
    cache.roll = MathUtils.damp(cache.roll, MathUtils.clamp(turn * 5 + slide * .6, -.21, .21), 8, dt)
    cache.yaw = yaw
    cache.point.copy(at)
    car.position.copy(at)
    car.position.y += rig.lift - rig.drop
    const landing = Math.sin(Math.PI * Math.min(1, rig.splash * 2.85))
    car.rotation.set(Math.asin(MathUtils.clamp(tangent.y, -1, 1)) + rig.drop * .07 - landing * .12,
      yaw + slide + rig.drop * .07, .12 * rig.drop + landing * .08, 'YXZ')
    if (chassis.current) {
      chassis.current.rotation.z = -cache.roll
      chassis.current.rotation.y = rig.idleSpin * (1 - rig.lens) * .18
      chassis.current.position.y = Math.sin(cache.time * (rig.speed > .3 ? 17 : 2.4)) * (rig.speed > .3 ? .021 : .009)
    }
    wheelPivot.current.forEach((wheel, i) => {
      if (wheel && i < 2) wheel.rotation.y = MathUtils.damp(wheel.rotation.y, MathUtils.clamp(turn * 7 + slide, -.39, .39), 8, dt)
    })
    rim.current.forEach((wheel) => { if (wheel) wheel.rotation.x -= Math.min(traveled, .72) / .43 + dt * (rig.stuck * 12 + rig.lift * .8) })
    headlamps.current.forEach((material) => { if (material) material.emissiveIntensity = .2 + rig.lights * .72 })
    if (splatters.current) {
      splatters.current.visible = rig.residue > .02
      splatters.current.children.forEach((spot, i) => { spot.scale.setScalar(Math.max(0, rig.residue - i * .035)) })
    }
  })

  return <group ref={object} position={[0, .13, 0]}>
    <group ref={chassis}>
      <mesh geometry={body}>
        <meshPhysicalMaterial color={finish} roughness={.23} metalness={.35} clearcoat={1} clearcoatRoughness={.145} envMapIntensity={1.16} />
      </mesh>
      <mesh geometry={cockpit}>
        <meshPhysicalMaterial color={glass} roughness={.19} metalness={.44} clearcoat={1} envMapIntensity={1.05} />
      </mesh>
      <mesh geometry={bumper} position={[0, .40, -1.78]}><meshStandardMaterial color="#dce8ef" metalness={.75} roughness={.22} /></mesh>
      <mesh geometry={bumper} position={[0, .44, 1.74]}><meshStandardMaterial color="#d4d8e7" metalness={.69} roughness={.25} /></mesh>
      {[-1, 1].map(side => <group key={side}>
        <mesh geometry={skirt} position={[side * .89, .27, .03]}><meshStandardMaterial color="#171d41" roughness={.51} metalness={.22} /></mesh>
        <mesh position={[side * .59, .64, -1.76]} scale={[1.22, .57, .55]} rotation={[-.16, side * -.14, 0]}>
          <sphereGeometry args={[.205, 19, 12]} /><meshStandardMaterial ref={(node) => { headlamps.current[side < 0 ? 0 : 1] = node }} color="#fffdf0" emissive="#e2f0ff" emissiveIntensity={.38} metalness={.19} roughness={.21} />
        </mesh>
        <mesh position={[side * .58, .56, 1.72]} scale={[1.28, .43, .48]}>
          <sphereGeometry args={[.17, 16, 10]} /><meshStandardMaterial color="#ec795e" emissive="#ff6849" emissiveIntensity={.14} roughness={.33} />
        </mesh>
        <mesh position={[side * .83, 1.01, -.33]} scale={[1, .62, .62]}>
          <sphereGeometry args={[.156, 16, 11]} /><meshPhysicalMaterial color={finish} metalness={.4} roughness={.24} clearcoat={.88} />
        </mesh>
      </group>)}
      <mesh position={[0, .52, -1.845]}><boxGeometry args={[.57, .10, .028]} /><meshStandardMaterial color="#20284b" metalness={.34} roughness={.34} /></mesh>
      <mesh position={[0, .64, 1.777]}><boxGeometry args={[.49, .12, .028]} /><meshStandardMaterial color="#f7f4e4" roughness={.45} /></mesh>
      <mesh position={[0, .78, 1.47]} rotation={[.12, 0, 0]}><boxGeometry args={[1.38, .062, .23]} /><meshStandardMaterial color="#e6ebfa" metalness={.46} roughness={.26} /></mesh>
      <mesh position={[-.27, .903, -1.26]} rotation={[-.137, 0, 0]}><boxGeometry args={[.14, .013, .65]} /><meshStandardMaterial color="#f6f6e7" roughness={.31} /></mesh>
      <mesh position={[-.36, .901, -1.26]} rotation={[-.137, 0, 0]}><boxGeometry args={[.027, .012, .65]} /><meshStandardMaterial color="#d8ebac" roughness={.36} /></mesh>
      {axles.map(([x, z], index) => <mesh key={index} position={[x * .99, .423, z]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[.454, .059, 10, 32, Math.PI]} />
        <meshPhysicalMaterial color="#2547e7" roughness={.27} metalness={.35} clearcoat={.78} />
      </mesh>)}
      <group ref={splatters} visible={false}>
        {[[.86, .60, 1.32], [.64, .67, 1.63], [-.64, .73, 1.58], [-.85, .48, 1.27], [.97, .49, -.43], [-.91, .61, -.52]].map(([x, y, z], i) =>
          <group key={i} position={[x, y, z]} rotation={[0, x * .44, i * .93]}>
            <mesh><sphereGeometry args={[.137 + i % 3 * .021, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#81503e' : '#a06545'} roughness={.81} /></mesh>
          </group>)}
      </group>
    </group>
    {axles.map(([x, z], index) => <group position={[x, .426, z]} key={index} ref={(node) => { wheelPivot.current[index] = node }}>
      <group ref={(node) => { rim.current[index] = node }}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[.321, .118, 12, 35]} /><meshStandardMaterial color="#22232d" roughness={.92} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.323, .323, .255, 32]} /><meshStandardMaterial color="#292d3b" roughness={.62} /></mesh>
        <group position={[Math.sign(x) * .14, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.257, .257, .039, 30]} /><meshStandardMaterial color="#cfdae7" metalness={.83} roughness={.25} /></mesh>
          {[0, 1, 2, 3, 4].map((n) => <group key={n} rotation={[n * Math.PI * .4, 0, 0]}><mesh position={[Math.sign(x) * .022, .144, 0]}><boxGeometry args={[.047, .143, .049]} /><meshStandardMaterial color="#363e62" metalness={.41} roughness={.32} /></mesh></group>)}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[Math.sign(x) * .03, 0, 0]}><cylinderGeometry args={[.084, .084, .048, 18]} /><meshStandardMaterial color="#f3f4f8" metalness={.82} roughness={.23} /></mesh>
        </group>
      </group>
    </group>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .026, 0]}>
      <planeGeometry args={[3.3, 4.9]} />
      <shaderMaterial transparent depthWrite={false} vertexShader={`
        varying vec2 q;
        void main(){q=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
      `} fragmentShader={`
        varying vec2 q;
        void main(){float a=1.0-smoothstep(.08,.97,length(q));gl_FragColor=vec4(.066,.083,.21,a*a*.49);}
      `} />
    </mesh>
  </group>
}
