# 3D career journey

A scrolling 3D walk through Harshit Dayani's career, from graduation to today. Built with React, React Three Fiber, drei, GSAP and Tailwind CSS.

Live at https://harshitt-dev.vercel.app

## Run it

Needs Node.js 20.19 or later.

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`.

To add this to another Vite and React project, install the packages, copy `src/` and use the `tailwindcss()` plugin as in `vite.config.js`:

```bash
npm install three @react-three/fiber @react-three/drei gsap @fontsource/space-grotesk @fontsource/inter @fontsource/jetbrains-mono
npm install -D tailwindcss @tailwindcss/vite
```

## Where things are

| File | What it does |
|---|---|
| `src/careerData.js` | Every company, role, number, skill and link |
| `src/CareerJourney3D.jsx` | The canvas, scrolling, jumping and page layout |
| `src/loader.js`, `src/loader.css` | The opening screen. Its words are in `index.html` |
| `public/logo.svg` | The logo used on the site. `public/favicon.svg` and `.ico` are the tab icon, drawn to stay sharp when tiny. `brand/` has versions to download and share |
| `src/journey/path.js` | The path, and how scroll turns into walking |
| `src/journey/Director.jsx` | Moves the walk along and frames the camera |
| `src/journey/Character.jsx` | The character, its outfits and its movements |
| `src/journey/Buildings.jsx` | One building per style |
| `src/journey/World.jsx` | Lights, path glow, trees, lamps and skyline |
| `src/journey/Hud.jsx` | Cards, header and timeline |

## Add a company

Add an entry to `STAGES` in `src/careerData.js`, in date order. The path, camera, card and timeline grow to fit. Pick any `buildingStyle` and `avatarTier` from the lists at the top of that file.
