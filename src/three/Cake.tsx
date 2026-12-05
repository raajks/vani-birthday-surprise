import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'
import type { Stage } from '../types'

const PLATE_H = 0.12
const TIERS = [
  { r: 1.45, h: 0.85, color: '#3b1270', drip: '#fff1dc', seed: 1 },
  { r: 1.05, h: 0.7, color: '#6d28d9', drip: '#fff1dc', seed: 7 },
  { r: 0.68, h: 0.55, color: '#f4e9ff', drip: '#b794f6', seed: 13 },
]
const CAKE_TOP = PLATE_H + TIERS.reduce((sum, t) => sum + t.h, 0)
const CANDLE_COLORS = ['#f5d27a', '#d8c4ff', '#f5d27a', '#d8c4ff', '#fff7e6']

/** Where the cake sits for each stage of the story. */
const TARGETS: Record<Stage, { y: number; z: number; s: number }> = {
  intro: { y: -4.5, z: 0, s: 0.001 },
  reveal: { y: -1.95, z: 0, s: 1 },
  message: { y: -1.5, z: -2.5, s: 0.8 },
  final: { y: -2.2, z: 0, s: 0.88 },
}

const goldMaterial = new THREE.MeshStandardMaterial({ color: '#e8b649', metalness: 0.9, roughness: 0.25 })

/** Instanced ring of meshes around a tier (drips or pearls). */
function Ring({
  count,
  geometry,
  material,
  place,
}: {
  count: number
  geometry: THREE.BufferGeometry
  material: THREE.Material
  place: (i: number, a: number, p: THREE.Vector3, s: THREE.Vector3) => void
}) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    for (let i = 0; i < count; i++) {
      s.set(1, 1, 1)
      place(i, (i / count) * Math.PI * 2, p, s)
      m.compose(p, q, s)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count, place])
  return <instancedMesh ref={ref} args={[geometry, material, count]} />
}

const dripGeometry = new THREE.CapsuleGeometry(0.055, 0.2, 4, 8)
const pearlGeometry = new THREE.SphereGeometry(0.045, 12, 8)

function Tier({ r, h, base, color, drip, seed }: { r: number; h: number; base: number; color: string; drip: string; seed: number }) {
  const top = base + h
  const dripMat = useMemo(() => new THREE.MeshStandardMaterial({ color: drip, roughness: 0.35 }), [drip])
  const placeDrip = useMemo(
    () => (i: number, a: number, p: THREE.Vector3, s: THREE.Vector3) => {
      const len = 0.1 + Math.abs(Math.sin(i * 12.9898 + seed)) * 0.24
      s.set(1, len / 0.2, 1)
      p.set(Math.cos(a) * (r + 0.005), top - len / 2 - 0.02, Math.sin(a) * (r + 0.005))
    },
    [r, top, seed],
  )
  const placePearl = useMemo(
    () => (_: number, a: number, p: THREE.Vector3) => {
      p.set(Math.cos(a) * (r + 0.02), base + 0.05, Math.sin(a) * (r + 0.02))
    },
    [r, base],
  )

  return (
    <group>
      <mesh position={[0, base + h / 2, 0]}>
        <cylinderGeometry args={[r, r, h, 56]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      {/* frosting rim */}
      <mesh position={[0, top, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r - 0.03, 0.065, 12, 64]} />
        <meshStandardMaterial color={drip} roughness={0.35} />
      </mesh>
      <mesh position={[0, top + 0.005, 0]}>
        <cylinderGeometry args={[r - 0.03, r - 0.03, 0.02, 56]} />
        <meshStandardMaterial color={drip} roughness={0.35} />
      </mesh>
      <Ring count={Math.round(r * 14)} geometry={dripGeometry} material={dripMat} place={placeDrip} />
      <Ring count={Math.round(r * 24)} geometry={pearlGeometry} material={goldMaterial} place={placePearl} />
    </group>
  )
}

function Flame({ seed, reduced }: { seed: number; reduced: boolean }) {
  const outer = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Sprite>(null!)
  const tex = getGlowTexture()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (reduced ? 1.5 : 9) + seed
    const f = 1 + Math.sin(t) * 0.07 + Math.sin(t * 2.7) * 0.05
    outer.current.scale.set(1, 1.9 * f, 1)
    outer.current.rotation.z = reduced ? 0 : Math.sin(t * 0.6) * 0.1
    glow.current.scale.setScalar(0.7 * f)
  })
  return (
    <group position={[0, 0.6, 0]}>
      <mesh ref={outer}>
        <sphereGeometry args={[0.05, 16, 12]} />
        <meshBasicMaterial color="#ffb53d" toneMapped={false} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, -0.02, 0]} scale={[1, 1.5, 1]}>
        <sphereGeometry args={[0.025, 12, 10]} />
        <meshBasicMaterial color="#fff8e1" toneMapped={false} />
      </mesh>
      <sprite ref={glow}>
        <spriteMaterial map={tex} color="#ffae42" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  )
}

function Candles({ reduced }: { reduced: boolean }) {
  const light = useRef<THREE.PointLight>(null!)
  const spots = useMemo(
    () =>
      CANDLE_COLORS.map((_, i) => {
        const a = (i / CANDLE_COLORS.length) * Math.PI * 2 + 0.3
        return [Math.cos(a) * 0.4, CAKE_TOP, Math.sin(a) * 0.4] as const
      }),
    [],
  )
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    light.current.intensity = reduced ? 5 : 5 + Math.sin(t * 11) * 0.6 + Math.sin(t * 17.3) * 0.4
  })
  return (
    <group>
      {spots.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.045, 0.05, 0.48, 16]} />
            <meshStandardMaterial color={CANDLE_COLORS[i]} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.05, 6]} />
            <meshBasicMaterial color="#2a1a10" />
          </mesh>
          <Flame seed={i * 1.7} reduced={reduced} />
        </group>
      ))}
      <pointLight ref={light} position={[0, CAKE_TOP + 0.9, 0]} color="#ffb347" distance={6} decay={2} />
    </group>
  )
}

export function Cake({ stage, reduced }: { stage: Stage; reduced: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const tex = getGlowTexture()
  const tiers = useMemo(() => {
    let y = PLATE_H
    return TIERS.map((t) => {
      const base = y
      y += t.h
      return { ...t, base }
    })
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const target = TARGETS[stage]
    const g = group.current
    const k = reduced ? 8 : 2.4
    g.position.y = THREE.MathUtils.damp(g.position.y, target.y, k, dt)
    g.position.z = THREE.MathUtils.damp(g.position.z, target.z, k, dt)
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, target.s, k, dt))
    g.visible = g.scale.x > 0.02
    spin.current.rotation.y += dt * (reduced ? 0.05 : 0.28)
  })

  return (
    <group ref={group} position={[0, TARGETS.intro.y, 0]} scale={TARGETS.intro.s}>
      {/* soft purple aura behind the cake */}
      <sprite position={[0, 1.4, -1.2]} scale={[7.5, 6, 1]}>
        <spriteMaterial map={tex} color="#7c3aed" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {/* soft golden pool of light under the plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[6.5, 6.5]} />
        <meshBasicMaterial map={tex} color="#f5b942" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <group ref={spin}>
        <mesh position={[0, PLATE_H / 2, 0]} material={goldMaterial}>
          <cylinderGeometry args={[1.8, 1.9, PLATE_H, 64]} />
        </mesh>
        {tiers.map((t) => (
          <Tier key={t.seed} {...t} />
        ))}
        <Candles reduced={reduced} />
      </group>
    </group>
  )
}
