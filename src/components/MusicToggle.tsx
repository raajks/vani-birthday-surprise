import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { musicBox } from '../lib/music'

// Only these count as "user activation" for audio on phones (touchstart/pointerdown do NOT).
const GESTURE_EVENTS = ['click', 'touchend', 'pointerup', 'keydown'] as const

/**
 * Music tries to start as soon as the page opens. Browsers block sound until the
 * visitor interacts, so it then starts on her first tap/click anywhere (e.g.
 * "Open Your Surprise"). It keeps listening until sound is really playing.
 * The button lets her turn it off/on; once she turns it off it stays off.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const userChose = useRef(false)

  useEffect(() => {
    let done = false
    const stopListening = () => {
      done = true
      GESTURE_EVENTS.forEach((e) => window.removeEventListener(e, onGesture, true))
    }
    const tryStart = () =>
      musicBox.start().then((ok) => {
        if (ok && !userChose.current) {
          setOn(true)
          stopListening()
        }
      })
    function onGesture(e: Event) {
      if (done || userChose.current) return stopListening()
      // a tap on the toggle itself is handled by its own click handler
      if (button.current?.contains(e.target as Node)) return
      void tryStart()
    }

    GESTURE_EVENTS.forEach((e) => window.addEventListener(e, onGesture, true))
    void tryStart() // works right away only if the browser allows autoplay

    return () => {
      stopListening()
      musicBox.stop()
    }
  }, [])

  const toggle = () => {
    userChose.current = true
    if (on) {
      musicBox.stop()
      setOn(false)
    } else {
      setOn(true)
      void musicBox.start().then((ok) => {
        if (!ok) setOn(false)
      })
    }
  }

  return (
    <motion.button
      ref={button}
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Turn music off' : 'Play birthday music'}
      title={on ? 'Music off' : 'Play music'}
      className="icon-button fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2, duration: 0.8 }}
      whileTap={{ scale: 0.9 }}
    >
      {on ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18V5l12-2v13" opacity="0.55" />
          <circle cx="6" cy="18" r="3" opacity="0.55" />
          <circle cx="18" cy="16" r="3" opacity="0.55" />
          <path d="M3 3l18 18" />
        </svg>
      )}
    </motion.button>
  )
}
