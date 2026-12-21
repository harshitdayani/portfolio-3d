import { useLayoutEffect, useRef } from 'react'
import { BoxGeometry, ConeGeometry, CylinderGeometry, Object3D, SphereGeometry } from 'three'
import { Text } from '@react-three/drei'
import signFont from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff?url'

// Shared shapes, 1 unit in size, standing on the ground
const box = new BoxGeometry().translate(0, 0.5, 0)
const cylinder = new CylinderGeometry(0.5, 0.5, 1, 28).translate(0, 0.5, 0)
const cone = new ConeGeometry(0.5, 1, 28).translate(0, 0.5, 0)
const sphere = new SphereGeometry(0.5, 28, 18)
const shapes = { box, cylinder, cone, sphere }

/** A solid shape. at: where its base sits. size: [width, height, depth]. */
export const Solid = ({ shape = 'box', at = [0, 0, 0], size = [1, 1, 1], shadow = true, ...props }) => (
  <mesh geometry={shapes[shape]} position={at} scale={size} castShadow={shadow} receiveShadow {...props} />
)

const dummy = new Object3D()
/** Many copies of one shape in a single draw call. items: [x, y, z, w, h, d, turn] */
export function Many({ items, shape = 'box', material, shadow = false }) {
  const ref = useRef()
  useLayoutEffect(() => {
    items.forEach(([x, y, z, w, h, d, turn = 0], i) => {
      dummy.position.set(x, y, z)
      dummy.scale.set(w, h, d)
      dummy.rotation.set(0, turn, 0)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[shapes[shape], material, items.length]} castShadow={shadow} receiveShadow />
}

export const Sign = ({ children, size = 0.5, color = '#F6F1EB', ...props }) => (
  <Text font={signFont} fontSize={size} color={color} anchorX="center" anchorY="middle" letterSpacing={0.02} {...props}>{children}</Text>
)

// The same "random" numbers every visit
export const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
