import { useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Starfield, GoldDust } from './Particles'
import { Cake } from './Cake'
import { Balloons } from './Balloons'
import type { Stage } from '../types'

/** Cheap procedural studio reflections so gold and balloons look premium (no HDR download). */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.55
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

/** Camera framing per screen shape + subtle pointer parallax. */
function CameraRig({ reduced }: { reduced: boolean }) {
  useFrame(({ camera, size, pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const aspect = size.width / size.height
    const z = aspect < 0.6 ? 13 : aspect < 0.85 ? 11.5 : aspect < 1.2 ? 10.5 : 9.6
    const px = reduced ? 0 : pointer.x * 0.6
    const py = reduced ? 0 : pointer.y * 0.3
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, 2, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.2 + py, 2, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3, dt)
    camera.lookAt(0, 0.3, 0)
  })
  return null
}

export default function Scene({ stage, replay, reduced }: { stage: Stage; replay: number; reduced: boolean }) {
  const small = window.innerWidth < 640
  return (
    <Canvas
      dpr={[1, small ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.2, 10], fov: 45, near: 0.1, far: 120 }}
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      aria-hidden
    >
      <StudioEnvironment />
      <ambientLight intensity={0.35} color="#b79cff" />
      <hemisphereLight args={['#c9b5ff', '#1a0b2e', 0.6]} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffe3b0" />
      <pointLight position={[-5, 2.5, -3]} intensity={40} distance={20} color="#8b5cf6" />
      <pointLight position={[5, -1, 3]} intensity={18} distance={16} color="#c084fc" />

      <Starfield count={small ? 500 : 900} reduced={reduced} />
      <GoldDust count={small ? 90 : 160} reduced={reduced} intensity={stage === 'intro' ? 0.45 : 0.95} />

      <Cake key={`cake-${replay}`} stage={stage} reduced={reduced} />
      {stage !== 'intro' && <Balloons key={`balloons-${replay}`} reduced={reduced} />}

      <CameraRig reduced={reduced} />
    </Canvas>
  )
}
