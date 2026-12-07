import { muteStore } from './audio'

// Voz para leer letras y palabras. Solo se usan voces que están en el dispositivo
// (localService): nada se manda a internet. Si no hay ninguna voz en español, queda en silencio.
let voice = null
function pick() {
  if (!('speechSynthesis' in window)) return
  const vs = speechSynthesis.getVoices().filter((v) => v.localService && /^es/i.test(v.lang))
  voice = vs.find((v) => /Sabina|Paulina|Helena|Laura|Elvira|Dalia|M[oó]nica|female/i.test(v.name)) || vs.find((v) => /AR|419|US|MX/i.test(v.lang)) || vs[0] || null
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pick()
  speechSynthesis.addEventListener?.('voiceschanged', pick)
}

export const canSpeak = () => !!voice

export function say(text, { rate = 0.85, pitch = 1.15 } = {}) {
  if (muteStore.get() || !voice) return
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.pitch = pitch
    speechSynthesis.speak(u)
  } catch { /* sin voz */ }
}
