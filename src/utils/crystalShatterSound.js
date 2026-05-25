let audioCtx = null

export function primeCrystalAudio() {
  if (typeof window === 'undefined') return Promise.resolve()
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return Promise.resolve()
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') return audioCtx.resume()
  return Promise.resolve()
}

function playNoiseCrack(ctx, t, gainValue) {
  const duration = 0.14
  const bufferSize = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i += 1) {
    const env = 1 - i / bufferSize
    data[i] = (Math.random() * 2 - 1) * env * env
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 2200

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(gainValue, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(t)
  source.stop(t + duration)
}

function playCrystalPing(ctx, t, freq, gainValue, duration = 0.35) {
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + duration)

  const overtone = ctx.createOscillator()
  overtone.type = 'triangle'
  overtone.frequency.setValueAtTime(freq * 2.4, t)
  overtone.frequency.exponentialRampToValueAtTime(freq * 1.6, t + duration * 0.8)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)

  const otGain = ctx.createGain()
  otGain.gain.setValueAtTime(gainValue * 0.35, t)
  otGain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 0.7)

  osc.connect(gain)
  overtone.connect(otGain)
  gain.connect(ctx.destination)
  otGain.connect(ctx.destination)

  osc.start(t)
  overtone.start(t)
  osc.stop(t + duration)
  overtone.stop(t + duration)
}

/** Sonido de cristal rompiéndose (Web Audio, sin archivo externo). */
export function playCrystalShatter({ intensity = 1 } = {}) {
  if (typeof window === 'undefined') return
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return

  if (!audioCtx) audioCtx = new Ctx()
  const ctx = audioCtx
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => playCrystalShatter({ intensity }))
    return
  }

  const t = ctx.currentTime
  const vol = 0.22 * Math.min(1.4, intensity)

  playNoiseCrack(ctx, t, vol * 0.9)
  playNoiseCrack(ctx, t + 0.03, vol * 0.55)

  const pings = [4200, 5800, 7200, 9100, 11200, 6800, 8400]
  pings.forEach((freq, i) => {
    playCrystalPing(ctx, t + 0.02 + i * 0.028, freq, vol * (0.45 - i * 0.04), 0.28 + (i % 3) * 0.06)
  })

  playCrystalPing(ctx, t + 0.18, 3200, vol * 0.25, 0.5)
  playCrystalPing(ctx, t + 0.24, 12400, vol * 0.18, 0.22)
}
