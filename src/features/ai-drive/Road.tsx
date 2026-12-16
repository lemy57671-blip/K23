import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3, type CubicBezierCurve3 } from 'three'
import type { DriveRig } from './driveMotion'

const colors = ['#7784b6', '#a9b7e7', '#343e63', '#404970', '#343e63', '#a9b7e7', '#7784b6', '#6b75ac'].map((color) => new Color(color))
const offsets = [-1, -.99, -.94, -.85, .85, .94, .99, 1]
const elevation = [-.22, -.055, 0, .012, .012, 0, -.055, -.22]

function roadMesh(curve: CubicBezierCurve3, width: number, endWidth: number, split: boolean, lane: number) {
  const positions = [], vertices = [], indices = []
  const samples = Math.max(20, Math.ceil(curve.getLength() * 3))
  const tone = new Color()
  const joint = split && lane !== 1 ? -.004 * (lane + 1) : 0
  for (let row = 0; row <= samples; row++) {
    const extent = MathUtils.lerp(width, endWidth, MathUtils.smoothstep(row / samples, 0, 1)) * .5
    const at = curve.getPointAt(row / samples)
    const vector = curve.getTangentAt(row / samples)
    for (let i = 0; i < offsets.length; i++) {
      const side = offsets[i] * extent
      positions.push(at.x + vector.z * side, at.y + elevation[i] + joint, at.z - vector.x * side)
      const shade = split ? tone.copy(colors[3]).lerp(colors[i], MathUtils.smoothstep(row / samples, .18, .54)) : colors[i]
      vertices.push(shade.r, shade.g, shade.b)
      if (i === 7 || row === samples) continue
      const a = row * 8 + i, b = a + 1, c = a + 8, d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new Float32BufferAttribute(positions, 3))
  mesh.setAttribute('color', new Float32BufferAttribute(vertices, 3))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  return mesh
}

export function Road({ curve, width = 4.35, endWidth = width, rig, order = -1, stage = 'fixed' }: {
  curve: CubicBezierCurve3; width?: number; endWidth?: number; rig: DriveRig; order?: number; stage?: 'fixed' | 'start' | 'junction' | 'finish'
}) {
  const parent = useRef<Group>(null)
  const seams = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => roadMesh(curve, width, endWidth, stage === 'junction', order), [curve, width, endWidth, stage, order])
  const dashes = Math.max(1, Math.floor(curve.getLength() / 2.24))

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => {
    if (!seams.current) return
    const matrix = new Matrix4(), rotation = new Quaternion(), scale = new Vector3(1, 1, 1), y = new Vector3(0, 1, 0)
    for (let i = 0; i < dashes; i++) {
      const t = (i + .50) / dashes
      const at = curve.getPointAt(t)
      const forward = curve.getTangentAt(t)
      at.y += .038
      rotation.setFromAxisAngle(y, Math.atan2(-forward.x, -forward.z))
      scale.setScalar(stage === 'junction' && t < .36 ? 0 : 1)
      seams.current.setMatrixAt(i, matrix.compose(at, rotation, scale))
    }
    seams.current.instanceMatrix.needsUpdate = true
    seams.current.computeBoundingSphere()
  }, [curve, dashes, stage])

  useFrame((_state, dt) => {
    if (!parent.current || stage === 'fixed' || rig.frozen) return
    const progress = stage === 'start' ? rig.assembly : stage === 'finish'
      ? rig.celebration : Math.max(rig.junction, rig.lane >= 0 ? 1 : 0)
    const t = MathUtils.smoothstep(progress, .12 + order * .08, .75 + order * .065)
    parent.current.visible = t > .017
    parent.current.position.y = MathUtils.damp(parent.current.position.y, -(1 - t) * (2.4 + order * .39), 10, dt)
  })

  return <group ref={parent} visible={stage === 'fixed'} position={[0, stage === 'fixed' ? 0 : -2.4, 0]}>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors roughness={.78} metalness={.055} /></mesh>
    <instancedMesh ref={seams} args={[undefined, undefined, dashes]}>
      <boxGeometry args={[.084, .013, .89]} /><meshStandardMaterial color="#e4e7f2" roughness={.65} />
    </instancedMesh>
  </group>
}

export function Trace({ path, rig, correct }: { path: CubicBezierCurve3; rig: DriveRig; correct: boolean }) {
  const geometry = useMemo(() => {
    const positions = [], uv = [], indices = []
    for (let i = 0; i <= 52; i++) {
      const t = i / 52, p = path.getPointAt(t), forward = path.getTangentAt(t)
      for (const side of [1.42, 1.66]) {
        positions.push(p.x + forward.z * side, p.y + .038, p.z - forward.x * side)
        uv.push(t, side === 1.42 ? 0 : 1)
      }
      if (i < 52) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const mesh = new BufferGeometry()
    mesh.setAttribute('position', new Float32BufferAttribute(positions, 3))
    mesh.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    mesh.setIndex(indices)
    return mesh
  }, [path])
  const uniforms = useMemo(() => ({ time: { value: 0 }, intensity: { value: .32 }, hue: { value: new Color(correct ? '#d9ff9a' : '#ccd6ff') } }), [correct])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_state, delta) => {
    if (rig.frozen) return
    uniforms.time.value += Math.min(delta, .05)
    uniforms.intensity.value = .37 + Math.min(.52, rig.speed / 28)
  })
  return <mesh geometry={geometry}>
    <shaderMaterial transparent depthWrite={false} side={2} uniforms={uniforms} vertexShader={`
      varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
    `} fragmentShader={`
      uniform float time,intensity;
      uniform vec3 hue;
      varying vec2 q;
      void main(){
        float wave = pow(.5+.5*cos(17.0*q.x - time*4.4), 3.0);
        float edge = smoothstep(0.0,.3,q.y)*(1.0-smoothstep(.68,1.0,q.y));
        gl_FragColor=vec4(hue,edge*(.36+wave*.64)*intensity);
      }
    `} />
  </mesh>
}
