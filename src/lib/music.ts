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
  playing = false

  private ensureCtx() {
    if (this.ctx) return this.ctx
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    this.ctx = new Ctx()
    return this.ctx
  }

  /**
   * Try to start immediately on page load. Browsers only allow this if the site
   * already has autoplay permission; otherwise resolves false and the caller
   * should start on the first tap/click instead.
   */
  async autoplay(): Promise<boolean> {
    const ctx = this.ensureCtx()
    if (!ctx) return false
    // resume() stays pending (never rejects) when autoplay is blocked, so cap the wait
    await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))])
    if (ctx.state !== 'running') return false
    this.start()
    return true
  }

  start() {
    if (this.playing) return
    const ctx = this.ensureCtx()
    if (!ctx) return
    void ctx.resume()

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
    this.playing = true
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
    if (!this.playing || !this.ctx || !this.master) return
    this.playing = false
    clearTimeout(this.timer)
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
