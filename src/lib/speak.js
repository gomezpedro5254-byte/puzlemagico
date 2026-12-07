import { muteStore } from './audio'
import { langStore } from './i18n'
import { createStore } from './store'

// Voz para leer letras y palabras. Solo se usan voces que están en el dispositivo
// (localService): nada se manda a internet. Si no hay ninguna en el idioma elegido, queda en silencio.

const LOCALE = { es: 'es', it: 'it', en: 'en' }
// voces que suelen sonar más amigables (si están instaladas)
const NICE = {
  es: /Paulina|Sabina|Helena|Laura|Elvira|Dalia|M[oó]nica|Marisol|Google|female/i,
  it: /Alice|Elsa|Federica|Paola|Isabella|Google|female/i,
  en: /Samantha|Zira|Aria|Jenny|Karen|Moira|Tessa|Google|female/i,
}

export const voicesStore = createStore(0) // cambia cuando el sistema carga las voces
const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
if (supported) speechSynthesis.addEventListener?.('voiceschanged', () => voicesStore.set((n) => n + 1))

export function voicesFor(lang) {
  if (!supported) return []
  return speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith(LOCALE[lang]))
}
const key = (lang) => 'pm.voice.' + lang
export const getVoiceName = (lang) => localStorage.getItem(key(lang)) || ''
export function setVoiceName(lang, name) {
  try { name ? localStorage.setItem(key(lang), name) : localStorage.removeItem(key(lang)) } catch { /* */ }
  voicesStore.set((n) => n + 1)
}

function pickVoice(lang) {
  const vs = voicesFor(lang)
  const chosen = getVoiceName(lang)
  return vs.find((v) => v.name === chosen) || vs.find((v) => NICE[lang].test(v.name)) || vs[0] || null
}

// Tono: subir el pitch y apurar un poquito hace que cualquier voz suene más a nene/nena.
export const TONES = { normal: { pitch: 1.05, rate: 0.95 }, happy: { pitch: 1.35, rate: 1 }, kid: { pitch: 1.8, rate: 1.08 } }
const loadTone = () => { try { const v = localStorage.getItem('pm.tone'); return TONES[v] ? v : 'happy' } catch { return 'happy' } }
export const toneStore = createStore(loadTone())
export function setTone(v) { try { localStorage.setItem('pm.tone', v) } catch { /* */ } toneStore.set(v) }

export const canSpeak = () => !!pickVoice(langStore.get())

/** Habla con tono alegre. "force" ignora el silencio (para el botón "Probar" de los adultos). */
export function say(text, { rate, pitch, force = false } = {}) {
  const tone = TONES[toneStore.get()] || TONES.happy
  rate ??= tone.rate
  pitch ??= tone.pitch
  if (!supported || (muteStore.get() && !force)) return
  const voice = pickVoice(langStore.get())
  if (!voice) return
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.pitch = pitch
    u.volume = 1
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel()
      // algunos Chrome pierden la frase si se habla justo después de cancelar
      setTimeout(() => speechSynthesis.speak(u), 80)
    } else {
      speechSynthesis.resume()
      speechSynthesis.speak(u)
    }
  } catch { /* sin voz */ }
}
