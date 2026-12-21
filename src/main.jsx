import { createRoot } from 'react-dom/client'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/jetbrains-mono/400.css'
import './index.css'
import './loader.css'
import { fail, giveUpLater } from './loader.js'

// The 3D is the heavy part, so it loads after the opening screen is on show
const start = async () => {
  const { default: CareerJourney3D } = await import('./CareerJourney3D.jsx')
  createRoot(document.getElementById('root')).render(<CareerJourney3D />)
  giveUpLater()
}
start().catch((error) => {
  console.error(error)
  fail()
})
