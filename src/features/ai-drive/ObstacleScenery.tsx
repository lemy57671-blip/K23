import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { Color, Group, MathUtils, Mesh, Vector3 } from 'three'
import { Burst } from './ArcadeProps'
import type { DriveRig } from './driveMotion'

const cobalt = '#273dbd'
const metal = '#bdc9e3'
const butter = '#f3b652'
const mud = '#976045'
const up = new Vector3(0, 1, 0)

const surfaceVertex = `
  varying vec2 q;
  void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`
const surfaceFragment = `
  varying vec2 q;
  uniform float time, impulse;
  uniform vec3 base, dark, gloss;
  void main(){
    vec2 centered=q-vec2(.06,-.19);
    float r=length(centered);
    float distort=sin(8.*q.x+time*.46)*cos(7.*q.y-time*.51);
    float rings=pow(.5+.5*sin(25.*r-time*3.8+distort*.65),6.);
    float texture=sin(q.x*16.+q.y*9.+distort*.7)*cos(q.y*11.-time*.47);
    vec3 material=mix(dark,base,.64+texture*.16);
    material=mix(material,gloss,rings*(.10+.31*impulse)*(1.-smoothstep(.08,1.1,r)));
    gl_FragColor=vec4(material,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function MudTrap({ at, rig }: { at: Vector3; rig: DriveRig }) {
  const pool = useRef<Group>(null)
  const plate = useRef<Group>(null)
  const ripple = useRef<Mesh>(null)
  const uniforms = useMemo(() => ({
    time: { value: 0 }, impulse: { value: 0 },
    base: { value: new Color('#a16a4f') }, dark: { value: new Color('#543322') }, gloss: { value: new Color('#d99865') },
  }), [])
  useFrame((_state, dt) => {
    if (!pool.current || !plate.current || !ripple.current || rig.frozen) return
    const opened = rig.crater
    pool.current.visible = opened > .075
    pool.current.position.y = MathUtils.lerp(-2.5, -.92, opened)
    plate.current.position.y = -.08 - opened * 1.17
    plate.current.rotation.x = -.54 * opened
    plate.current.visible = opened < .91
    uniforms.time.value += Math.min(dt, .05)
    uniforms.impulse.value = Math.max(0, Math.sin(rig.splash * Math.PI)) + rig.stuck * .20
    const pulse = Math.max(.02, .21 + rig.splash * .72)
    ripple.current.visible = rig.splash > 0 && rig.splash < .91
    ripple.current.scale.setScalar(pulse)
  })
  return <group position={at}>
    <group position={[0, 0, 1.8]}><group ref={plate}>
      <mesh><boxGeometry args={[4.16, .18, 2.8]} /><meshStandardMaterial color="#566389" roughness={.56} /></mesh>
      <mesh position={[0, .10, .15]}><boxGeometry args={[.11, .025, .92]} /><meshStandardMaterial color="#f6eed3" roughness={.68} /></mesh>
    </group></group>
    <group ref={pool} visible={false}>
      <mesh position={[0, -.18, .73]} scale={[1, 1, 1.17]}>
        <cylinderGeometry args={[3.35, 3.5, .36, 48]} /><meshStandardMaterial color={mud} roughness={.67} metalness={.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .014, .69]} scale={[1, 1.14, 1]}>
        <circleGeometry args={[3.18, 48]} /><shaderMaterial vertexShader={surfaceVertex} fragmentShader={surfaceFragment} uniforms={uniforms} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .049, .69]} scale={[1, 1.16, 1]}>
        <torusGeometry args={[3.28, .135, 9, 48]} /><meshStandardMaterial color="#b57d5c" roughness={.50} metalness={.13} />
      </mesh>
      <mesh ref={ripple} rotation={[-Math.PI / 2, 0, 0]} position={[0, .052, 0]}>
        <ringGeometry args={[2.75, 2.80, 48]} /><meshBasicMaterial color="#ce9467" transparent opacity={.40} />
      </mesh>
      {[-1, 1].map(side => <mesh key={side} position={[side * 2.7, .060, .44]} rotation={[0, side * .35, -.10]}>
        <boxGeometry args={[.11, .075, 1.95]} /><meshStandardMaterial color="#e8ad60" roughness={.68} />
      </mesh>)}
    </group>
    <Burst at={mudSplash} kind="mud" count={33} progress={() => rig.splash} />
  </group>
}
const mudSplash = new Vector3(0, -.64, .49)

export function RescueRig({ rig, from, landing, side, vehicle }: {
  rig: DriveRig; from: Vector3; landing: Vector3; side: number; vehicle: RefObject<Group | null>
}) {
  const structure = useRef<Group>(null)
  const cable = useRef<Mesh>(null)
  const hook = useRef<Group>(null)
  const arm = useRef<Group>(null)
  const nozzle = useRef<Group>(null)
  const refs = useMemo(() => ({ top: new Vector3(), endpoint: new Vector3(), vector: new Vector3() }), [])
  useFrame((_state, dt) => {
    if (!structure.current || !cable.current || !hook.current || !arm.current || !nozzle.current || !vehicle.current || rig.frozen) return
    const { top, endpoint, vector } = refs
    const car = vehicle.current.position
    structure.current.visible = rig.crane > .015
    structure.current.position.z = MathUtils.lerp(from.z + 3.1, MathUtils.clamp(car.z, landing.z, from.z), rig.crane)
    arm.current.rotation.z = side * (1 - rig.crane) * .24
    top.set(from.x, from.y + 4.7, structure.current.position.z)
    endpoint.set(car.x, car.y + 1.20, car.z).lerp(top, 1 - rig.cable)
    vector.subVectors(top, endpoint)
    const length = vector.length()
    const visible = length > .09 && rig.cable > .025
    cable.current.visible = hook.current.visible = visible
    cable.current.position.copy(endpoint).lerp(top, .5)
    if (visible) cable.current.quaternion.setFromUnitVectors(up, vector.normalize())
    cable.current.scale.y = Math.max(.001, length)
    hook.current.position.copy(endpoint)
    hook.current.rotation.y += dt * .11
    nozzle.current.visible = rig.crane > .60
    nozzle.current.rotation.y = -.12 + rig.wash * .69
  })
  return <>
    <group ref={structure} position={[from.x + side * 3.9, from.y, from.z + 3]} visible={false}>
      <mesh position={[.16 * side, -.28, 0]}><boxGeometry args={[2.25, .40, 2.6]} /><meshStandardMaterial color="#7388bd" metalness={.24} roughness={.51} /></mesh>
      {[-1, 1].map(end => <mesh key={end} position={[0, -.19, end * .93]} rotation={[0, end * .1, 0]}>
        <boxGeometry args={[2.18, .47, .51]} /><meshStandardMaterial color="#3b4562" roughness={.81} />
      </mesh>)}
      <mesh position={[0, 2.12, 0]}><boxGeometry args={[.69, 4.33, .68]} /><meshStandardMaterial color={cobalt} roughness={.37} metalness={.25} /></mesh>
      <mesh position={[0, 3.26, .47]}><boxGeometry args={[1.13, .82, 1.12]} /><meshPhysicalMaterial color="#b1c6e6" clearcoat={.78} metalness={.49} roughness={.22} /></mesh>
      <mesh position={[0, 3.69, .49]}><boxGeometry args={[1.27, .12, 1.24]} /><meshStandardMaterial color={butter} roughness={.33} /></mesh>
      <mesh position={[-side * .34, 2.17, .36]}><boxGeometry args={[.12, 3.31, .05]} /><meshStandardMaterial color={metal} roughness={.36} metalness={.49} /></mesh>
      <group ref={arm} position={[0, 4.7, 0]}>
        <mesh position={[-side * 1.72, 0, 0]}><boxGeometry args={[4.4, .49, .64]} /><meshStandardMaterial color={butter} roughness={.43} metalness={.30} /></mesh>
        <mesh position={[-side * 1.75, -.24, 0]}><boxGeometry args={[4.12, .12, .32]} /><meshStandardMaterial color={metal} roughness={.32} metalness={.52} /></mesh>
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-side * (.46 + i * .67), 0, .33]} rotation={[0, 0, -.31]}>
          <boxGeometry args={[.15, .33, .032]} /><meshStandardMaterial color={cobalt} roughness={.61} />
        </mesh>)}
        <mesh position={[-side * 3.9, -.19, 0]}><sphereGeometry args={[.26, 16, 12]} /><meshStandardMaterial color={metal} metalness={.54} roughness={.23} /></mesh>
      </group>
    </group>
    <mesh ref={cable} visible={false}><cylinderGeometry args={[.033, .033, 1, 12]} /><meshStandardMaterial color="#4c5274" metalness={.61} roughness={.38} /></mesh>
    <group ref={hook} visible={false}>
      <mesh rotation={[0, 0, -.45]}><torusGeometry args={[.19, .061, 10, 24, Math.PI * 1.53]} /><meshStandardMaterial color={butter} metalness={.62} roughness={.24} /></mesh>
    </group>
    <group position={[landing.x + side * 2.04, landing.y, landing.z - .42]} ref={nozzle} visible={false}>
      <mesh position={[0, .48, 0]}><cylinderGeometry args={[.17, .23, .99, 14]} /><meshStandardMaterial color={cobalt} metalness={.29} roughness={.42} /></mesh>
      <mesh position={[-side * .29, .94, 0]} rotation={[0, 0, side * -.5]}><boxGeometry args={[.54, .20, .24]} /><meshStandardMaterial color={metal} metalness={.32} roughness={.31} /></mesh>
    </group>
    <mesh position={[landing.x, landing.y + .028, landing.z + .55]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, .59, 1]}>
      <circleGeometry args={[1.48, 42]} /><meshStandardMaterial color="#a4d8ed" metalness={.24} roughness={.22} transparent opacity={.75} depthWrite={false} />
    </mesh>
    <Burst at={landing.clone().add(new Vector3(0, .66, 0))} kind="water" count={26} progress={() => rig.wash} />
  </>
}
