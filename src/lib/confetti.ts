import confetti from 'canvas-confetti'

const COLORS = ['#f5d27a', '#e8b649', '#fff3c4', '#8b5cf6', '#c4a3ff', '#6d28d9']
const GOLDS = ['#f5d27a', '#fff3c4', '#e8b649']

let sideLoop = 0

/** Main birthday burst + short side cannons. Skipped entirely for reduced-motion users. */
export function celebrationBurst() {
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 50 }

  confetti({ ...base, particleCount: 140, spread: 95, startVelocity: 48, origin: { x: 0.5, y: 0.6 }, scalar: 1.05 })
  confetti({ ...base, particleCount: 50, spread: 140, startVelocity: 30, decay: 0.92, origin: { x: 0.5, y: 0.5 }, shapes: ['star'], colors: GOLDS })

  cancelAnimationFrame(sideLoop)
  const end = performance.now() + 1600
  const frame = () => {
    confetti({ ...base, particleCount: 3, angle: 60, spread: 55, startVelocity: 55, origin: { x: 0, y: 0.8 } })
    confetti({ ...base, particleCount: 3, angle: 120, spread: 55, startVelocity: 55, origin: { x: 1, y: 0.8 } })
    if (performance.now() < end) sideLoop = requestAnimationFrame(frame)
  }
  sideLoop = requestAnimationFrame(frame)
}

/** Gentle golden star sparkle for the final scene. */
export function goldenSparkle() {
  confetti({
    particleCount: 45,
    spread: 360,
    startVelocity: 16,
    gravity: 0.35,
    decay: 0.93,
    ticks: 180,
    scalar: 1.1,
    shapes: ['star'],
    colors: GOLDS,
    origin: { x: 0.5, y: 0.3 },
    disableForReducedMotion: true,
    zIndex: 50,
  })
}
