import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import { CAREER_STAGES, STATION_GAP } from '../careerData.js'

const { clamp, lerp, smoothstep } = MathUtils
export const LAST = CAREER_STAGES.length - 1
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches

// The path passes through every station and swings to one side between them.
const points = [new Vector3(-STATION_GAP * 0.8, 0, 3)]
CAREER_STAGES.forEach(({ pathwayPosition: [x, , z] }, i) => {
  points.push(new Vector3(x, 0, z))
  points.push(new Vector3(x + STATION_GAP / 2, 0, z * 0.5 + (i % 2 ? -1.6 : 4.2)))
})
export const curve = new CatmullRomCurve3(points, false, 'centripetal')
const STEPS = 40
curve.arcLengthDivisions = (points.length - 1) * STEPS
const lengths = curve.getLengths()
export const pathLength = lengths.at(-1)
const stationAt = CAREER_STAGES.map((_, i) => lengths[(1 + i * 2) * STEPS] / pathLength)

// Three units are used throughout:
//   scroll progress 0..1  ->  pos 0..LAST (2.5 = halfway from stop 2 to stop 3)  ->  place on the curve 0..1
const HOLD = 0.24 // share of each leg's scroll spent standing at the stop
export const progressToPos = (p) => {
  const leg = clamp(p, 0, 1) * LAST
  const i = Math.min(LAST - 1, Math.floor(leg))
  return i + smoothstep(leg - i, HOLD, 1 - HOLD)
}
export const posToCurve = (pos) => {
  const i = clamp(Math.floor(pos), 0, LAST - 1)
  return lerp(stationAt[i], stationAt[i + 1], pos - i)
}

// Values that change every frame. Kept outside React so scrolling never re-renders the scene.
export const live = { progress: 0, pos: 0, speed: 0, inspect: -1, fog: 28, point: new Vector3(), heading: new Vector3(1, 0, 0) }
