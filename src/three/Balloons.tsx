import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

type BalloonSpec = { x: number; y: number; z: number; color: string; s: number; gold: boolean }

// Wide screens: balloons frame the cake and stay clear of the headline.
const WIDE: BalloonSpec[] = [
  { x: -3.4, y: 1.0, z: -1.2, color: '#7c3aed', s: 1, gold: false },
  { x: 3.5, y: 1.3, z: -1.6, color: '#a855f7', s: 1.1, gold: false },
  { x: -4.4, y: -0.8, z: -2.6, color: '#e8b649', s: 0.9, gold: true },
  { x: 4.5, y: -0.5, z: -2.9, color: '#5b21b6', s: 0.95, gold: false },
  { x: -6.8, y: 2.4, z: -4.5, color: '#c084fc', s: 0.85, gold: false },
  { x: 7.0, y: 2.7, z: -5, color: '#e8b649', s: 0.8, gold: true },
]

// Portrait / narrow screens: four balloons hugging the cake, below the text.
const NARROW: BalloonSpec[] = [
  { x: -2.2, y: 0.6, z: -1.5, color: '#7c3aed', s: 0.95, gold: false },
  { x: 2.3, y: 0.9, z: -2, color: '#a855f7', s: 1, gold: false },
  { x: -2.7, y: -1.1, z: -2.6, color: '#e8b649', s: 0.85, gold: true },
  { x: 2.7, y: -0.9, z: -3, color: '#5b21b6', s: 0.9, gold: false },
]

function Balloon({ x, y, z, color, s, gold, index, reduced }: BalloonSpec & { index: number; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    const bob = reduced ? 0 : Math.sin(t * 0.8 + index * 1.3) * 0.18
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, y + bob, reduced ? 4 : 0.9 + index * 0.12, dt)
    ref.current.rotation.z = reduced ? 0 : Math.sin(t * 0.6 + index) * 0.08
  })
  return (
    <group ref={ref} position={[x, -10, z]} scale={s}>
      <mesh scale={[1, 1.18, 1]}>
        <sphereGeometry args={[0.5, 32, 24]} />
        <meshPhysicalMaterial color={color} roughness={0.2} metalness={gold ? 0.6 : 0.05} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      <mesh position={[0, -0.63, 0]}>
        <coneGeometry args={[0.07, 0.1, 12]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.48, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 1.6, 4]} />
        <meshBasicMaterial color="#e9d5ff" transparent opacity={0.45} />
      </mesh>
    </group>
  )
}

export function Balloons({ reduced }: { reduced: boolean }) {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const set = aspect < 1.2 ? NARROW : WIDE
  const kx = aspect < 0.8 ? 1 : aspect < 1.2 ? 1.35 : 1
  return (
    <group>
      {set.map((b, i) => (
        <Balloon key={i} {...b} x={b.x * kx} index={i} reduced={reduced} />
      ))}
    </group>
  )
}
