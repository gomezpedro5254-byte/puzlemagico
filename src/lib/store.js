import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

export function createStore(initial) {
  let state = initial
  const listeners = new Set()
  return {
    get: () => state,
    set: (v) => {
      state = typeof v === 'function' ? v(state) : v
      listeners.forEach((l) => l())
    },
    sub: (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}

export const useStore = (store) => useSyncExternalStore(store.sub, store.get)

/** Ajuste persistente en localStorage (sobrevive a "jugar otra vez"). */
export function useSetting(key, def) {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem('pm.' + key)
      return raw == null ? def : JSON.parse(raw)
    } catch {
      return def
    }
  })
  useEffect(() => {
    try { localStorage.setItem('pm.' + key, JSON.stringify(v)) } catch { /* ignore */ }
  }, [key, v])
  return [v, setV]
}

/** Mide un elemento con ResizeObserver. */
export function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (Math.round(r.width) === s.w && Math.round(r.height) === s.h ? s : { w: Math.round(r.width), h: Math.round(r.height) }))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

export const rand = (a, b) => a + Math.random() * (b - a)
export const randInt = (a, b) => Math.floor(rand(a, b + 1))
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
