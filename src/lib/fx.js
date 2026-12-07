import { createStore } from './store'

// Capa global de efectos (estrellitas, chispas) y la mascota.
export const fxStore = createStore([])
let fxId = 0
export function burst(x, y, { count = 12, spread = 90, size = 22, kind = 'star' } = {}) {
  const id = ++fxId
  fxStore.set((l) => [...l, { id, x, y, count, spread, size, kind }])
  setTimeout(() => fxStore.set((l) => l.filter((b) => b.id !== id)), 2400)
}

// Toques a las mascotas: el otro animalito puede reaccionar.
export const pokeStore = createStore({ from: null, t: 0, combo: 0 })

export const mascotStore = createStore({ mood: 'idle', t: 0 })
let moodTimer
export function mascot(mood, ms = 1600) {
  mascotStore.set({ mood, t: Date.now() })
  clearTimeout(moodTimer)
  if (mood !== 'idle') moodTimer = setTimeout(() => mascotStore.set({ mood: 'idle', t: Date.now() }), ms)
}
