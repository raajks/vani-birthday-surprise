import { useEffect } from 'react'
import { motion, type Variants } from 'framer-motion'
import { goldenSparkle } from '../lib/confetti'

const EASE = [0.22, 1, 0.36, 1] as const

const sectionExit = { opacity: 0, y: -16, filter: 'blur(10px)', transition: { duration: 0.6, ease: EASE } }

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(8px)' },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay, duration: 0.9, ease: EASE } }),
}

/* ───────────────────────── 1. Intro ───────────────────────── */

export function Intro({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.section
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)', transition: { duration: 0.7, ease: EASE } }}
    >
      <motion.p variants={fadeUp} custom={0.2} className="mb-5 text-[0.7rem] uppercase tracking-[0.45em] text-gold/80 sm:text-xs">
        A little something, just for you
      </motion.p>
      <motion.h1 variants={fadeUp} custom={0.45} className="font-display text-[clamp(3rem,13vw,6.5rem)] leading-[1.05] font-semibold">
        <span className="text-gold-gradient">Hey Vani!</span> <span aria-hidden>✨</span>
      </motion.h1>
      <motion.p variants={fadeUp} custom={0.9} className="text-soft-glow mt-5 max-w-md font-display text-[clamp(1.1rem,4.6vw,1.6rem)] text-lavender italic">
        Someone has a little surprise for you...
      </motion.p>
      <motion.div variants={fadeUp} custom={1.5} className="pointer-events-auto relative mt-12">
        <span className="pulse-ring" aria-hidden />
        <motion.button type="button" onClick={onOpen} className="glow-button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          Open Your Surprise
        </motion.button>
      </motion.div>
    </motion.section>
  )
}

/* ───────────────────────── 2. Reveal ───────────────────────── */

const HEADLINE = 'HAPPY BIRTHDAY'

export function Reveal({ onNext }: { onNext: () => void }) {
  return (
    <motion.section className="pointer-events-none absolute inset-0 flex flex-col items-center px-4 text-center" exit={sectionExit}>
      <div className="mt-[max(7svh,3.5rem)]">
        <h1 className="sr-only">Happy Birthday, Vani!</h1>
        <div aria-hidden className="font-display text-[clamp(1.45rem,6.4vw,3.6rem)] font-medium tracking-[0.2em] text-lavender text-soft-glow" style={{ perspective: 600 }}>
          {HEADLINE.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, y: 28, rotateX: -90, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.25 + i * 0.05, duration: 0.8, ease: EASE }}
            >
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </div>
        <motion.div
          aria-hidden
          className="mt-1 font-display text-[clamp(3.6rem,17vw,8.5rem)] leading-none font-bold"
          initial={{ opacity: 0, scale: 0.7, filter: 'blur(14px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ delay: 1.05, duration: 1.1, ease: EASE }}
        >
          <span className="text-gold-gradient tracking-[0.06em]">VANI</span> <span className="text-[0.75em]">🎂</span>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={onNext}
        className="ghost-button pointer-events-auto absolute bottom-[max(6svh,1.75rem)]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.6, duration: 0.8, ease: EASE }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        A message for you →
      </motion.button>
    </motion.section>
  )
}

/* ───────────────────────── 3. Personal message ───────────────────────── */

const LETTER = [
  'Wishing you a very Happy Birthday!',
  'May your life always be filled with happiness, success, confidence and beautiful opportunities.',
  'Keep learning, keep growing and keep shining. Your journey ahead is full of possibilities.',
  'Have a wonderful year ahead!',
]

const letterList: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.45, staggerChildren: 0.32 } },
}

export function Message({ onNext }: { onNext: () => void }) {
  return (
    <motion.section className="absolute inset-0 flex items-center justify-center px-4 py-6" exit={sectionExit}>
      <motion.article
        className="glass-card max-h-[86svh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] px-6 py-8 sm:px-10 sm:py-10"
        initial={{ opacity: 0, y: 40, scale: 0.94, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 1, ease: EASE }}
        style={{ transformPerspective: 900 }}
        aria-label="A birthday message from Raj Sir"
      >
        <motion.div variants={letterList} initial="hidden" animate="show" className="space-y-4 text-[0.98rem] leading-relaxed text-white/85 sm:text-[1.05rem]">
          <motion.div variants={fadeUp} className="mb-2 flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
            <span className="text-gold" aria-hidden>✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-display text-[1.9rem] italic text-gold-gradient sm:text-4xl">
            Dear Vani,
          </motion.h2>
          {LETTER.map((line) => (
            <motion.p key={line} variants={fadeUp} className={line === LETTER[0] ? 'font-display text-lg text-white sm:text-xl' : ''}>
              {line}
            </motion.p>
          ))}
          <motion.footer variants={fadeUp} className="pt-3">
            <p className="text-sm tracking-wide text-lavender/80">With Best Wishes,</p>
            <p className="font-display text-2xl italic text-gold">Raj Sir</p>
          </motion.footer>
          <motion.div variants={fadeUp} className="flex justify-center pt-3">
            <motion.button type="button" onClick={onNext} className="ghost-button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              Continue ✨
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.article>
    </motion.section>
  )
}

/* ───────────────────────── 4. Finale ───────────────────────── */

export function Final({ onReplay }: { onReplay: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(goldenSparkle, 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <motion.section className="pointer-events-none absolute inset-0 flex flex-col items-center px-6 text-center" initial="hidden" animate="show" exit={sectionExit}>
      <div className="mt-[max(9svh,3.5rem)] flex flex-col items-center">
        <motion.p variants={fadeUp} custom={0.2} className="mb-4 text-[0.7rem] uppercase tracking-[0.45em] text-gold/80 sm:text-xs">
          Happy Birthday, Vani
        </motion.p>
        <motion.h2 variants={fadeUp} custom={0.5} className="max-w-3xl font-display text-[clamp(2.3rem,9vw,4.8rem)] leading-[1.1] italic">
          <span className="text-gold-gradient">Make Every Moment Count</span> <span aria-hidden>✨</span>
        </motion.h2>
        <motion.div variants={fadeUp} custom={0.9} className="mt-5 h-px w-40 bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
        <motion.button
          type="button"
          variants={fadeUp}
          custom={1.4}
          onClick={onReplay}
          className="ghost-button pointer-events-auto mt-7 inline-flex items-center gap-2"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Celebrate Again
        </motion.button>
      </div>
    </motion.section>
  )
}
