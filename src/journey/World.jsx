import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles } from '@react-three/drei'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Object3D } from 'three'
import { CAREER_STAGES, STATION_GAP } from '../careerData.js'
import { REDUCED, curve, live, pathLength, posToCurve } from './path.js'
import { glow, shared } from './materials.js'
import { Many, Solid, seeded } from './parts.jsx'

const START = -STATION_GAP
const END = CAREER_STAGES.at(-1).pathwayPosition[0] + STATION_GAP

export function Lights() {
  const key = useRef()
  const target = useMemo(() => new Object3D(), [])
  useFrame(() => {
    // The sun travels with the character, so one small shadow map stays sharp
    target.position.set(live.point.x, 0, live.point.z - 3)
    key.current.position.set(live.point.x + 9, 14, live.point.z + 13)
  })
  return (
    <>
      <hemisphereLight args={['#9a93a6', '#5a3a2a', 1.6]} />
      <directionalLight ref={key} target={target} color="#FFDDBB" intensity={3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-17, 17, 17, -14, 1, 48]} />
      </directionalLight>
      <primitive object={target} />
      <directionalLight color="#F59E0B" intensity={0.8} position={[-10, 7, -14]} />
      {/* Reflections for brass and glass, drawn here instead of downloaded */}
      <Environment resolution={64} frames={1} environmentIntensity={0.7}>
        <color attach="background" args={['#1D1611']} />
        <Lightformer form="rect" color="#FFC488" intensity={4} position={[6, 5, 6]} scale={[8, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" color="#E06D3B" intensity={2} position={[-7, 2, 3]} scale={[4, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" color="#E8C589" intensity={2} position={[0, 7, -5]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}

function ribbon(width, y) {
  const n = 700
  const position = new Float32Array(n * 6)
  const uv = new Float32Array(n * 4)
  const index = []
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1)
    const p = curve.getPointAt(u)
    const t = curve.getTangentAt(u)
    for (const [k, side] of [[0, -1], [1, 1]]) {
      position.set([p.x - t.z * side * width / 2, y, p.z + t.x * side * width / 2], i * 6 + k * 3)
      uv.set([u, k], i * 4 + k * 2)
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(position, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  if (g.attributes.normal.getY(0) < 0) g.setIndex(index.reverse()).computeVertexNormals()
  return g
}

const pathShader = {
  vertexShader: `varying vec2 vUv; varying float vDepth;
    void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vDepth = -p.z; gl_Position = projectionMatrix * p; }`,
  // uv.x runs along the path, uv.y across it
  fragmentShader: `varying vec2 vUv; varying float vDepth;
    uniform float uTime, uHere, uLength, uHalo, uFog; uniform vec3 uCopper, uAmber;
    void main() {
      float across = abs(vUv.y - 0.5) * 2.0;
      float walked = 1.0 - smoothstep(uHere - 0.002, uHere + 0.002, vUv.x);
      float metres = vUv.x * uLength;
      float tail = fract(metres / 16.0 - uTime * 0.32);
      float pulse = pow(tail, 9.0) * (1.0 - smoothstep(0.93, 1.0, tail));
      vec3 color = mix(uCopper, uAmber, pulse * 0.8);
      float a;
      if (uHalo > 0.5) a = pow(max(0.0, 1.0 - across), 2.0) * (0.10 + 0.20 * walked + 0.28 * pulse);
      else {
        float edge = smoothstep(0.80, 0.86, across) * (1.0 - smoothstep(0.95, 1.0, across));
        float centre = (1.0 - smoothstep(0.03, 0.07, across)) * smoothstep(0.35, 0.4, fract(metres / 1.1));
        a = edge * (0.35 + 0.65 * walked + pulse) + centre * (0.14 + 0.3 * walked + pulse);
      }
      gl_FragColor = vec4(color * a * (1.0 - smoothstep(uFog, uFog + 34.0, vDepth)), 1.0);
      #include <colorspace_fragment>
    }`,
}

export function Pathway() {
  const [stone, line, halo] = useMemo(() => [ribbon(2.1, 0.03), ribbon(2.1, 0.045), ribbon(7, 0.02)], [])
  const [lineUniforms, haloUniforms] = useMemo(() => [0, 1].map((h) => ({
    uTime: { value: 0 }, uHere: { value: 0 }, uLength: { value: pathLength }, uHalo: { value: h }, uFog: { value: 28 },
    uCopper: { value: new Color('#E06D3B') }, uAmber: { value: new Color('#F59E0B') },
  })), [])
  useFrame(({ clock }) => {
    for (const u of [lineUniforms, haloUniforms]) {
      u.uTime.value = REDUCED ? 0 : clock.elapsedTime
      u.uHere.value = posToCurve(live.pos)
      u.uFog.value = live.fog
    }
  })
  return (
    <>
      <mesh geometry={stone} material={shared('#33261d', { roughness: 0.6, metalness: 0.2 })} receiveShadow />
      {[[line, lineUniforms], [halo, haloUniforms]].map(([geometry, uniforms], i) => (
        <mesh key={i} geometry={geometry} renderOrder={1}>
          <shaderMaterial {...pathShader} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </>
  )
}

// A soft round glow, drawn once
export const haloTexture = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
})()
export const Halo = ({ at, size = 2, color = '#F59E0B', opacity = 0.5 }) => (
  <sprite position={at} scale={size}>
    <spriteMaterial map={haloTexture} color={color} opacity={opacity} transparent depthWrite={false} blending={AdditiveBlending} />
  </sprite>
)

export function Scenery() {
  const s = useMemo(() => {
    const random = seeded(11)
    const lamps = []
    for (let i = 0; i < CAREER_STAGES.length - 1; i++) for (const f of [0.34, 0.66]) {
      const u = posToCurve(i + f)
      const p = curve.getPointAt(u)
      const t = curve.getTangentAt(u)
      const side = f < 0.5 ? 1 : -1
      lamps.push([p.x + t.z * side * 1.75, p.z - t.x * side * 1.75])
    }
    // Trees stay off the path and out from in front of the buildings
    const trees = []
    const rocks = []
    const samples = curve.getSpacedPoints(260)
    for (let i = 0; i < 620; i++) {
      const x = START + random() * (END - START)
      const z = 8 - random() * 24
      const size = 0.7 + random() * 0.8
      const kind = random()
      if (samples.some((p) => Math.hypot(p.x - x, p.z - z) < 2.6)) continue
      if (CAREER_STAGES.some(({ pathwayPosition: [sx, , sz] }) => Math.abs(sx - x) < (z > sz ? 11 : 7.5) && z > sz - 11)) continue
      if (kind < 0.42) trees.push([x, z, size, kind])
      else if (kind < 0.62) rocks.push([x, -0.06, z, size * 0.5, size * 0.36, size * 0.45, random() * 3])
    }
    const skyline = []
    const lights = []
    for (let i = 0; i < 120; i++) {
      const x = START - 15 + random() * (END - START + 30)
      const z = -23 - random() * 16
      const w = 2 + random() * 3
      const h = 3 + random() * 10
      skyline.push([x, 0, z, w, h, w])
      for (let k = 0; k < 5; k++) lights.push([x + (random() - 0.5) * w * 0.7, 0.8 + random() * (h - 1.4), z + w / 2, 0.22, 0.32, 0.05])
    }
    return {
      lamps, rocks, skyline, lights,
      trunks: trees.map(([x, z, k]) => [x, 0, z, 0.13 * k, 0.9 * k, 0.13 * k]),
      leaves: [0, 1, 2].map((tone) => trees.filter((t) => Math.floor(t[3] / 0.14001) === tone).flatMap(([x, z, k]) => [
        [x, 0.55 * k, z, 1.35 * k, 1.5 * k, 1.35 * k], [x, 1.25 * k, z, 0.95 * k, 1.3 * k, 0.95 * k],
      ])),
    }
  }, [])
  const middle = (START + END) / 2
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[middle, 0, -8]} material={shared('#2a1c18', { roughness: 0.95 })} receiveShadow>
        <planeGeometry args={[END - START + 90, 90]} />
      </mesh>
      <Many items={s.skyline} material={shared('#1f1712')} />
      <Many items={s.lights} material={shared(...glow('#B8702E', 0.55))} />
      <Many items={s.rocks} shape="sphere" material={shared('#3b2d24')} shadow />
      <Many items={s.trunks} shape="cylinder" material={shared('#4a3020')} shadow />
      {['#8a4a26', '#a3632e', '#6d4a2a'].map((c, i) => s.leaves[i].length > 0 && <Many key={c} items={s.leaves[i]} shape="cone" material={shared(c, { flatShading: true })} shadow />)}
      <Many items={s.lamps.map(([x, z]) => [x, 0, z, 0.08, 1.9, 0.08])} shape="cylinder" material={shared('#5a3d28', { metalness: 0.7, roughness: 0.4 })} shadow />
      <Many items={s.lamps.map(([x, z]) => [x, 2, z, 0.3, 0.3, 0.3])} shape="sphere" material={shared(...glow('#FFC46B', 2))} />
      {s.lamps.map(([x, z]) => <Halo key={x} at={[x, 2, z]} size={2.6} opacity={0.4} />)}
      {CAREER_STAGES.map(({ id, pathwayPosition: [x, , z] }) => (
        <group key={id} position={[x, 0, z]}>
          <Solid shape="cylinder" size={[4.4, 0.07, 4.4]} shadow={false} material={shared('#3b2b20', { roughness: 0.55, metalness: 0.25 })} />
          <mesh rotation-x={-Math.PI / 2} position-y={0.08} material={shared(...glow('#E06D3B', 1.4))}>
            <ringGeometry args={[2.02, 2.1, 72]} />
          </mesh>
        </group>
      ))}
      <Sparkles count={240} position={[middle, 4, -2]} scale={[END - START, 8, 16]} size={2.4} speed={REDUCED ? 0 : 0.25} opacity={0.5} color="#E8C589" />
    </>
  )
}
