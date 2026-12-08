// Read Arabic (Egyptian colloquial) aloud for kids.
// Prefers a system Arabic voice; otherwise uses online Egyptian Arabic TTS.

let currentAudio = null
let currentUtterance = null
let speaking = false
let stopRequested = false
let queueId = 0

const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
const PART_GAP_MS = 280

function ensureVoices() {
  if (!window.speechSynthesis) return
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices()
  }
}

if (typeof window !== 'undefined') ensureVoices()

function pickArabicVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || []
  return (
    voices.find((v) => v.lang === 'ar-EG') ||
    voices.find((v) => v.lang === 'ar-SA') ||
    voices.find((v) => v.lang?.startsWith('ar')) ||
    null
  )
}

async function unlockAudio() {
  try {
    const a = new Audio(SILENT_WAV)
    a.volume = 0.01
    await a.play()
    a.pause()
  } catch {
    // ignore
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function stopSpeaking() {
  stopRequested = true
  speaking = false
  queueId += 1
  if (window.speechSynthesis) window.speechSynthesis.cancel()
  currentUtterance = null
  if (currentAudio) {
    try {
      currentAudio.pause()
      currentAudio.removeAttribute('src')
      currentAudio.load()
    } catch {
      // ignore
    }
    currentAudio = null
  }
}

export function isSpeaking() {
  return speaking || !!window.speechSynthesis?.speaking || (!!currentAudio && !currentAudio.paused)
}

function speakChunkSystem(text) {
  const voice = pickArabicVoice()
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || !voice) {
    return Promise.resolve(false)
  }
  return new Promise((resolve) => {
    if (stopRequested) {
      resolve(false)
      return
    }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = voice.lang || 'ar-EG'
    u.voice = voice
    u.rate = 0.95
    u.pitch = 1
    u.volume = 0.55
    u.onend = () => {
      if (currentUtterance === u) currentUtterance = null
      resolve(!stopRequested)
    }
    u.onerror = () => {
      if (currentUtterance === u) currentUtterance = null
      resolve(false)
    }
    currentUtterance = u
    setTimeout(() => {
      if (stopRequested) {
        resolve(false)
        return
      }
      window.speechSynthesis.speak(u)
    }, 60)
  })
}

async function speakChunkOnline(text) {
  if (stopRequested) return false
  const res = await fetch('https://freeapi.pro/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voiceIndex: 139, // Egyptian Arabic — Salma
      rate: -8,
      pitch: -2,
    }),
  })
  if (!res.ok) throw new Error(`tts ${res.status}`)
  if (stopRequested) return false

  const buf = await res.arrayBuffer()
  if (!buf.byteLength) throw new Error('empty audio')
  if (stopRequested) return false

  const blob = new Blob([buf], { type: res.headers.get('content-type') || 'audio/mpeg' })
  const url = URL.createObjectURL(blob)
  const audio = new Audio(url)
  audio.volume = 0.55
  currentAudio = audio

  return new Promise((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(url)
      if (currentAudio === audio) currentAudio = null
      resolve(!stopRequested)
    }
    audio.onerror = () => {
      URL.revokeObjectURL(url)
      if (currentAudio === audio) currentAudio = null
      reject(new Error('audio play failed'))
    }
    if (stopRequested) {
      URL.revokeObjectURL(url)
      resolve(false)
      return
    }
    audio.play().catch(reject)
  })
}

async function speakChunk(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (!clean || stopRequested) return false
  const usedSystem = await speakChunkSystem(clean)
  if (usedSystem || stopRequested) return usedSystem
  return speakChunkOnline(clean)
}

/**
 * Speak one or more Arabic phrases, one by one, with a short pause.
 * `parts` can be a string or string[].
 */
export async function speakArabic(parts, { onEnd, onStart } = {}) {
  const list = (Array.isArray(parts) ? parts : [parts])
    .map((p) => String(p || '').replace(/⭐/g, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  if (!list.length) {
    onEnd?.()
    return false
  }

  stopSpeaking()
  stopRequested = false
  const myQueue = queueId
  ensureVoices()
  await unlockAudio()
  if (stopRequested || myQueue !== queueId) {
    onEnd?.()
    return false
  }

  speaking = true
  onStart?.()

  try {
    for (let i = 0; i < list.length; i += 1) {
      if (stopRequested || myQueue !== queueId) break
      const ok = await speakChunk(list[i])
      if (!ok || stopRequested || myQueue !== queueId) break
      if (i < list.length - 1) await sleep(PART_GAP_MS)
    }
    speaking = false
    onEnd?.()
    return !stopRequested
  } catch {
    speaking = false
    onEnd?.()
    return false
  }
}
