import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { NeutralToneMapping } from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { CAREER_STAGES } from './careerData.js'
import { LAST, REDUCED, live, progressToPos } from './journey/path.js'
import { Lights, Pathway, Scenery } from './journey/World.jsx'
import { Building } from './journey/Buildings.jsx'
import Character from './journey/Character.jsx'
import Director from './journey/Director.jsx'
import { open } from './loader.js'
import { Card, Header, Timeline } from './journey/Hud.jsx'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

const SCREENS_PER_STOP = 1.7 // scroll length of each leg of the walk, in screen heights

const TOUCH = matchMedia('(hover: none)').matches

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

// If the 3D fails for any reason, the visitor still gets the whole career as a page
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

const PlainPage = () => (
  <main className="mx-auto max-w-3xl space-y-6 px-5 pt-28 pb-16">
    {CAREER_STAGES.map((stage) => <div key={stage.id} className="glass rounded-2xl"><Card stage={stage} all /></div>)}
  </main>
)

// With reduced motion the scene is still, so it is drawn only when the visitor moves
let redraw = () => {}
function Redraw() {
  redraw = useThree((s) => s.invalidate)
  return null
}

// Sits after the scene, so it runs once everything has loaded, and opens the page after a few drawn frames
function Ready() {
  const drawn = useRef(0)
  useFrame(({ invalidate }) => {
    if (drawn.current > 3) return
    if (++drawn.current > 3) open()
    invalidate()
  })
  return null
}

export default function CareerJourney3D() {
  const track = useRef(null)
  const fill = useRef(null)
  const overlay = useRef(null)
  const [plain, setPlain] = useState(() => !hasWebGL())
  const [stop, setStop] = useState(0)
  const [arrived, setArrived] = useState(true)
  const [moved, setMoved] = useState(false)
  const stage = CAREER_STAGES[stop]

  useEffect(() => {
    if (plain) return open()
    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        live.progress = progress
        fill.current.style.transform = `scaleX(${progressToPos(progress) / LAST})`
        if (progress > 0.01) setMoved(true)
        redraw()
      },
    })
    return () => trigger.kill()
  }, [plain])

  const goTo = useCallback((i) => {
    const distance = Math.abs(i / LAST - live.progress) * LAST
    gsap.to(window, {
      scrollTo: { y: (i / LAST) * (track.current.offsetHeight - innerHeight), autoKill: true },
      duration: REDUCED ? 0 : Math.min(4.2, 1.4 + distance * 0.6),
      ease: 'power2.inOut',
    })
  }, [])

  // Clicking a building walks to it. Clicking the one you are at looks closer.
  const select = useCallback((i) => {
    if (Math.abs(live.pos - i) < 0.03) live.inspect = live.inspect === i ? -1 : i
    else goTo(i)
    redraw()
  }, [goTo])

  // Called every frame. React ignores a state that has not changed.
  const onStop = useCallback((i, here) => {
    setStop(i)
    setArrived(here)
  }, [])

  if (plain) return <><Header /><PlainPage /></>

  return (
    <>
      <Header />
      <div className="fixed inset-0">
        <Guard onFail={() => setPlain(true)}>
          <Canvas
            shadows="percentage"
            dpr={[1, 2]}
            frameloop={REDUCED ? 'demand' : 'always'}
            camera={{ fov: 30, near: 1, far: 90, position: [4, 9, 24] }}
            style={{ touchAction: 'pan-y' }}
            aria-hidden="true"
            gl={{ toneMapping: NeutralToneMapping, toneMappingExposure: 1.2 }}
            onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setPlain(true))}
          >
            <color attach="background" args={['#1D1611']} />
            <fog attach="fog" args={['#1D1611', 28, 66]} />
            <Director onStop={onStop} />
            <Redraw />
            <Suspense fallback={null}>
              <Lights />
              <Pathway />
              <Scenery />
              {CAREER_STAGES.map((s, i) => <Building key={s.id} stage={s} index={i} onSelect={select} overlay={overlay} />)}
              <Character />
              <Preload all />
              <Ready />
            </Suspense>
          </Canvas>
        </Guard>
        <div ref={overlay} className="pointer-events-none absolute inset-0 overflow-hidden" />
      </div>

      {/* The page's height is what gets scrolled; everything visible is fixed over it */}
      <main ref={track} style={{ height: `${(LAST * SCREENS_PER_STOP + 1) * 100}lvh` }}>
        <p className="sr-only" aria-live="polite">{`Stop ${stop + 1} of ${LAST + 1}: ${stage.company}, ${stage.role}`}</p>
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex h-[54svh] flex-col justify-end gap-3 px-3 pb-3 wide:top-20 wide:h-auto wide:justify-between wide:px-8 wide:pb-5">
          <div className="flex min-h-0 wide:flex-1 wide:items-center">
            {arrived && (
              <div key={stage.id} className="glass pointer-events-auto max-h-full w-full animate-rise overflow-y-auto rounded-2xl wide:w-[min(36vw,480px)]">
                <Card stage={stage} />
              </div>
            )}
          </div>
          <div>
            <p className={`mb-2 text-center text-[11px] text-alabaster sm:text-[13px] transition duration-500 ${moved ? 'hidden' : ''}`}>Scroll to walk • {TOUCH ? 'Tap milestones to jump • Tap buildings to inspect' : 'Click milestones to jump • Hover buildings to inspect'}</p>
            <Timeline current={stop} onSelect={goTo} fill={fill} />
          </div>
        </div>
      </main>
    </>
  )
}
