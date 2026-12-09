let ctx: AudioContext | null = null

/** Create/resume the audio context. Call from a click so browsers allow sound later. */
export function unlockAudio(): void {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
  } catch {
    // ponytail: no Web Audio → silent timer, the toast still shows
  }
}

/** Three soft, low beeps (sine, 330 Hz). */
export function playChime(times = 3): void {
  unlockAudio()
  if (!ctx) return
  const t0 = ctx.currentTime + 0.05
  for (let i = 0; i < times; i++) {
    const start = t0 + i * 0.9
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 330
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.25, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.65)
  }
}
