// Fully offline Arabic speech for kids (bundled mp3 first, system voice fallback).

let currentAudio = null
let currentUtterance = null
let speaking = false
let stopRequested = false
let queueId = 0

const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
const PART_GAP_MS = 260

function ensureVoices() {
  if (!window.speechSynthesis) return
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices()
  }
}

if (typeof window !== 'undefined') ensureVoices()

function allVoices() {
  return window.speechSynthesis?.getVoices?.() || []
}

function pickArabicVoice() {
  const voices = allVoices()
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

function normalizePart(part) {
  if (part && typeof part === 'object') {
    return {
      text: String(part.text || '').replace(/⭐/g, '').replace(/\s+/g, ' ').trim(),
      audio: part.audio || null,
    }
  }
  return {
    text: String(part || '').replace(/⭐/g, '').replace(/\s+/g, ' ').trim(),
    audio: null,
  }
}

function playUrl(url) {
  const audio = new Audio(url)
  // Soft & calm Egyptian offline clips
  audio.volume = 0.32
  audio.playbackRate = 0.93
  currentAudio = audio
  return new Promise((resolve, reject) => {
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null
      resolve(!stopRequested)
    }
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null
      reject(new Error('audio play failed'))
    }
    if (stopRequested) {
      resolve(false)
      return
    }
    audio.play().catch(reject)
  })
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
    u.lang = voice.lang || 'ar-SA'
    u.voice = voice
    u.rate = 0.88
    u.pitch = 0.92
    u.volume = 0.45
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
    }, 40)
  })
}

async function speakChunk(part) {
  const { text, audio } = normalizePart(part)
  if ((!text && !audio) || stopRequested) return false

  if (audio) {
    try {
      if (await playUrl(audio)) return true
    } catch {
      // fall through to offline system voice
    }
  }
  if (stopRequested || !text) return false
  return speakChunkSystem(text)
}

/** Speak offline. Parts: string or { text, audio }. */
export async function speakArabic(parts, { onEnd, onStart } = {}) {
  const list = (Array.isArray(parts) ? parts : [parts]).map(normalizePart).filter((p) => p.text || p.audio)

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
