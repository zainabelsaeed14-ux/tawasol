// Procedural calm ambiences so the kid calm screen works without audio files.

function noiseBuffer(ctx, seconds = 2) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  return buffer
}

function makeNoiseSource(ctx) {
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx)
  source.loop = true
  return source
}

function startWaves(ctx) {
  const source = makeNoiseSource(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 520
  filter.Q.value = 0.7

  const gain = ctx.createGain()
  gain.gain.value = 0.0001

  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.value = 0.12
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.08
  lfo.connect(lfoGain)
  lfoGain.connect(gain.gain)

  const swell = ctx.createOscillator()
  swell.type = 'sine'
  swell.frequency.value = 0.04
  const swellGain = ctx.createGain()
  swellGain.gain.value = 180
  swell.connect(swellGain)
  swellGain.connect(filter.frequency)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  const now = ctx.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.8)
  source.start()
  lfo.start()
  swell.start()

  return () => {
    const t = ctx.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    setTimeout(() => {
      try { source.stop(); lfo.stop(); swell.stop() } catch { /* already stopped */ }
    }, 400)
  }
}

function startRain(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0.0001
  master.connect(ctx.destination)

  // Soft rain bed: pink-ish noise (gentler than white hiss).
  const bed = makeNoiseSource(ctx)
  const bedLow = ctx.createBiquadFilter()
  bedLow.type = 'lowpass'
  bedLow.frequency.value = 2400
  bedLow.Q.value = 0.4
  const bedHigh = ctx.createBiquadFilter()
  bedHigh.type = 'highpass'
  bedHigh.frequency.value = 280
  const bedPeak = ctx.createBiquadFilter()
  bedPeak.type = 'peaking'
  bedPeak.frequency.value = 1100
  bedPeak.Q.value = 0.7
  bedPeak.gain.value = 3
  const bedGain = ctx.createGain()
  bedGain.gain.value = 0.38
  bed.connect(bedHigh)
  bedHigh.connect(bedLow)
  bedLow.connect(bedPeak)
  bedPeak.connect(bedGain)
  bedGain.connect(master)

  // Light mist layer on top for airy rain texture.
  const mist = makeNoiseSource(ctx)
  const mistFilter = ctx.createBiquadFilter()
  mistFilter.type = 'bandpass'
  mistFilter.frequency.value = 3200
  mistFilter.Q.value = 0.6
  const mistGain = ctx.createGain()
  mistGain.gain.value = 0.08
  mist.connect(mistFilter)
  mistFilter.connect(mistGain)
  mistGain.connect(master)

  // Natural volume sway so it doesn't sound flat.
  const sway = ctx.createOscillator()
  sway.type = 'sine'
  sway.frequency.value = 0.07
  const swayGain = ctx.createGain()
  swayGain.gain.value = 0.08
  sway.connect(swayGain)
  swayGain.connect(bedGain.gain)

  // Soft water drops: tiny filtered noise taps (not electronic beeps).
  const timers = []
  const drip = (loudness = 0.08) => {
    const t = ctx.currentTime
    const length = Math.floor(ctx.sampleRate * 0.05)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.2)
    }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1400 + Math.random() * 2200
    filter.Q.value = 1.4
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(loudness * (0.5 + Math.random() * 0.5), t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + Math.random() * 0.04)
    src.connect(filter)
    filter.connect(g)
    g.connect(master)
    src.start(t)
  }

  // Steady soft patter + occasional slightly louder drops.
  timers.push(setInterval(() => drip(0.06 + Math.random() * 0.04), 90 + Math.random() * 40))
  timers.push(setInterval(() => drip(0.05), 140))
  timers.push(setInterval(() => {
    if (Math.random() > 0.45) drip(0.1 + Math.random() * 0.05)
  }, 380))

  const now = ctx.currentTime
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(0.075, now + 1.1)
  bed.start()
  mist.start()
  sway.start()

  return () => {
    timers.forEach(clearInterval)
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t)
    master.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
    setTimeout(() => {
      try { bed.stop(); mist.stop(); sway.stop() } catch { /* already stopped */ }
    }, 500)
  }
}

const starters = { waves: startWaves, rain: startRain }

export function playCalmSound(id) {
  if (!id || !starters[id]) return () => {}
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  const stopSound = starters[id](ctx)
  return () => {
    stopSound()
    setTimeout(() => ctx.close().catch(() => {}), 450)
  }
}
