import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion'
import { Intro, Reveal, Message, Final } from './components/Stages'
import { MusicToggle } from './components/MusicToggle'
import { celebrationBurst } from './lib/confetti'
import type { Stage } from './types'

// The 3D scene loads in its own chunk so the intro text paints instantly.
const Scene = lazy(() => import('./three/Scene'))

/** Reveal moves on to the letter by itself after this long (button skips ahead). */
const REVEAL_DURATION = 7500

export default function App() {
  // dev-only: ?stage=reveal|message|final jumps straight to a stage (stripped from production builds)
  const [stage, setStage] = useState<Stage>(() =>
    import.meta.env.DEV ? ((new URLSearchParams(location.search).get('stage') as Stage | null) ?? 'intro') : 'intro',
  )
  const [replay, setReplay] = useState(0)
  const reduced = useReducedMotion() ?? false

  const celebrate = useCallback(() => {
    setStage('reveal')
    setReplay((n) => n + 1)
  }, [])

  // confetti in sync with the cake rising, every time the reveal plays
  useEffect(() => {
    if (stage !== 'reveal') return
    const burst = window.setTimeout(celebrationBurst, 650)
    const next = window.setTimeout(() => setStage('message'), REVEAL_DURATION)
    return () => {
      clearTimeout(burst)
      clearTimeout(next)
    }
  }, [stage, replay])

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-[100svh] w-full overflow-hidden select-none">
        <div className="absolute inset-0">
          <Suspense fallback={null}>
            <Scene stage={stage} replay={replay} reduced={reduced} />
          </Suspense>
        </div>
        <div className="vignette pointer-events-none absolute inset-0" />

        <MusicToggle />

        <AnimatePresence mode="wait">
          {stage === 'intro' && <Intro key="intro" onOpen={celebrate} />}
          {stage === 'reveal' && <Reveal key={`reveal-${replay}`} onNext={() => setStage('message')} />}
          {stage === 'message' && <Message key="message" onNext={() => setStage('final')} />}
          {stage === 'final' && <Final key="final" onReplay={celebrate} />}
        </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
