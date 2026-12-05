import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { musicBox } from '../lib/music'

const FIRST_TOUCH_EVENTS = ['pointerdown', 'touchstart', 'keydown'] as const

/**
 * Music starts as soon as the page opens. If the browser blocks autoplay
 * (most do until the visitor interacts), it starts on her very first tap/click
 * anywhere — e.g. "Open Your Surprise". The button lets her turn it off/on.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const touched = useRef(false) // set once she has used the toggle herself

  useEffect(() => {
    let cancelled = false

    const removeListeners = () => FIRST_TOUCH_EVENTS.forEach((e) => window.removeEventListener(e, onFirstTouch, true))
    function onFirstTouch(e: Event) {
      // a tap on the toggle itself is handled by its own click handler
      if (button.current?.contains(e.target as Node)) return
      removeListeners()
      if (touched.current || musicBox.playing) return
      musicBox.start()
      setOn(true)
    }

    FIRST_TOUCH_EVENTS.forEach((e) => window.addEventListener(e, onFirstTouch, true))
    void musicBox.autoplay().then((started) => {
      if (cancelled) return
      if (started) {
        removeListeners()
        setOn(true)
      }
    })

    return () => {
      cancelled = true
      removeListeners()
      musicBox.stop()
    }
  }, [])

  const toggle = () => {
    touched.current = true
    if (musicBox.playing) {
      musicBox.stop()
      setOn(false)
    } else {
      musicBox.start()
      setOn(true)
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
