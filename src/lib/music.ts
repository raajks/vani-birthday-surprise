/**
 * A soft music-box rendition of "Happy Birthday to You" (public-domain melody),
 * synthesised with the Web Audio API — no audio file needed.
 * Only ever starts from a user gesture (the music toggle).
 */

// [midi note, beats]
const MELODY: [number, number][] = [
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2.5],
  [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3],
]
const BEAT = 0.42 // seconds
const REST_AFTER = 2 // beats of silence before looping

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

class MusicBox {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer = 0
  private wanted = false
  /** true only while sound is actually running */
  playing = false

  private ensureCtx() {
    if (this.ctx) return this.ctx
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    this.ctx = new Ctx()
    return this.ctx
  }

  /**
   * Start the music. Must be called synchronously inside a click / touchend /
   * keydown handler to be allowed on phones; on page load it only succeeds if
   * the browser already grants autoplay. Resolves true once sound is really
   * running, false if the browser blocked it (nothing is left half-started).
   */
  start(): Promise<boolean> {
    if (this.playing) return Promise.resolve(true)
    const ctx = this.ensureCtx()
    if (!ctx) return Promise.resolve(false)

    // iPhone: let Web Audio play even when the ring/silent switch is on (iOS 17+)
    try {
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
      if (session) session.type = 'playback'
    } catch {
      /* not supported */
    }

    // iOS unlock: play a one-sample silent buffer inside the gesture
    try {
      const silent = ctx.createBufferSource()
      silent.buffer = ctx.createBuffer(1, 1, 22050)
      silent.connect(ctx.destination)
      silent.start(0)
    } catch {
      /* ignore */
    }

    this.wanted = true
    // resume() is called on every attempt (each gesture may be the one that unlocks audio);
    // it stays pending (never rejects) when blocked, so cap the wait
    const resumed = ctx.state === 'running' ? Promise.resolve(true) : ctx.resume().then(() => true, () => false)
    const timeout = new Promise<boolean>((r) => setTimeout(() => r(false), 800))
    return Promise.race([resumed, timeout]).then((ok) => {
      if (this.playing) return true // another attempt already started it
      if (!this.wanted || !ok || ctx.state !== 'running') return false
      this.begin(ctx)
      return true
    })
  }

  private begin(ctx: AudioContext) {
    this.playing = true
    // fresh master chain each time so a stop() silences any already-scheduled notes
    const master = ctx.createGain()
    master.gain.setValueAtTime(0, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.4)

    const delay = ctx.createDelay()
    delay.delayTime.value = 0.28
    const feedback = ctx.createGain()
    feedback.gain.value = 0.28
    const wet = ctx.createGain()
    wet.gain.value = 0.22
    delay.connect(feedback).connect(delay)
    delay.connect(wet).connect(master)
    master.connect(ctx.destination)

    this.master = master
    this.loop(master, delay)
  }

  private loop(master: GainNode, delay: DelayNode) {
    const ctx = this.ctx!
    let t = ctx.currentTime + 0.1
    for (const [note, beats] of MELODY) {
      this.note(midiToHz(note), t, beats * BEAT, master, delay)
      t += beats * BEAT
    }
    const total = (t - ctx.currentTime) + REST_AFTER * BEAT
    this.timer = window.setTimeout(() => {
      if (this.playing && this.master === master) this.loop(master, delay)
    }, total * 1000)
  }

  private note(freq: number, t: number, dur: number, master: GainNode, delay: DelayNode) {
    const ctx = this.ctx!
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(0.16, t + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.6, dur * 1.6))

    const fundamental = ctx.createOscillator()
    fundamental.type = 'sine'
    fundamental.frequency.value = freq

    const bell = ctx.createOscillator()
    bell.type = 'triangle'
    bell.frequency.value = freq * 2
    const bellGain = ctx.createGain()
    bellGain.gain.value = 0.18

    fundamental.connect(env)
    bell.connect(bellGain).connect(env)
    env.connect(master)
    env.connect(delay)

    const stopAt = t + Math.max(0.7, dur * 1.7)
    fundamental.start(t)
    bell.start(t)
    fundamental.stop(stopAt)
    bell.stop(stopAt)
  }

  stop() {
    this.wanted = false
    this.playing = false
    clearTimeout(this.timer)
    if (!this.ctx || !this.master) return
    const master = this.master
    const now = this.ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(0, now + 0.35)
    window.setTimeout(() => master.disconnect(), 500)
    this.master = null
  }
}

export const musicBox = new MusicBox()
