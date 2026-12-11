// Soft bubble pop — fully offline (Web Audio, no network).

let sharedCtx = null

function getCtx() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new AC()
  return sharedCtx
}

/** Call from a user tap so mobile browsers allow sound. */
export async function unlockBubbleAudio() {
  const ctx = getCtx()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume()
    } catch {
      // ignore
    }
  }
}

export function playBubblePop() {
  const ctx = getCtx()
  if (!ctx) return

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const now = ctx.currentTime
  const master = ctx.createGain()
  // Soft for kids, but audible on phone speakers.
  master.gain.value = 0.1
  master.connect(ctx.destination)

  // Soft sine "plink" that drops quickly.
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.setValueAtTime(560 + Math.random() * 70, now)
  tone.frequency.exponentialRampToValueAtTime(190, now + 0.13)
  const toneGain = ctx.createGain()
  toneGain.gain.setValueAtTime(0.0001, now)
  toneGain.gain.exponentialRampToValueAtTime(0.55, now + 0.01)
  toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
  tone.connect(toneGain)
  toneGain.connect(master)
  tone.start(now)
  tone.stop(now + 0.17)

  // Tiny airy puff (filtered noise), quiet.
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
  noiseGain.gain.exponentialRampToValueAtTime(0.28, now + 0.008)
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)
  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(master)
  noise.start(now)
}
