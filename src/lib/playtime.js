import { createStore } from './store'

// Tiempo de juego por día (solo en este dispositivo).
const today = () => new Date().toLocaleDateString('en-CA')
const read = (k, d) => {
  try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch { return d }
}
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* nada */ } }

function loadUsage() {
  const u = read('pm.usage', null)
  return u && u.date === today() ? u : { date: today(), used: 0, bonus: 0 }
}

export const usageStore = createStore(loadUsage())
export const limitStore = createStore(read('pm.limit', 40)) // minutos; 0 = sin límite
export const pinStore = createStore(read('pm.pin', ''))

const saveUsage = (u) => { write('pm.usage', u); usageStore.set(u) }

export function addPlay(sec) {
  let u = usageStore.get()
  if (u.date !== today()) u = { date: today(), used: 0, bonus: 0 }
  saveUsage({ ...u, used: u.used + sec })
}
export function addBonus(min) {
  const u = usageStore.get()
  saveUsage({ ...u, bonus: u.bonus + min })
}
export function resetToday() { saveUsage({ date: today(), used: 0, bonus: 0 }) }
export function setLimit(min) { write('pm.limit', min); limitStore.set(min) }
export function setPin(pin) { write('pm.pin', pin); pinStore.set(pin) }

/** Segundos que quedan hoy (Infinity si no hay límite). */
export function remaining(u = usageStore.get(), limit = limitStore.get()) {
  if (!limit) return Infinity
  return limit * 60 + u.bonus * 60 - u.used
}
