import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'

const STAR_COLORS = ['#ffffff', '#ffffff', '#f5d27a', '#c4a3ff', '#e9d5ff'].map((c) => new THREE.Color(c))

function starPositions(count: number, minR: number, maxR: number) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = minR + Math.random() * (maxR - minR)
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
    positions[i * 3 + 2] = r * Math.cos(phi)
    const c = STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0]
    colors.set([c.r, c.g, c.b], i * 3)
  }
  return { positions, colors }
}

/** Two slowly rotating star shells; the inner one twinkles. */
export function Starfield({ count, reduced }: { count: number; reduced: boolean }) {
  const far = useRef<THREE.Points>(null!)
  const near = useRef<THREE.Points>(null!)
  const nearMat = useRef<THREE.PointsMaterial>(null!)
  const farData = useMemo(() => starPositions(count, 22, 50), [count])
  const nearData = useMemo(() => starPositions(Math.round(count / 4), 12, 20), [count])
  const tex = getGlowTexture()

  useFrame(({ clock }, dt) => {
    const speed = reduced ? 0.1 : 1
    far.current.rotation.y += dt * 0.008 * speed
    far.current.rotation.x += dt * 0.002 * speed
    near.current.rotation.y -= dt * 0.012 * speed
    if (!reduced) nearMat.current.opacity = 0.65 + Math.sin(clock.elapsedTime * 1.7) * 0.3
  })

  return (
    <>
      <points ref={far}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farData.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[farData.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.45} map={tex} vertexColors transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <points ref={near}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearData.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[nearData.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={nearMat} size={0.4} map={tex} vertexColors transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  )
}

/** Golden dust drifting upward through the scene. */
export function GoldDust({ count, reduced, intensity }: { count: number; reduced: boolean; intensity: number }) {
  const points = useRef<THREE.Points>(null!)
  const mat = useRef<THREE.PointsMaterial>(null!)
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 13
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 0.5
      speeds[i] = 0.18 + Math.random() * 0.5
    }
    return { positions, speeds }
  }, [count])
  const tex = getGlowTexture()

  useFrame(({ clock }, dt) => {
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const m = reduced ? 0.12 : 1
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt * m
      arr[i * 3] += Math.sin(t * 0.6 + i) * 0.0015 * m
      if (arr[i * 3 + 1] > 6) arr[i * 3 + 1] = -5.5
    }
    attr.needsUpdate = true
    mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, intensity, 2, dt)
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={0.16} map={tex} color="#f7cf6b" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  )
}
