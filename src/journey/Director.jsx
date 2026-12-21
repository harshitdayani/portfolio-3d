import { useEffect, useRef } from 'react'
import { intro } from '../loader.js'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { CAREER_STAGES } from '../careerData.js'
import { LAST, REDUCED, curve, live, posToCurve, progressToPos } from './path.js'
import { FRAMES, SETBACK } from './Buildings.jsx'

const { clamp, damp, lerp, smoothstep } = MathUtils
const WALK = { distance: 14, pitch: 0.36 }
const focus = new Vector3()
const place = new Vector3()

/** Reads the scroll, moves the walk along and frames the camera. Runs before everything else each frame. */
export default function Director({ onStop }) {
  const camera = useThree((s) => s.camera)
  const { width, height } = useThree((s) => s.size)
  const eased = useRef({ x: 0, y: 0, zoom: 0, enter: 0 }).current
  const portrait = width < height

  // Slide the picture away from the card: right on wide screens, up on narrow ones
  useEffect(() => {
    camera.setViewOffset(width, height, portrait ? 0 : -width * 0.17, height * (portrait ? 0.245 : 0.055), width, height)
  }, [camera, width, height, portrait])

  useFrame(({ pointer, scene }, delta) => {
    const dt = Math.min(delta, 0.05)
    const goal = progressToPos(live.progress)
    const before = live.pos
    live.pos = REDUCED ? Math.round(goal) : damp(live.pos, goal, 5, dt)
    if (Math.abs(live.pos - goal) < 0.0005) live.pos = goal

    const u = posToCurve(live.pos)
    const was = place.copy(live.point)
    curve.getPointAt(u, live.point)
    curve.getTangentAt(u, live.heading)
    const moved = was.distanceTo(live.point) * Math.sign(live.pos - before)
    live.speed = REDUCED || !delta ? 0 : damp(live.speed, moved / Math.max(dt, 0.008), 14, dt)

    const stop = clamp(Math.round(live.pos), 0, LAST)
    const away = Math.abs(live.pos - stop)
    if (live.inspect !== -1 && (live.inspect !== stop || away > 0.03)) live.inspect = -1
    // Long jumps run straight past the stops between, so no card opens there
    onStop(stop, away < 0.09 && Math.abs(live.speed) < 5)

    // Blend the station's framing with a closer walking shot
    const near = 1 - smoothstep(away, 0.02, 0.26)
    const { distance, height: tall, yaw } = FRAMES[CAREER_STAGES[stop].buildingStyle]
    const next = FRAMES[CAREER_STAGES[clamp(Math.floor(live.pos) + 1, 0, LAST)].buildingStyle]
    const here = FRAMES[CAREER_STAGES[clamp(Math.floor(live.pos), 0, LAST)].buildingStyle]
    const [sx, , sz] = CAREER_STAGES[stop].pathwayPosition
    const settle = (key, value, speed) => (eased[key] = REDUCED ? value : damp(eased[key], value, speed, dt))
    const zoom = settle('zoom', live.inspect === stop ? 1 : 0, 4)
    const enter = 1 - settle('enter', intro.opened || REDUCED ? 1 : 0, 1.9) // the first approach, as the opening screen clears
    const px = settle('x', REDUCED ? 0 : pointer.x, 3)
    const py = settle('y', REDUCED ? 0 : pointer.y, 3)

    focus.set(sx, tall * 0.42, sz - SETBACK * 0.55).lerp(place.set(live.point.x, 1.7, live.point.z - 1), 1 - near)
    const room = portrait ? clamp(1.22 / (width / height) ** 0.62, 1, 2) : clamp(1.5 / (width / height), 1, 1.3)
    const far = lerp(WALK.distance, distance * (1 - 0.18 * zoom), near) * room * (1 + 0.55 * enter)
    const angle = lerp(here.yaw, next.yaw, smoothstep(live.pos % 1, 0.1, 0.9)) + zoom * 0.2 * Math.sign(yaw || 1) + px * 0.04
    const pitch = lerp(WALK.pitch, 0.24, near) - py * 0.02 + 0.22 * enter
    place.set(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch)).multiplyScalar(far).add(focus)

    // The walk itself is already smoothed, so the camera can stay exactly with it
    camera.position.copy(place)
    camera.lookAt(focus)
    // The haze starts just behind whatever is being looked at, near or far
    live.fog = camera.position.distanceTo(focus) + 5
    scene.fog.near = live.fog
    scene.fog.far = live.fog + 38
  }, -1)
  return null
}
