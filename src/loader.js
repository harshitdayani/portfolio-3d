// Kept free of three.js imports so the opening screen starts before the 3D code arrives
export const intro = { opened: false }

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches

const SHOW_FOR = 2600 // ms: long enough to read the name and role, even when everything is cached
const GIVE_UP = 15000 // ms: open anyway rather than trap a visitor on a very slow device
const loader = document.getElementById('loader')
const app = document.getElementById('root')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

app.inert = true
// Start once the headline typeface is here, so the letters do not change shape mid-animation
const shown = Promise.race([document.fonts.load('700 1em "Space Grotesk"').catch(() => {}), wait(900)])
  .then(() => loader.classList.add('start'))
  .then(() => wait(REDUCED ? 1400 : SHOW_FOR))

let opening, failed
/** Call when the page behind the loader is ready to be seen. Extra calls do nothing. */
export function open() {
  if (failed) return
  opening ??= shown.then(async () => {
    loader.classList.add('ready')
    await wait(REDUCED ? 0 : 650)
    loader.classList.add('done')
    document.documentElement.classList.remove('loading')
    app.inert = false
    intro.opened = true
    await wait(1400)
    loader.remove()
  })
}

/** The 3D code never arrived: keep the name up and offer another way in. */
export function fail() {
  failed = true
  loader.classList.add('start', 'failed')
}

/** Call once the 3D code is here. If the scene itself then stalls, open anyway. */
export const giveUpLater = () => setTimeout(open, GIVE_UP)
