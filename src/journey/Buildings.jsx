import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { AdditiveBlending, DoubleSide, MathUtils, Shape } from 'three'
import { REDUCED, live } from './path.js'
import { glow, usePalette } from './materials.js'
import { Many, Sign, Solid, seeded } from './parts.jsx'
import { Halo } from './World.jsx'

// How the camera frames each style. height: tallest point. distance: how far back it stands.
export const FRAMES = {
  campus: { height: 7.4, distance: 23, yaw: 0.2 },
  brickStudio: { height: 5, distance: 18, yaw: -0.26 },
  videoStudio: { height: 5.8, distance: 19, yaw: 0.26 },
  midrise: { height: 8.6, distance: 26, yaw: -0.3 },
  tower: { height: 15, distance: 36, yaw: 0.3 },
  lab: { height: 8.4, distance: 24, yaw: -0.22 },
  hub: { height: 6.8, distance: 23, yaw: 0 },
}

const WINDOW = '#FFB259'

/** A wall of windows, most of them lit. Faces +z unless turned. */
function Windows({ m, cols, rows, at, gap = [1, 1.2], size = [0.55, 0.75], turn = 0, seed = 5 }) {
  const [lit, dark] = useMemo(() => {
    const random = seeded(seed)
    const groups = [[], []]
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      groups[random() < 0.72 ? 0 : 1].push([(c - (cols - 1) / 2) * gap[0], r * gap[1], 0, size[0], size[1], 0.08])
    return groups
  }, [])
  return (
    <group position={at} rotation-y={turn}>
      {lit.length > 0 && <Many items={lit} material={m(...glow(WINDOW, 0.95))} />}
      {dark.length > 0 && <Many items={dark} material={m('#3a2b22', { roughness: 0.25, metalness: 0.5 })} />}
    </group>
  )
}

/** Turns or bobs its children unless motion is reduced */
function Spin({ children, speed = 0.4, axis = 'y', bob = 0, ...props }) {
  const ref = useRef()
  const y = props.position?.[1] ?? 0
  useFrame(({ clock }, dt) => {
    if (REDUCED) return
    ref.current.rotation[axis] += dt * speed
    if (bob) ref.current.position.y = y + Math.sin(clock.elapsedTime * 1.4 + y) * bob
  })
  return <group ref={ref} {...props}>{children}</group>
}

const Plate = ({ m, w, at, children, size = 0.5 }) => (
  <group position={at}>
    <Solid size={[w, size * 1.9, 0.16]} material={m('#241812', { roughness: 0.5, metalness: 0.4 })} />
    <Solid size={[w, 0.05, 0.2]} material={m(...glow('#E06D3B', 1.6))} shadow={false} />
    <Sign size={size} position={[0, size * 0.98, 0.1]}>{children}</Sign>
  </group>
)

function Campus({ m, stage }) {
  const sand = m('#C99A66')
  const pale = m('#E2BE8E')
  const brick = m('#9A5433')
  const roof = m('#6b3622')
  const gable = useMemo(() => new Shape().moveTo(-3.3, 0).lineTo(3.3, 0).lineTo(0, 1.3).closePath(), [])
  return (
    <>
      {[0, 1, 2].map((i) => <Solid key={i} at={[0, i * 0.16, 1.9 - i * 0.28]} size={[6.8 - i * 0.3, 0.16, 1.6]} material={pale} />)}
      <Solid at={[0, 0.3, -0.7]} size={[6.2, 3.3, 3.4]} material={sand} />
      {[-2.75, -1.65, 1.65, 2.75].map((x) => <Solid key={x} shape="cylinder" at={[x, 0.48, 1.55]} size={[0.42, 3, 0.42]} material={pale} />)}
      <Solid at={[0, 3.48, 0]} size={[6.6, 0.4, 3.9]} material={pale} />
      <mesh position={[0, 3.88, 1.5]} material={sand} castShadow><extrudeGeometry args={[gable, { depth: 0.4, bevelEnabled: false }]} /></mesh>
      <Solid at={[0, 0.48, 1.02]} size={[1.3, 2.2, 0.1]} material={m('#4a2818')} />
      <Solid at={[0, 2.75, 1.02]} size={[1.3, 0.35, 0.1]} material={m(...glow(WINDOW, 1.1))} shadow={false} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 5, 0, -0.9]}>
          <Solid size={[3.8, 2.6, 2.8]} material={brick} />
          <Solid at={[0, 2.6, 0]} size={[4.1, 0.25, 3.1]} material={roof} />
          <Windows m={m} cols={3} rows={2} at={[0, 0.45, 1.42]} gap={[1.1, 1.05]} seed={s + 9} />
        </group>
      ))}
      <Solid at={[0, 3.6, -1.6]} size={[1.9, 2.4, 1.9]} material={brick} />
      <Solid shape="cylinder" at={[0, 5.1, -0.62]} size={[1.1, 0.08, 1.1]} rotation-x={Math.PI / 2} material={m(...glow('#F6E3C0', 0.7))} shadow={false} />
      <Solid at={[0, 5.1, -0.5]} size={[0.06, 0.36, 0.04]} material={roof} shadow={false} />
      <Solid at={[0.12, 5.07, -0.5]} size={[0.28, 0.06, 0.04]} material={roof} shadow={false} />
      <mesh position={[0, 6.65, -1.6]} rotation-y={Math.PI / 4} material={roof} castShadow><coneGeometry args={[1.55, 1.3, 4]} /></mesh>
      <Sign size={0.36} color="#4a2818" position={[0, 3.68, 2]}>{stage.sign}</Sign>
      <group position={[-3.4, 0, 5]}>
        <Solid size={[0.9, 1.05, 0.6]} material={m('#6b3f26')} />
        <Solid at={[0, 1.05, 0]} size={[1.05, 0.08, 0.72]} material={pale} />
        <Sign size={0.24} color="#E8C589" position={[0, 0.6, 0.32]}>2018</Sign>
      </group>
    </>
  )
}

function Cab({ m, ...props }) {
  const paint = m('#F0A32B', { roughness: 0.35, metalness: 0.2 })
  const dark = m('#1d1613', { roughness: 0.3, metalness: 0.5 })
  return (
    <group {...props}>
      <Solid at={[0, 0.28, 0]} size={[2.5, 0.48, 1.15]} material={paint} />
      <Solid at={[-0.1, 0.76, 0]} size={[1.35, 0.44, 0.94]} material={dark} />
      {[-0.75, -0.1, 0.54].map((x) => <Solid key={x} at={[x, 0.76, 0]} size={[0.1, 0.44, 0.98]} material={paint} />)}
      <Solid at={[-0.1, 1.18, 0]} size={[1.25, 0.08, 0.95]} material={paint} />
      <Solid at={[-0.1, 1.26, 0]} size={[0.5, 0.18, 0.24]} material={m(...glow('#FFE2A8', 1.4))} shadow={false} />
      {[-0.8, 0.8].flatMap((x) => [-0.56, 0.56].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.28, z]} rotation-x={Math.PI / 2} material={dark} castShadow><cylinderGeometry args={[0.27, 0.27, 0.18, 20]} /></mesh>
      )))}
      {[-0.36, 0.36].map((z) => <Solid key={z} at={[1.24, 0.48, z]} size={[0.06, 0.14, 0.24]} material={m(...glow('#FFF0CC', 2))} shadow={false} />)}
    </group>
  )
}

const Pin = ({ m, position, size = 1 }) => (
  <Spin position={position} speed={0.8} bob={0.14}>
    <group scale={size}>
      <mesh position-y={0.3} rotation-x={Math.PI} material={m('#E06D3B', { roughness: 0.35 })} castShadow><coneGeometry args={[0.3, 0.8, 24]} /></mesh>
      <mesh position-y={0.86} material={m('#E06D3B', { roughness: 0.35 })} castShadow><sphereGeometry args={[0.38, 24, 16]} /></mesh>
      <mesh position-y={0.86} material={m(...glow('#FFE2A8', 1.2))}><torusGeometry args={[0.38, 0.05, 10, 32]} /></mesh>
    </group>
  </Spin>
)

function BrickStudio({ m, stage }) {
  const brick = m('#A04F2E')
  const wood = m('#6B4226')
  const courses = useMemo(() => Array.from({ length: 7 }, (_, i) => [0, 0.42 + i * 0.42, 0, 5.24, 0.035, 4.04]), [])
  return (
    <>
      <Solid size={[5.2, 3.3, 4]} material={brick} />
      <Many items={courses} material={m('#7d3c22')} />
      <Solid at={[0, 3.3, 0]} size={[5.5, 0.28, 4.3]} material={wood} />
      <Solid at={[-1.1, 0, 1.98]} size={[2.4, 2.1, 0.1]} material={m(...glow('#E89A4B', 0.55))} shadow={false} />
      {[0.5, 1, 1.5].map((y) => <Solid key={y} at={[-1.1, y, 2.03]} size={[2.4, 0.05, 0.08]} material={wood} />)}
      <Solid at={[1.35, 0, 1.99]} size={[0.95, 1.9, 0.12]} material={wood} />
      <Solid at={[1.35, 1.1, 2.04]} size={[0.6, 0.6, 0.08]} material={m(...glow(WINDOW, 1))} shadow={false} />
      <Solid at={[-0.05, 2.15, 2.35]} size={[4.9, 0.1, 0.95]} rotation-x={0.28} material={m('#E06D3B')} />
      <Windows m={m} cols={3} rows={1} at={[2.64, 1.3, 0]} gap={[1.15, 1]} turn={Math.PI / 2} />
      <Windows m={m} cols={3} rows={1} at={[-2.64, 1.3, 0]} gap={[1.15, 1]} turn={-Math.PI / 2} />
      <Solid at={[1.7, 3.5, -1]} size={[0.55, 1.2, 0.55]} material={brick} />
      <Plate m={m} w={3.9} at={[-0.4, 3.62, 1.7]}>{stage.sign}</Plate>
      <Cab m={m} position={[4.4, 0, 2.6]} rotation-y={-0.4} />
      <Pin m={m} position={[4.4, 1.9, 2.6]} />
      <Pin m={m} position={[-4.4, 0.9, 1.4]} size={0.7} />
    </>
  )
}

function VideoStudio({ m, stage }) {
  const wood = m('#8A5A34')
  const cream = m('#D9B98F')
  const slats = useMemo(() => Array.from({ length: 23 }, (_, i) => [-2.95 + i * 0.268, 0.1, 2.03, 0.09, 3.1, 0.08]), [])
  const play = useMemo(() => new Shape().moveTo(-0.24, -0.34).lineTo(0.38, 0).lineTo(-0.24, 0.34).closePath(), [])
  return (
    <>
      <Solid size={[6.2, 3.3, 4]} material={wood} />
      <Many items={slats} material={m('#70462a')} shadow />
      <Solid at={[0, 3.3, 0]} size={[6.5, 0.22, 4.3]} material={cream} />
      <Solid at={[1.2, 3.5, -0.4]} size={[3.4, 1.8, 2.8]} material={cream} />
      <Solid at={[1.2, 5.3, -0.4]} size={[3.7, 0.18, 3.1]} material={wood} />
      <Windows m={m} cols={3} rows={1} at={[1.2, 3.95, 1.02]} gap={[1, 1]} size={[0.7, 0.9]} />
      <Windows m={m} cols={3} rows={1} at={[-3.14, 1.2, 0]} gap={[1.2, 1]} turn={-Math.PI / 2} />
      <Windows m={m} cols={3} rows={1} at={[3.14, 1.2, 0]} gap={[1.2, 1]} turn={Math.PI / 2} />
      {/* The class recording */}
      <Solid at={[-0.9, 0.72, 2.12]} size={[3.5, 2.05, 0.14]} material={m('#1b1411', { roughness: 0.3, metalness: 0.4 })} />
      <Solid at={[-0.9, 0.82, 2.2]} size={[3.3, 1.85, 0.03]} material={m(...glow('#7a4526', 0.55))} shadow={false} />
      <mesh position={[-0.9, 1.86, 2.26]} material={m(...glow('#FFE7C4', 1.5))}><shapeGeometry args={[play]} /></mesh>
      <Solid at={[-0.9, 0.98, 2.24]} size={[2.8, 0.06, 0.02]} material={m('#4a3020')} shadow={false} />
      <Solid at={[-1.5, 0.98, 2.26]} size={[1.6, 0.06, 0.02]} material={m(...glow('#F59E0B', 1.8))} shadow={false} />
      <Solid at={[2, 0, 2.05]} size={[1, 2, 0.12]} material={m(...glow(WINDOW, 0.7))} shadow={false} />
      <Plate m={m} w={3.7} at={[-1.3, 3.5, 1.85]} size={0.42}>{stage.sign}</Plate>
      {/* Coffee on the roof */}
      <group position={[-1.9, 3.52, -0.7]}>
        <mesh position-y={0.62} material={m('#F0E2CF', { roughness: 0.4 })} castShadow><cylinderGeometry args={[0.72, 0.56, 1.24, 32]} /></mesh>
        <mesh position={[0, 1.245, 0]} rotation-x={-Math.PI / 2} material={m('#3b2114', { roughness: 0.25 })}><circleGeometry args={[0.64, 32]} /></mesh>
        <mesh position={[-0.78, 0.66, 0]} material={m('#F0E2CF', { roughness: 0.4 })} castShadow><torusGeometry args={[0.3, 0.09, 12, 28]} /></mesh>
      </group>
      {['#E06D3B', '#E8C589', '#9A5433', '#F59E0B'].map((c, i) => <Solid key={c} at={[4.5, i * 0.26, 1.9]} size={[1.5 - i * 0.12, 0.24, 1.05]} rotation-y={i * 0.22 - 0.2} material={m(c)} />)}
    </>
  )
}

function Midrise({ m, stage }) {
  const concrete = m('#B79C83')
  const glass = m('#5b4636', { roughness: 0.12, metalness: 0.75 })
  const floors = [0, 1, 2, 3, 4]
  return (
    <>
      <Solid size={[7.4, 0.24, 5]} material={concrete} />
      {floors.map((i) => (
        <group key={i} position={[0, 0.24 + i * 1.32, 0]}>
          <Solid size={[6.7, 1.05, 4.3]} material={glass} />
          <Solid at={[0, 1.05, 0]} size={[7.2, 0.27, 4.8]} material={concrete} />
          {i > 0 && <Windows m={m} cols={7} rows={1} at={[0, 0.16, 2.17]} gap={[0.93, 1]} size={[0.68, 0.72]} seed={i * 7 + 3} />}
          {i > 0 && [-1, 1].map((s) => <Windows key={s} m={m} cols={4} rows={1} at={[s * 3.37, 0.16, 0]} gap={[0.98, 1]} size={[0.68, 0.72]} turn={s * Math.PI / 2} seed={i * 5 + 11} />)}
        </group>
      ))}
      {[-3.3, 3.3].map((x) => <Solid key={x} at={[x, 0, 2.2]} size={[0.32, 6.9, 0.32]} material={concrete} />)}
      <Solid at={[0, 0.24, 2.18]} size={[2.2, 1.05, 0.08]} material={m(...glow(WINDOW, 1.1))} shadow={false} />
      <Solid at={[0, 1.4, 2.9]} size={[3.2, 0.12, 1.5]} material={m('#E06D3B', { metalness: 0.4, roughness: 0.4 })} />
      <Plate m={m} w={3.6} at={[-1.5, 6.86, 1.9]} size={0.48}>{stage.sign}</Plate>
      {/* Insurance: cover over everything beneath it */}
      <group position={[2, 6.84, 0]}>
        <Solid shape="cylinder" size={[0.09, 1.9, 0.09]} material={m('#E8C589', { metalness: 0.8, roughness: 0.3 })} />
        <mesh position-y={1.1} scale={[1, 0.62, 1]} castShadow material={m('#E06D3B', { side: DoubleSide, flatShading: true })}><sphereGeometry args={[1.45, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
      {[-4.5, 4.5].map((x) => (
        <group key={x} position={[x, 0, 2.6]}>
          <Solid size={[1.1, 0.5, 1.1]} material={concrete} />
          <Solid shape="sphere" at={[0, 0.95, 0]} size={[1.15, 1.15, 1.15]} material={m('#7d5a2c', { flatShading: true })} />
        </group>
      ))}
    </>
  )
}

function Gear({ m, radius = 1, ...props }) {
  const teeth = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2)
  const brass = m('#C98A45', { metalness: 0.85, roughness: 0.32 })
  return (
    <Spin axis="z" speed={0.5} {...props}>
      <mesh material={brass} castShadow><torusGeometry args={[radius * 0.72, radius * 0.17, 12, 36]} /></mesh>
      {teeth.map((a) => <mesh key={a} position={[Math.cos(a) * radius * 0.95, Math.sin(a) * radius * 0.95, 0]} rotation-z={a} material={brass} castShadow><boxGeometry args={[radius * 0.26, radius * 0.24, radius * 0.26]} /></mesh>)}
      {[0, Math.PI / 2].map((a) => <mesh key={a} rotation-z={a} material={brass}><boxGeometry args={[radius * 1.4, radius * 0.13, radius * 0.13]} /></mesh>)}
    </Spin>
  )
}

function Tower({ m, stage }) {
  const stone = m('#6E4A35', { roughness: 0.55, metalness: 0.2 })
  const stoneLight = m('#8d6248', { roughness: 0.55, metalness: 0.2 })
  const copper = m('#C2693A', { metalness: 0.75, roughness: 0.35 })
  const tiers = [[6.8, 3.2, 5, 0, 5, 2], [5, 5.6, 4, 3.2, 4, 4], [3.6, 3.4, 3, 8.8, 3, 2]]
  const bars = [0.7, 1.1, 0.9, 1.6, 2.1]
  return (
    <>
      {tiers.map(([w, h, d, y, cols, rows], i) => (
        <group key={y} position={[0, y, 0]}>
          <Solid size={[w, h, d]} material={i % 2 ? stoneLight : stone} />
          <Solid at={[0, h - 0.12, 0]} size={[w + 0.25, 0.2, d + 0.25]} material={copper} />
          <Windows m={m} cols={cols} rows={rows} at={[0, 0.7, d / 2 + 0.02]} gap={[w / (cols + 0.4), 1.2]} size={[0.6, 0.8]} seed={i + 21} />
          {[-1, 1].map((s) => <Windows key={s} m={m} cols={cols - 1} rows={rows} at={[s * (w / 2 + 0.02), 0.7, 0]} gap={[d / (cols - 0.4), 1.2]} size={[0.6, 0.8]} turn={s * Math.PI / 2} seed={i + 31} />)}
          {[-1, 1].map((s) => <Solid key={s} at={[s * (w / 2 - 0.1), 0, d / 2]} size={[0.16, h, 0.2]} material={copper} />)}
        </group>
      ))}
      <Solid shape="cone" at={[0, 12.2, 0]} size={[0.5, 2.6, 0.5]} material={copper} />
      <mesh position={[0, 14.8, 0]} material={m(...glow('#F59E0B', 2.4))}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
      <Halo at={[0, 14.8, 0]} size={2.4} opacity={0.6} />
      <Plate m={m} w={4} at={[0, 2.95, 2.62]} size={0.62}>{stage.sign}</Plate>
      <Solid at={[0, 0, 2.52]} size={[1.7, 1.7, 0.1]} material={m(...glow(WINDOW, 1.1))} shadow={false} />
      {/* Industrial analytics: plant on one side, its readings on the other */}
      <group position={[-5, 0, 0.7]}>
        {[0, 1.35].map((z) => <Solid key={z} shape="cylinder" at={[0, 0, z]} size={[1.15, 2.4 - z * 0.5, 1.15]} material={copper} />)}
        <Solid at={[0.9, 1.6, 0]} size={[1.4, 0.16, 0.16]} material={copper} />
      </group>
      <Gear m={m} radius={0.95} position={[-5, 3.6, 0.7]} />
      <group position={[3.9, 0, 3]} rotation-y={-0.2}>
        <Solid size={[3.2, 0.14, 0.9]} material={stone} />
        {bars.map((h, i) => <Solid key={i} at={[-1.2 + i * 0.6, 0.14, 0]} size={[0.36, h, 0.36]} material={m(...glow(i === 4 ? '#F59E0B' : '#C2693A', i === 4 ? 1.3 : 0.4))} />)}
      </group>
    </>
  )
}

function Lab({ m, stage }) {
  const brass = m('#D6A457', { metalness: 0.9, roughness: 0.26 })
  const dark = m('#2d2019', { roughness: 0.4, metalness: 0.5 })
  const ribs = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * Math.PI * 2)
  return (
    <>
      <Solid shape="cylinder" size={[8.4, 0.35, 6.6]} material={dark} />
      <Solid shape="cylinder" at={[0, 0.35, 0]} size={[8, 0.06, 6.2]} material={m(...glow('#E06D3B', 1))} shadow={false} />
      <group position-y={0.4}>
        {/* Glass drum in a brass frame, with a floor and a gallery inside */}
        {ribs.map((a) => <Solid key={a} at={[Math.cos(a) * 2.72, 0, Math.sin(a) * 2.72]} size={[0.12, 4.2, 0.2]} rotation-y={-a} material={brass} />)}
        {[0, 4.2].map((y) => <Solid key={y} shape="cylinder" at={[0, y, 0]} size={[5.8, 0.24, 5.8]} material={brass} />)}
        <mesh position-y={1.5} rotation-x={-Math.PI / 2} material={m('#8a5a35', { side: DoubleSide })} castShadow><ringGeometry args={[1.7, 2.6, 40]} /></mesh>
        <mesh position-y={1.52} rotation-x={-Math.PI / 2} material={m(...glow(WINDOW, 1))}><ringGeometry args={[1.66, 1.74, 40]} /></mesh>
        <mesh position-y={2.1} renderOrder={2}>
          <cylinderGeometry args={[2.62, 2.62, 4.2, 48, 1, true]} />
          <meshStandardMaterial color="#E9A860" emissive="#E06D3B" emissiveIntensity={0.25} transparent opacity={0.34} roughness={0.05} metalness={0.5} depthWrite={false} side={DoubleSide} />
        </mesh>
        <mesh position-y={4.42} scale={[1, 0.5, 1]} renderOrder={2} castShadow>
          <sphereGeometry args={[2.6, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#E9A860" emissive="#F59E0B" emissiveIntensity={0.3} transparent opacity={0.72} roughness={0.08} metalness={0.6} />
        </mesh>
        <Solid shape="cylinder" at={[0, 5.7, 0]} size={[0.1, 1.5, 0.1]} material={brass} />
        <mesh position-y={7.2} material={m(...glow('#F59E0B', 2.2))}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
        <Halo at={[0, 7.2, 0]} size={2.2} opacity={0.6} />
        <Solid shape="cylinder" size={[1.5, 0.7, 1.5]} material={brass} />
        <Spin position={[0, 2.5, 0]} speed={0.6} bob={0.12}>
          <mesh material={m(...glow('#F59E0B', 1.7))}><icosahedronGeometry args={[0.72, 0]} /></mesh>
          {[0.3, 1.4, 2.5].map((a) => <mesh key={a} rotation={[a, a * 0.7, 0]} material={m(...glow('#E8C589', 1.2))}><torusGeometry args={[1.25, 0.025, 8, 60]} /></mesh>)}
        </Spin>
        <Halo at={[0, 2.5, 0]} size={5.5} opacity={0.55} />
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 5, 0, -0.4]}>
          <Solid size={[2.6, 2.8, 3.4]} material={dark} />
          <Solid at={[0, 2.8, 0]} size={[2.8, 0.16, 3.6]} material={brass} />
          <Windows m={m} cols={2} rows={2} at={[0, 0.45, 1.72]} gap={[1.05, 1.15]} size={[0.75, 0.8]} seed={s + 40} />
          <Windows m={m} cols={3} rows={2} at={[s * 1.32, 0.45, 0]} gap={[1, 1.15]} turn={s * Math.PI / 2} seed={s + 44} />
        </group>
      ))}
      <Plate m={m} w={2.4} at={[-5, 3, 1.3]} size={0.66}>{stage.sign}</Plate>
      {/* Fixed income: coupons paid on a steady schedule */}
      <group position={[5.1, 2.96, 0.6]}>{[0.5, 0.75, 1, 1.25].map((h, i) => <Solid key={i} shape="cylinder" at={[-0.9 + i * 0.6, 0, 0]} size={[0.46, h, 0.46]} material={brass} />)}</group>
    </>
  )
}

const hologram = { color: '#E8C589', transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }

function Hub({ m, stage }) {
  const brass = m('#D6A457', { metalness: 0.9, roughness: 0.26 })
  const data = useMemo(() => {
    const items = []
    for (let r = 0; r < 5; r++) for (let c = 0; c < 26; c++) {
      const a = Math.PI * (0.06 + (c / 25) * 0.88)
      const size = 0.1 + ((r * 7 + c * 5) % 5) * 0.045
      items.push([Math.cos(a) * 5.6, r * 0.62, -Math.sin(a) * 4.2, size, size, size, -a])
    }
    return items
  }, [])
  const screens = [-2.1, -0.95, 0.95, 2.1]
  return (
    <>
      <Solid shape="cylinder" size={[11.5, 0.22, 9]} material={m('#2d2019', { roughness: 0.4, metalness: 0.5 })} />
      <Solid shape="cylinder" at={[0, 0.22, 0]} size={[10.8, 0.05, 8.4]} material={m('#40291b', { roughness: 0.35, metalness: 0.6 })} />
      {[2.2, 3.4, 4.6].map((r, i) => <mesh key={r} rotation-x={-Math.PI / 2} position-y={0.29} scale={[1, 0.8, 1]} material={m(...glow('#E8C589', 0.9 - i * 0.2))}><ringGeometry args={[r, r + 0.05, 80]} /></mesh>)}
      <group position={[0, 3.1, -0.6]}>
        <Spin speed={0.5} bob={0.1}>
          <mesh material={m(...glow('#F59E0B', 1.5))}><icosahedronGeometry args={[0.85, 1]} /></mesh>
        </Spin>
        <Halo at={[0, 0, 0]} size={8} opacity={0.6} />
        {[[1.5, 0.4], [2, -0.55], [2.5, 0.7]].map(([r, tilt], i) => (
          <group key={r} rotation-x={Math.PI / 2 + tilt}>
            <Spin axis="z" speed={(i % 2 ? -0.35 : 0.45)}>
              <mesh material={m(...glow('#E8C589', 1.1))}><torusGeometry args={[r, 0.035, 8, 90, Math.PI * 1.7]} /></mesh>
              <mesh position={[r, 0, 0]} material={m(...glow('#F59E0B', 2.2))}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
              <mesh><ringGeometry args={[r - 0.28, r - 0.1, 90]} /><meshBasicMaterial {...hologram} opacity={0.09} /></mesh>
            </Spin>
          </group>
        ))}
      </group>
      <Solid shape="cylinder" at={[0, 0.25, -0.6]} size={[1.7, 0.9, 1.7]} material={brass} />
      <group position={[0, 1.2, 0]}><Many items={data} material={m(...glow('#F59E0B', 1.1))} /></group>
      {screens.map((x, i) => (
        <group key={x} position={[x * 1.95, 1.1, 1.1 - Math.abs(x) * 0.25]} rotation-y={-x * 0.22}>
          <mesh position-y={0.7}><planeGeometry args={[1.7, 1.15]} /><meshBasicMaterial {...hologram} opacity={0.14} /></mesh>
          {[0, 1, 2, 3].map((k) => <Solid key={k} at={[-0.25 + ((k * 7 + i * 3) % 4) * 0.04, 0.32 + k * 0.23, 0.01]} size={[1.1 - ((k * 5 + i * 2) % 4) * 0.2, 0.06, 0.01]} material={m(...glow(k === i % 4 ? '#E06D3B' : '#E8C589', 1))} shadow={false} />)}
        </group>
      ))}
      {[-5, 5].map((x) => <Solid key={x} at={[x, 0, -1.9]} size={[0.3, 5.7, 0.3]} material={brass} />)}
      <Solid at={[0, 5.6, -1.9]} size={[10.3, 0.3, 0.3]} material={brass} />
      <Plate m={m} w={5.4} at={[0, 5.85, -1.8]} size={0.62}>{stage.sign}</Plate>
    </>
  )
}

const STYLES = { campus: Campus, brickStudio: BrickStudio, videoStudio: VideoStudio, midrise: Midrise, tower: Tower, lab: Lab, hub: Hub }
export const SETBACK = 6.4 // how far behind the path a building stands

export function Building({ stage, index, onSelect, overlay }) {
  const root = useRef()
  const { m, rim } = usePalette()
  const [hover, setHover] = useState(false)
  const Style = STYLES[stage.buildingStyle]
  const { height } = FRAMES[stage.buildingStyle]
  const [x, , z] = stage.pathwayPosition

  useFrame((_, dt) => {
    // Neighbours further away than one stop are deep in the fog, so skip them
    root.current.visible = Math.abs(live.pos - index) < 1.75
    const on = hover ? 1 : live.inspect === index ? 0.8 : 0
    rim.value = REDUCED ? on : MathUtils.damp(rim.value, on, 8, dt)
  })
  const over = (value) => (e) => {
    e.stopPropagation()
    setHover(value)
    document.body.style.cursor = value ? 'pointer' : ''
  }
  return (
    <group position={[x, 0, z - SETBACK]}>
      <group ref={root}><Style m={m} stage={stage} /></group>
      {/* One simple box takes the pointer for the whole building */}
      <mesh position={[0, height / 2, 0.4]} visible={false} onPointerOver={over(true)} onPointerOut={over(false)}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 8) onSelect(index) }}>
        <boxGeometry args={[stage.buildingStyle === 'campus' ? 13 : 9, height, 5]} />
      </mesh>
      {hover && (
        <Html position={[0, height * 0.72, 3]} center portal={overlay} zIndexRange={[5, 0]}>
          <div className="glass pointer-events-none w-max rounded-lg px-3 py-2 text-center">
            <p className="font-display text-sm font-bold text-alabaster">{stage.company}</p>
            <p className="text-xs">{stage.domain}</p>
          </div>
        </Html>
      )}
    </group>
  )
}
