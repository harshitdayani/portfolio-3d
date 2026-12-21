import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CapsuleGeometry, Color, DoubleSide, MathUtils, MeshStandardMaterial, SphereGeometry } from 'three'
import { CAREER_STAGES } from '../careerData.js'
import { LAST, REDUCED, live } from './path.js'
import { glow, shared } from './materials.js'
import { Solid } from './parts.jsx'
import { Halo } from './World.jsx'

const { clamp, damp, lerp } = MathUtils

// One look per avatarTier. lean: forward slouch in radians, which straightens with experience.
// wears: which accessories are on. pose: what the arms do while standing at a stop.
const OUTFITS = [
  { top: '#2a1d2b', legs: '#2a2430', shoes: '#1c1512', lean: 0.02, wears: ['gown', 'cap', 'degree'], pose: 'raise' },
  { top: '#E8A33A', legs: '#4A5568', shoes: '#efe4d6', lean: 0.13, wears: ['backpack', 'phone'], pose: 'phone' },
  { top: '#8A4B2C', legs: '#3b3a42', shoes: '#efe4d6', lean: 0.1, wears: ['hood', 'headphones', 'laptop'], pose: 'type' },
  { top: '#C9B59C', legs: '#3a3029', shoes: '#5a3420', lean: 0.06, wears: ['collar', 'badge', 'laptop'], pose: 'type' },
  { top: '#5b3524', legs: '#2b221d', shoes: '#3a2115', lean: 0.02, wears: ['blazer', 'glasses', 'tablet'], pose: 'tablet' },
  { top: '#221a17', legs: '#1d1815', shoes: '#C2693A', lean: -0.01, wears: ['coat', 'glasses', 'headphones', 'trim', 'hologram', 'ring'], pose: 'type' },
  { top: '#3a2417', legs: '#1d1815', shoes: '#E8C589', lean: -0.04, wears: ['blazer', 'glasses', 'trim', 'goldtrim', 'ring', 'ring2'], pose: 'cheer' },
]
const LOOKS = OUTFITS.map((o) => ({ ...o, colors: [o.top, o.legs, o.shoes].map((c) => new Color(c)), wears: new Set(o.wears) }))

// Arm targets: [shoulder forward, shoulder out, elbow bend] for left then right
const POSES = {
  raise: [[0.05, 0.12, 0.2], [2.75, 0.25, 0.15]],
  phone: [[0.05, 0.1, 0.15], [0.75, -0.12, 1.5]],
  type: [[0.62, -0.1, 0.98], [0.62, -0.1, 0.98]],
  tablet: [[0.6, -0.14, 1.15], [0.95, -0.2, 1.15]],
  cheer: [[2.7, 0.35, 0.25], [2.7, 0.35, 0.25]],
}

const skin = shared('#B97A56', { roughness: 0.65 })
const hair = shared('#241713', { roughness: 0.9 })
const brass = shared('#E8C589', { metalness: 0.8, roughness: 0.3 })
const dark = shared('#1d1613', { roughness: 0.4, metalness: 0.4 })
const torso = new CapsuleGeometry(0.235, 0.3, 8, 20)
const upper = new CapsuleGeometry(0.075, 0.24, 6, 12).translate(0, -0.16, 0)
const thigh = new CapsuleGeometry(0.1, 0.28, 6, 12).translate(0, -0.2, 0)
const shin = new CapsuleGeometry(0.085, 0.28, 6, 12).translate(0, -0.2, 0)
const ball = new SphereGeometry(1, 24, 18)

export default function Character() {
  const root = useRef()
  const body = useRef()
  const upperBody = useRef()
  const head = useRef()
  const device = useRef()
  const spark = useRef()
  const rings = useRef()
  const arms = [useRef(), useRef()]
  const elbows = [useRef(), useRef()]
  const legs = [useRef(), useRef()]
  const knees = [useRef(), useRef()]
  const gear = useRef({}) // accessory name -> objects
  const worn = (name) => (o) => { if (o) (gear.current[name] ??= new Set()).add(o) }
  const cloth = useMemo(() => [0, 1, 2].map(() => new MeshStandardMaterial({ roughness: 0.82 })), [])
  const now = useRef({ stop: -1, walk: 0, phase: 0, turn: Math.PI / 2, burst: 0, lean: 0, arms: [[0, 0.1, 0.2], [0, 0.1, 0.2]] }).current

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const time = REDUCED ? 0 : clock.elapsedTime
    const ease = (a, b, k) => (REDUCED ? b : damp(a, b, k, dt))

    // The outfit changes halfway between two stops, inside a flash of gold
    const stop = clamp(Math.round(live.pos), 0, LAST)
    const look = LOOKS[CAREER_STAGES[stop].avatarTier]
    if (stop !== now.stop) {
      if (now.stop >= 0 && !REDUCED) now.burst = 1
      cloth.forEach((c, i) => now.stop < 0 && c.color.copy(look.colors[i]))
      now.stop = stop
      for (const [name, objects] of Object.entries(gear.current)) for (const o of objects) o.visible = look.wears.has(name)
    }
    cloth.forEach((c, i) => c.color.lerp(look.colors[i], REDUCED ? 1 : 1 - Math.exp(-7 * dt)))
    now.burst = Math.max(0, now.burst - dt * 1.3)

    // State machine: WALKING while the path moves underfoot, else IDLE, or CELEBRATING at the hub
    const walking = !REDUCED && Math.abs(live.speed) > 0.12
    const state = walking ? 'WALKING' : stop === LAST && LAST - live.pos < 0.05 ? 'CELEBRATING' : 'IDLE'
    now.walk = ease(now.walk, walking ? 1 : 0, 9)
    now.phase += clamp(Math.abs(live.speed) * 1.9, 0, 15) * dt
    const w = now.walk
    const stride = Math.sin(now.phase)

    // Face along the path, or towards the visitor when standing
    const facing = walking
      ? Math.atan2(live.heading.x * Math.sign(live.speed), live.heading.z * Math.sign(live.speed))
      : Math.atan2(camera.position.x - live.point.x, camera.position.z - live.point.z) + 0.25
    const gap = MathUtils.euclideanModulo(facing - now.turn + Math.PI, Math.PI * 2) - Math.PI
    now.turn += REDUCED ? gap : gap * (1 - Math.exp(-8 * dt))
    root.current.position.set(live.point.x, 0.07, live.point.z)
    root.current.rotation.y = now.turn

    const cheer = state === 'CELEBRATING' ? 1 : 0
    const hop = cheer * Math.abs(Math.sin(time * 4.2)) * 0.2
    body.current.position.y = 0.98 + hop + w * Math.abs(Math.cos(now.phase)) * 0.045 + (1 - w) * Math.sin(time * 1.8) * 0.008
    body.current.scale.setScalar(1 + Math.sin(now.burst * Math.PI) * 0.1)
    now.lean = ease(now.lean, look.lean + w * 0.05, 6)
    upperBody.current.rotation.set(now.lean, w * stride * 0.12, 0)
    head.current.rotation.set(-now.lean + (1 - w) * (look.pose === 'type' || look.pose === 'phone' ? 0.24 : 0) + Math.sin(time * 0.9) * 0.03, (1 - w) * Math.sin(time * 0.6) * 0.12, 0)

    POSES[look.pose].forEach((pose, i) => {
      const side = i ? 1 : -1
      const typing = look.pose === 'type' ? Math.sin(time * 11 + i * 2) * 0.035 : 0
      const wave = look.pose === 'cheer' || (look.pose === 'raise' && i) ? Math.sin(time * 5 + i) * 0.13 : 0
      const target = [
        lerp(pose[0] + typing, stride * side * 0.62, w),
        lerp(pose[1] + wave, 0.1, w),
        lerp(pose[2], 0.45, w),
      ]
      const arm = now.arms[i]
      target.forEach((v, k) => { arm[k] = ease(arm[k], v, 14) })
      arms[i].current.rotation.set(-arm[0], 0, arm[1] * side)
      elbows[i].current.rotation.x = -arm[2]
      const swing = stride * side * -0.6 * w
      legs[i].current.rotation.x = -swing
      knees[i].current.rotation.x = w * Math.max(0, Math.sin(now.phase + (i ? 0 : Math.PI) + 0.9)) * 0.95
    })

    // Laptops and tablets come out only when standing still
    device.current.scale.setScalar(Math.max(0.001, 1 - w * 1.4))
    rings.current.rotation.y = time * 0.7
    spark.current.scale.setScalar(0.4 + (1 - now.burst) * 2.6)
    spark.current.children.forEach((o) => { o.material.opacity = now.burst * 0.8 })
  })

  return (
    <group ref={root} scale={1.12}>
      <group ref={body}>
        <group ref={upperBody}>
          <mesh geometry={torso} position-y={0.32} scale={[1, 1, 0.74]} material={cloth[0]} castShadow />
          <Solid shape="cylinder" at={[0, 0.6, 0]} size={[0.16, 0.16, 0.16]} material={skin} />

          <group ref={head} position-y={0.92}>
            <mesh geometry={ball} scale={[0.2, 0.225, 0.205]} material={skin} castShadow />
            <mesh geometry={ball} position={[0, 0.055, -0.03]} scale={[0.216, 0.205, 0.212]} material={hair} castShadow />
            <mesh geometry={ball} position={[0.05, 0.185, 0.07]} scale={[0.15, 0.07, 0.12]} material={hair} />
            {[-1, 1].map((s) => <mesh key={s} geometry={ball} position={[s * 0.075, -0.005, 0.183]} scale={[0.02, 0.028, 0.02]} material={dark} />)}
            {[-1, 1].map((s) => <mesh key={s} geometry={ball} position={[s * 0.2, -0.02, 0]} scale={[0.03, 0.05, 0.035]} material={skin} />)}
            <mesh position={[0, -0.075, 0.178]} rotation={[0.2, 0, Math.PI]} material={shared('#7d3f2c')}><torusGeometry args={[0.045, 0.01, 6, 16, Math.PI]} /></mesh>
            <group ref={worn('glasses')}>
              {[-1, 1].map((s) => <mesh key={s} position={[s * 0.077, -0.003, 0.2]} material={brass}><torusGeometry args={[0.055, 0.009, 8, 24]} /></mesh>)}
              <Solid at={[0, -0.006, 0.2]} size={[0.05, 0.012, 0.012]} material={brass} shadow={false} />
            </group>
            <group ref={worn('headphones')}>
              <mesh position-y={0.01} material={dark}><torusGeometry args={[0.25, 0.022, 8, 32, Math.PI]} /></mesh>
              {[-1, 1].map((s) => <mesh key={s} position={[s * 0.235, -0.01, 0]} rotation-z={Math.PI / 2} material={shared(...glow('#E06D3B', 0.5))} castShadow><cylinderGeometry args={[0.075, 0.075, 0.07, 20]} /></mesh>)}
            </group>
            <group ref={worn('cap')} position-y={0.17} rotation-x={-0.08}>
              <Solid shape="cylinder" size={[0.42, 0.11, 0.42]} material={dark} />
              <Solid at={[0, 0.11, 0]} size={[0.6, 0.03, 0.6]} rotation-y={Math.PI / 4} material={dark} />
              <Solid at={[0.29, -0.08, 0.05]} size={[0.02, 0.21, 0.02]} material={brass} shadow={false} />
              <mesh geometry={ball} position={[0.29, -0.09, 0.05]} scale={0.032} material={brass} />
            </group>
          </group>

          <group ref={worn('hood')}><mesh position={[0, 0.63, -0.08]} rotation-x={1.25} material={cloth[0]} castShadow><torusGeometry args={[0.15, 0.07, 10, 24]} /></mesh></group>
          <group ref={worn('backpack')}>
            <Solid at={[0, 0.12, -0.29]} size={[0.36, 0.48, 0.2]} material={shared('#6B3A22')} />
            <Solid at={[0, 0.16, -0.41]} size={[0.26, 0.2, 0.06]} material={shared('#E06D3B')} />
            {[-1, 1].map((s) => <Solid key={s} at={[s * 0.13, 0.2, 0.165]} size={[0.05, 0.36, 0.03]} material={shared('#6B3A22')} />)}
          </group>
          <group ref={worn('collar')}>
            {[-1, 1].map((s) => <Solid key={s} at={[s * 0.06, 0.55, 0.12]} size={[0.11, 0.06, 0.05]} rotation-z={s * -0.5} material={shared('#F0E6D8')} />)}
            <Solid at={[0, 0.12, 0.17]} size={[0.02, 0.44, 0.02]} material={shared('#8d7a62')} shadow={false} />
          </group>
          <group ref={worn('badge')}>
            {[-1, 1].map((s) => <Solid key={s} at={[s * 0.05, 0.3, 0.18]} size={[0.018, 0.27, 0.015]} rotation-z={s * -0.26} material={shared('#E06D3B')} shadow={false} />)}
            <Solid at={[0, 0.16, 0.185]} size={[0.12, 0.15, 0.015]} material={shared('#F6F1EB')} shadow={false} />
          </group>
          <group ref={worn('blazer')}>
            <Solid at={[0, 0.2, 0.158]} size={[0.13, 0.4, 0.03]} material={shared('#F0E6D8')} shadow={false} />
            <Solid at={[0, 0.2, 0.178]} size={[0.045, 0.36, 0.015]} material={shared('#E06D3B')} shadow={false} />
            {[-1, 1].map((s) => <Solid key={s} at={[s * 0.1, 0.24, 0.166]} size={[0.07, 0.36, 0.04]} rotation-z={s * -0.16} material={cloth[0]} />)}
          </group>
          <group ref={worn('trim')}>
            {[-1, 1].map((s) => <Solid key={s} at={[s * 0.075, 0.06, 0.182]} size={[0.014, 0.5, 0.014]} rotation-z={s * -0.1} material={shared(...glow('#F59E0B', 1.8))} shadow={false} />)}
          </group>
          <group ref={worn('goldtrim')}>
            {[-1, 1].map((s) => <mesh key={s} geometry={ball} position={[s * 0.235, 0.52, 0]} scale={[0.1, 0.045, 0.1]} material={brass} castShadow />)}
          </group>

          {arms.map((arm, i) => (
            <group key={i} ref={arm} position={[(i ? 1 : -1) * 0.28, 0.5, 0]}>
              <mesh geometry={upper} material={cloth[0]} castShadow />
              <group ref={elbows[i]} position-y={-0.32}>
                <mesh geometry={upper} scale={[0.88, 0.92, 0.88]} material={cloth[0]} castShadow />
                <mesh geometry={ball} position-y={-0.35} scale={0.07} material={skin} castShadow />
                {i === 1 && <group ref={worn('degree')}><mesh position-y={-0.38} rotation-z={Math.PI / 2} material={shared('#F6E9D2')} castShadow><cylinderGeometry args={[0.045, 0.045, 0.42, 16]} /></mesh><mesh position-y={-0.38} rotation-z={Math.PI / 2} material={shared('#E06D3B')}><cylinderGeometry args={[0.05, 0.05, 0.06, 16]} /></mesh></group>}
                {i === 1 && <group ref={worn('phone')}><Solid at={[0, -0.5, 0.05]} size={[0.1, 0.2, 0.02]} material={shared(...glow('#F59E0B', 0.7))} shadow={false} /></group>}
              </group>
            </group>
          ))}

          <group ref={device} position={[0, 0.2, 0.52]}>
            <group ref={worn('laptop')}>
              <Solid size={[0.46, 0.02, 0.3]} material={shared('#b8a28a', { metalness: 0.7, roughness: 0.3 })} />
              <group position={[0, 0.02, 0.15]} rotation-x={0.35}>
                <Solid size={[0.46, 0.3, 0.02]} material={shared('#b8a28a', { metalness: 0.7, roughness: 0.3 })} />
                <Solid at={[0, 0.02, -0.012]} size={[0.42, 0.26, 0.01]} material={shared(...glow('#FFC46B', 0.9))} shadow={false} />
                <mesh geometry={ball} position={[0, 0.16, 0.014]} scale={[0.03, 0.03, 0.006]} material={shared(...glow('#E06D3B', 1.4))} />
              </group>
            </group>
            <group ref={worn('tablet')} rotation-x={-0.6} position-y={0.02}>
              <Solid size={[0.32, 0.42, 0.02]} material={dark} />
              <Solid at={[0, 0.02, -0.012]} size={[0.28, 0.38, 0.01]} material={shared(...glow('#FFC46B', 0.9))} shadow={false} />
            </group>
            <group ref={worn('hologram')} position-y={0.12}>
              <mesh rotation-x={-0.35}><planeGeometry args={[0.7, 0.42]} /><meshBasicMaterial color="#E8C589" transparent opacity={0.3} side={DoubleSide} depthWrite={false} /></mesh>
              {[-0.2, -0.05, 0.1].map((x, i) => <Solid key={x} at={[x, -0.14, 0.03]} size={[0.07, 0.12 + i * 0.07, 0.01]} material={shared(...glow('#F59E0B', 1.6))} shadow={false} />)}
            </group>
          </group>
        </group>

        <group ref={worn('gown')}>
          <mesh position-y={-0.12} material={cloth[0]} castShadow><cylinderGeometry args={[0.235, 0.42, 1.15, 28, 1, true]} /></mesh>
          {[-1, 1].map((s) => <Solid key={s} at={[s * 0.07, -0.55, 0.3]} size={[0.07, 1.05, 0.02]} rotation-x={-0.15} material={shared('#E8C589')} shadow={false} />)}
        </group>
        <group ref={worn('coat')}>
          <mesh position-y={-0.16} castShadow material={shared('#221a17', { side: DoubleSide })}><cylinderGeometry args={[0.235, 0.33, 0.66, 28, 1, true, 0.45, Math.PI * 2 - 0.9]} /></mesh>
        </group>

        {legs.map((leg, i) => (
          <group key={i} ref={leg} position={[(i ? 1 : -1) * 0.115, 0.02, 0]}>
            <mesh geometry={thigh} material={cloth[1]} castShadow />
            <group ref={knees[i]} position-y={-0.42}>
              <mesh geometry={shin} material={cloth[1]} castShadow />
              <mesh geometry={ball} position={[0, -0.44, 0.055]} scale={[0.095, 0.075, 0.17]} material={cloth[2]} castShadow />
            </group>
          </group>
        ))}

        <group ref={rings}>
          <group ref={worn('ring')}><mesh rotation-x={Math.PI / 2 + 0.25} material={shared(...glow('#E8C589', 1.6))}><torusGeometry args={[0.72, 0.012, 8, 64]} /></mesh><mesh geometry={ball} position={[0.72, 0, 0]} scale={0.045} material={shared(...glow('#F59E0B', 2.4))} /></group>
          <group ref={worn('ring2')}><mesh rotation-x={Math.PI / 2 - 0.35} position-y={0.25} material={shared(...glow('#F59E0B', 1.6))}><torusGeometry args={[0.9, 0.012, 8, 64]} /></mesh></group>
        </group>
      </group>
      <group ref={spark} position-y={1}>
        <Halo at={[0, 0, 0]} size={2} color="#E8C589" opacity={0} />
        <mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.7, 0.02, 8, 48]} /><meshBasicMaterial color="#E8C589" transparent opacity={0} depthWrite={false} /></mesh>
      </group>
    </group>
  )
}
