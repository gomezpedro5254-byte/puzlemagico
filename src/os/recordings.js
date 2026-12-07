import { playNote } from '../lib/audio'
import { createStore } from '../lib/store'

// Grabaciones de la app Música, guardadas en el dispositivo.
export const FREQS = [262, 294, 330, 349, 392, 440, 494, 523]
const KEY = 'pm.songs'
const MAX = 12
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export const tapesStore = createStore(load())
function persist(list) {
  tapesStore.set(list)
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* lleno */ }
}
export function saveTape(notes) {
  if (!notes.length) return
  const t0 = notes[0].at
  const tape = { id: 'r' + Date.now().toString(36), date: Date.now(), notes: notes.map((n) => ({ i: n.i, inst: n.inst, at: Math.round(n.at - t0) })) }
  persist([tape, ...tapesStore.get()].slice(0, MAX))
  return tape
}
export function removeTape(id) { persist(tapesStore.get().filter((t) => t.id !== id)) }

/** Reproduce una grabación. Devuelve una función para pararla. */
export function playTape(notes, { onNote, onEnd } = {}) {
  const timers = []
  const t0 = notes[0]?.at || 0
  notes.forEach((n) => timers.push(setTimeout(() => { playNote(n.inst, FREQS[n.i]); onNote?.(n.i) }, n.at - t0)))
  timers.push(setTimeout(() => onEnd?.(), (notes.at(-1)?.at || 0) - t0 + 600))
  return () => timers.forEach(clearTimeout)
}
