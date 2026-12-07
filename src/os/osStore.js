import { createStore } from '../lib/store'

const read = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { /* */ } }

export const wallStore = createStore(read('pm.wall', 'sky'))
export function setWall(w) { wallStore.set(w); write('pm.wall', w) }

export const nameStore = createStore(read('pm.name', ''))
export function setName(n) { const v = n.trim().slice(0, 16); nameStore.set(v); write('pm.name', v) }
