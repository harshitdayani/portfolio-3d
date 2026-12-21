import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'

// Standard material plus an amber rim light that can be faded in when a building is hovered.
function make(color, options, rim) {
  const material = new MeshStandardMaterial({ color, roughness: 0.78, ...options })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = rim
    shader.fragmentShader = `uniform float uRim;\n${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      `float edge = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
       outgoingLight += vec3(1.0, 0.42, 0.12) * uRim * (0.025 + 0.6 * pow(edge, 2.6));
       #include <opaque_fragment>`,
    )
  }
  material.customProgramCacheKey = () => 'rim'
  return material
}

const palette = (rim) => {
  const cache = new Map()
  return (color, options = {}) => {
    const key = color + JSON.stringify(options)
    if (!cache.has(key)) cache.set(key, make(color, options, rim))
    return cache.get(key)
  }
}

// One palette per building, so each can glow by itself
export const usePalette = () => useMemo(() => {
  const rim = { value: 0 }
  return { rim, m: palette(rim) }
}, [])
export const shared = palette({ value: 0 })
export const glow = (color, strength = 1.6) => ['#1a0f08', { emissive: color, emissiveIntensity: strength, roughness: 0.6 }]
