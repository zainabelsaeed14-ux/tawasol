// Soft, quiet pop for kids — short and gentle, never harsh.

let sharedCtx = null

function getCtx() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new AC()
  if (sharedCtx.state === 'suspended') sharedCtx.resume()
  return sharedCtx
}

export function playBubblePop() {
  const ctx = getCtx()
  if (!ctx) return

  const now = ctx.currentTime
  const master = ctx.createGain()
  // Keep overall level soft for young kids.
  master.gain.value = 0.045
  master.connect(ctx.destination)

  // Soft sine "plink" that drops quickly.
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.setValueAtTime(520 + Math.random() * 80, now)
  tone.frequency.exponentialRampToValueAtTime(180, now + 0.12)
  const toneGain = ctx.createGain()
  toneGain.gain.setValueAtTime(0.0001, now)
  toneGain.gain.exponentialRampToValueAtTime(0.35, now + 0.012)
  toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
  tone.connect(toneGain)
  toneGain.connect(master)
  tone.start(now)
  tone.stop(now + 0.16)

  // Tiny airy puff (filtered noise), very quiet.
  const length = Math.floor(ctx.sampleRate * 0.08)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 900
  filter.Q.value = 0.8
  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.0001, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.18, now + 0.008)
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)
  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(master)
  noise.start(now)
}
