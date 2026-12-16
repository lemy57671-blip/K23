import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group, MathUtils, MeshStandardMaterial, OrthographicCamera, SphereGeometry, Vector2, Vector3 } from 'three'
import type { MirrorWorld } from './mirrorWorld'

type Props = { world: MirrorWorld; active: boolean; onReady: () => void; revision: string }
const damp = MathUtils.damp
const particles = [
  { x: -1.42, y: .94, z: -.18, scale: .25, phase: .3 },
  { x: 1.41, y: .91, z: -.35, scale: .23, phase: 1.9 },
  { x: 1.48, y: -.43, z: .14, scale: .18, phase: 3.1 },
  { x: -.80, y: -1.34, z: .14, scale: .14, phase: 4.4 },
]

function liquidGeometry(segments: number) {
  const geometry = new SphereGeometry(1, segments, Math.round(segments * .70))
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const a = Math.atan2(y, x)
    const r = Math.hypot(x, y)
    const edge = 1 + r * (.111 * Math.sin(3 * a + .38) + .075 * Math.cos(2 * a - .55) + .035 * Math.cos(5 * a + 1.5))
    const shell = .28 + .095 * Math.sin(2 * a - .3) * r + .081 * Math.cos(4 * a + .7) * r
    const bend = .24 * Math.exp(-((x + .52) ** 2 + (y + .20) ** 2) * 4.4) -
      .28 * Math.exp(-((x - .35) ** 2 + (y - .14) ** 2) * 3.6) + .073 * Math.cos(a * 3 - 1) * r ** 2
    position.setXYZ(i, (x * 1.28 + y * .12) * edge, y * 1.42 * edge, Math.sign(z) * Math.abs(z) ** .64 * shell + bend)
  }
  geometry.computeVertexNormals()
  return geometry
}

function sculptureMaterial() {
  const uniform = {
    mirrorTime: { value: 0 }, mirrorEnergy: { value: 0 }, mirrorMorph: { value: 0 },
    rippleAge: { value: 8 }, rippleStrength: { value: 0 }, rippleCenter: { value: new Vector2() },
  }
  const material = new MeshStandardMaterial({ color: '#ececf1', metalness: 1, roughness: .156, envMapIntensity: 1.12 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniform)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `
      #include <common>
      uniform float mirrorTime, mirrorEnergy, mirrorMorph, rippleAge, rippleStrength;
      uniform vec2 rippleCenter;
      float liquidNoise(vec2 p) {
        vec2 cell = floor(p), f = fract(p);
        f = f*f*(3.0-2.0*f);
        vec4 seeds = vec4(dot(cell, vec2(17.1,81.7))) + vec4(0.0,17.1,81.7,98.8);
        vec4 hash = fract(sin(seeds) * 4371.7);
        return mix(mix(hash.x, hash.y, f.x), mix(hash.z, hash.w, f.x), f.y) - .5;
      }
      float liquidWave(vec3 p) {
        float rip = distance(p.xy, rippleCenter);
        float band = (rip - rippleAge * 1.65) * 2.8;
        float ring = exp(-band * band);
        float response = sin(12.4 * rip - rippleAge * 11.5) * ring * exp(-rippleAge * 1.15) * rippleStrength * .095;
        return mirrorEnergy * (.037 * sin(3.7*p.x + 2.3*p.y - mirrorTime * 1.1) +
                                .015 * sin(5.1*p.y - 2.8*p.x + mirrorTime * .9) +
                                .014 * liquidNoise(p.xy * 3.3 + vec2(mirrorTime * .28, 0))) +
          mirrorMorph * (.046 * cos(3.2*p.x - 2.5*p.y) + .022 * sin(5.0*p.x + 3.0*p.y)) + response;
      }
      vec3 liquidPoint(vec3 p, vec3 n) { return p + n * liquidWave(p); }
    `).replace('#include <beginnormal_vertex>', `
      #include <beginnormal_vertex>
      vec3 tangentA = normalize(cross(normal, abs(normal.y) > .96 ? vec3(1,0,0) : vec3(0,1,0)));
      vec3 tangentB = cross(normal, tangentA);
      vec3 root = liquidPoint(position, normal);
      vec3 dA = liquidPoint(position + tangentA * .016, normal) - root;
      vec3 dB = liquidPoint(position + tangentB * .016, normal) - root;
      objectNormal = normalize(cross(dA, dB));
    `).replace('#include <begin_vertex>', `
      #include <begin_vertex>
      transformed = liquidPoint(position, normal);
    `)
  }
  return { material, uniform }
}

const viewTarget = new Vector3()

function Sculpture({ world, active, onReady, revision }: Props) {
  const group = useRef<Group>(null)
  const pieces = useRef<Group>(null)
  const elapsed = useRef(0)
  const ticked = useRef(false)
  const geometry = useMemo(() => liquidGeometry(matchMedia('(max-width: 760px)').matches ? 68 : 112), [])
  const chrome = useMemo(sculptureMaterial, [])
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => () => { geometry.dispose(); chrome.material.dispose() }, [geometry, chrome])
  useEffect(() => { invalidate() }, [active, revision, invalidate])

  useFrame(({ camera, size, invalidate }, frameDelta) => {
    const object = group.current
    if (!object) return
    const mobile = size.width <= 760
    const dt = Math.min(frameDelta || 1 / 60, .05)
    const relax = active ? 1 : 0
    elapsed.current += dt * relax
    const time = elapsed.current
    const { pose, pointer, ripple } = world
    const ySize = 4.85
    const xSize = ySize * size.width / Math.max(size.height, 1)
    const scroll = world.scroll
    const drift = MathUtils.smoothstep(scroll, 0, .34)
    const progressX = mobile ? pose.mx : MathUtils.lerp(pose.x, -.236, drift)
    const progressY = mobile ? pose.my : pose.y + scroll * .03
    const scale = mobile
      ? pose.mobileZoom * Math.min(1, xSize / 2.84)
      : pose.zoom * (1 - scroll * .26)
    const cam = camera as OrthographicCamera

    // Slight camera travel and a target in the sculpture's lane keep the canvas anchored
    // while the same object moves between the matching DOM sightlines.
    cam.position.x = .21 * pose.yaw + pointer.x * .055 * relax
    cam.position.y = scroll * .24 + .09 * pose.yaw
    cam.position.z = 7.9 - Math.max(0, scale - 1) * 1.45
    viewTarget.set(0, 0, 0)
    cam.lookAt(viewTarget)
    cam.zoom = size.height / ySize * (1 + Math.max(0, scale - 1) * .033)
    cam.updateProjectionMatrix()

    object.position.set(
      progressX * xSize, progressY * ySize + Math.sin(time * .95) * pose.energy * .085,
      scroll * .18 + Math.max(0, scale - 1) * .25,
    )
    const breathe = 1 + Math.sin(time * 1.3) * .024 * pose.energy
    object.scale.set(scale * breathe, scale / breathe, scale)
    const yaw = pose.yaw + pointer.x * .17 * relax + Math.sin(time * .87) * .065 * pose.energy + scroll * .47
    const pitch = -.075 + pointer.y * .12 * relax + Math.sin(time * .67) * .054 * pose.energy
    object.rotation.y = active ? damp(object.rotation.y, yaw, 7, dt) : yaw
    object.rotation.x = active ? damp(object.rotation.x, pitch, 7, dt) : pitch
    object.rotation.z = pose.roll + Math.sin(time * .77) * pose.energy * .051
    chrome.uniform.mirrorTime.value = time
    chrome.uniform.mirrorEnergy.value = pose.energy * relax
    chrome.uniform.mirrorMorph.value = pose.morph
    chrome.uniform.rippleAge.value = Math.max(0, performance.now() / 1000 - ripple.at)
    chrome.uniform.rippleStrength.value = ripple.strength * relax
    chrome.uniform.rippleCenter.value.set(ripple.x, ripple.y)
    chrome.material.envMapIntensity = pose.light
    if (pieces.current) {
      pieces.current.visible = pose.separation > .008
      pieces.current.children.forEach((mesh, index) => {
        const orb = particles[index]
        const spread = pose.spread
        const phase = time * (.62 + index * .088) + orb.phase + scroll * 2.2
        mesh.position.set(
          orb.x * (.91 + spread * .44) + Math.cos(phase) * spread * .39,
          orb.y * (.83 + spread * .48) + Math.sin(phase) * spread * .34,
          orb.z + Math.sin(phase + 1.23) * spread * .60,
        )
        const radius = orb.scale * pose.separation
        mesh.scale.set(radius * 1.13, radius * 1.32, radius * .91)
        mesh.rotation.set(phase * .25, phase * .57, phase * .48)
      })
    }

    if (!ticked.current) { ticked.current = true; queueMicrotask(onReady) }
    if (active) invalidate()
  })

  return <group ref={group} dispose={null}>
    <mesh geometry={geometry} material={chrome.material} />
    <group ref={pieces}>
      {particles.map(({ phase }) => <mesh key={phase} geometry={geometry} material={chrome.material} />)}
    </group>
  </group>
}

export default function MirrorScene(props: Props) {
  return <Canvas className="mirror-canvas" orthographic camera={{ position: [0, 0, 8], near: .01, far: 110 }}
    dpr={matchMedia('(max-width: 760px)').matches ? 1 : [1, 1.45]} frameloop="demand" gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
    <Environment resolution={matchMedia('(max-width: 760px)').matches ? 128 : 256} frames={1}>
      <color attach="background" args={['#6a6d81']} />
      <Lightformer color="#ffffff" intensity={2.8} position={[-3.5, 3.7, 4.0]} scale={[3.25, 7.1, 1]} target={[0, 0, 0]} />
      <Lightformer color="#ecf0ff" intensity={2.45} position={[4.1, 1.85, -.1]} scale={[2.8, 7.5, 1]} target={[0, 0, 0]} />
      <Lightformer color="#f6ead8" intensity={1.85} position={[.35, 6.5, -.4]} scale={[8, 4.5, 1]} target={[0, 0, 0]} />
      <Lightformer color="#465eea" intensity={1.50} position={[3.3, -.2, 3.8]} scale={[1.35, 4.2, 1]} target={[0, 0, 0]} />
      <Lightformer color="#dce2fb" intensity={.87} position={[.5, 1.7, 7.0]} scale={[4.8, 4.2, 1]} target={[0, 0, 0]} />
      <Lightformer color="#ffffff" intensity={1.17} position={[-3.5, -3.4, -3.2]} scale={[9, 2.3, 1]} target={[0, 0, 0]} />
      <Lightformer color="#b4beef" intensity={1.6} position={[.7, -.5, -6.3]} scale={[5.5, 3.7, 1]} target={[0, 0, 0]} />
      <Lightformer color="#f0ebdb" intensity={.84} position={[-.25, -5.4, 1.7]} scale={[11, 6.5, 1]} target={[0, 0, 0]} />
    </Environment>
    <Sculpture {...props} />
  </Canvas>
}
