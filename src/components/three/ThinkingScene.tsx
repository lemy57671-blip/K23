import { Float, Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { Group, MathUtils } from 'three'

type Attitude = { x: number; y: number; drag: number; scroll: number }
type Props = { attitude: RefObject<Attitude>; active: boolean; onReady: () => void }

function Sculpture({ attitude, onReady }: Omit<Props, 'active'>) {
  const group = useRef<Group>(null)
  const signaled = useRef(false)
  const elapsed = useRef(0)
  useFrame(({ camera }, delta) => {
    if (!signaled.current) { signaled.current = true; onReady() }
    if (!group.current) return
    elapsed.current += Math.min(delta, .04)
    const { x, y, drag, scroll } = attitude.current
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -.22 + y * .24 + scroll * .28, 4, delta)
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, -.24 + x * .36 + drag + scroll * .7 + Math.sin(elapsed.current * .5) * .14, 4, delta)
    camera.position.z = MathUtils.damp(camera.position.z, 7.1 + scroll * 1.05, 4, delta)
  })
  return <Float speed={1.5} rotationIntensity={.115} floatIntensity={.38} floatingRange={[-.16, .21]}>
    <group ref={group} position={[0, .12, 0]} rotation={[-.22, -.24, 0]}>
      <mesh rotation={[-.05, -.28, -.56]} position={[-.59, .29, .07]} scale={[1.17, .67, 1.04]}>
        <torusGeometry args={[1.09, .35, 36, 96]} />
        <meshPhysicalMaterial color="#2444ef" roughness={.26} metalness={.08} clearcoat={.68} envMapIntensity={.92} />
      </mesh>
      <mesh rotation={[.63, .82, -.68]} position={[.49, -.23, .26]} scale={[1.12, .71, 1.02]}>
        <torusGeometry args={[1.06, .355, 36, 96]} />
        <meshPhysicalMaterial color="#fdf5e4" roughness={.34} metalness={.02} clearcoat={.42} envMapIntensity={.75} />
      </mesh>
      <mesh rotation={[.39, -.2, 1.03]} position={[.15, -.31, -.55]} scale={[.84, .62, .83]}>
        <torusGeometry args={[.87, .18, 24, 64]} />
        <meshPhysicalMaterial color="#98adfb" roughness={.29} clearcoat={.64} />
      </mesh>
      <mesh position={[1.16, 1.04, .13]}><sphereGeometry args={[.30, 30, 26]} /><meshPhysicalMaterial color="#d1e890" roughness={.24} clearcoat={.76} /></mesh>
      <mesh position={[-1.53, -.94, .59]}><sphereGeometry args={[.14, 20, 16]} /><meshStandardMaterial color="#d1e890" roughness={.28} /></mesh>
    </group>
  </Float>
}

function RenderState({ active }: { active: boolean }) {
  const setFrameloop = useThree((state) => state.setFrameloop)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    setFrameloop(active ? 'always' : 'never')
    if (active) invalidate()
  }, [active, invalidate, setFrameloop])
  return null
}

export default function ThinkingScene({ attitude, active, onReady }: Props) {
  return <Canvas dpr={[1, 1.45]} camera={{ position: [0, .12, 7.1], fov: 37 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }} fallback={null}>
    <ambientLight intensity={.54} />
    <directionalLight position={[-4, 6, 4]} intensity={2.45} color="#fffcf2" />
    <directionalLight position={[4, 1, -4]} intensity={1.8} color="#c5d6ff" />
    <Environment resolution={128} frames={1}>
      <Lightformer intensity={2.5} position={[-3, 4, 6]} scale={5} />
      <Lightformer intensity={2} position={[3, 0, -4]} scale={4} color="#e7eeff" />
    </Environment>
    <RenderState active={active} />
    <Sculpture attitude={attitude} onReady={onReady} />
  </Canvas>
}
