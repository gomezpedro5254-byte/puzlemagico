import { createStore } from './store'

// Sintetizador 100% Web Audio: sin archivos externos.
let ctx = null
let master = null
const VOL = 0.28
export const muteStore = createStore(localStorage.getItem('pm.muted') === '1')

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muteStore.get() ? 0 : VOL
    const comp = ctx.createDynamicsCompressor()
    master.connect(comp)
    comp.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMuted(m) {
  muteStore.set(m)
  localStorage.setItem('pm.muted', m ? '1' : '0')
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : VOL, ctx.currentTime, 0.02)
}

function tone(freq, { t = 0, dur = 0.4, type = 'sine', vol = 0.3, attack = 0.005, glide } = {}) {
  if (muteStore.get()) return
  const c = ac()
  if (!c) return
  const now = c.currentTime + t
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, now)
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, now + dur)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(vol, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  o.connect(g)
  g.connect(master)
  o.start(now)
  o.stop(now + dur + 0.05)
}

function marimba(freq, t = 0, vol = 0.32) {
  tone(freq, { t, dur: 0.7, vol })
  tone(freq * 4, { t, dur: 0.14, vol: vol * 0.22 })
  tone(freq * 9.8, { t, dur: 0.04, vol: vol * 0.06 })
}

let noiseBuf = null
function noise(t, dur, vol, freq, type = 'bandpass') {
  if (muteStore.get()) return
  const c = ac()
  if (!c) return
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const now = c.currentTime + t
  const s = c.createBufferSource()
  s.buffer = noiseBuf
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(vol, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  s.connect(f); f.connect(g); g.connect(master)
  s.start(now)
  s.stop(now + dur + 0.02)
}

const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319]
let lastSparkle = 0
let lastSquish = 0

export const sfx = {
  tap() { tone(700, { dur: 0.11, vol: 0.22, glide: 380 }) },
  pick() { marimba(784, 0, 0.25) },
  drop() { marimba(392, 0, 0.2) },
  tick() { tone(1400, { dur: 0.04, vol: 0.06, type: 'triangle' }) },
  snap() { marimba(784); marimba(1175, 0.08); marimba(1568, 0.16, 0.2) },
  good() { marimba(659); marimba(988, 0.09) },
  wrong() {
    tone(320, { dur: 0.16, type: 'triangle', vol: 0.18, glide: 250 })
    tone(260, { t: 0.15, dur: 0.22, type: 'triangle', vol: 0.16, glide: 190 })
  },
  flip() { noise(0, 0.14, 0.18, 1800); tone(500, { dur: 0.1, vol: 0.05, glide: 900 }) },
  slide() { noise(0, 0.12, 0.12, 900); tone(420, { dur: 0.08, vol: 0.06, glide: 560 }) },
  sparkle() {
    const now = performance.now()
    if (now - lastSparkle < 90) return
    lastSparkle = now
    tone(PENTA[Math.floor(Math.random() * PENTA.length)] * 2, { dur: 0.18, vol: 0.05 })
  },
  pop() { noise(0, 0.12, 0.6, 1400, 'lowpass'); tone(950, { dur: 0.08, vol: 0.18, glide: 200 }) },
  magic() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, { t: i * 0.05, dur: 0.3, vol: 0.08 })) },
  meow(p = 1) {
    if (muteStore.get()) return
    const c = ac()
    if (!c) return
    const now = c.currentTime
    const o = c.createOscillator()
    const f = c.createBiquadFilter()
    const g = c.createGain()
    o.type = 'sawtooth'
    f.type = 'lowpass'; f.frequency.value = 1600; f.Q.value = 6
    o.frequency.setValueAtTime(520 * p, now)
    o.frequency.linearRampToValueAtTime(820 * p, now + 0.12)
    o.frequency.exponentialRampToValueAtTime(430 * p, now + 0.42)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
    o.connect(f); f.connect(g); g.connect(master)
    o.start(now); o.stop(now + 0.5)
  },
  bubble(i = 0) {
    const f = 380 * Math.pow(1.06, Math.min(i, 24))
    tone(f, { dur: 0.09, vol: 0.2, glide: f * 2.2 })
    noise(0, 0.05, 0.12, 3000, 'highpass')
  },
  boing() {
    if (muteStore.get()) return
    const c = ac()
    if (!c) return
    const now = c.currentTime
    const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(180, now)
    o.frequency.exponentialRampToValueAtTime(320, now + 0.35)
    lfo.frequency.value = 18; lg.gain.value = 40
    lfo.connect(lg); lg.connect(o.frequency)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)
    o.connect(g); g.connect(master)
    o.start(now); lfo.start(now); o.stop(now + 0.45); lfo.stop(now + 0.45)
  },
  crayon() {
    const now = performance.now()
    if (now - lastSparkle < 70) return
    lastSparkle = now
    noise(0, 0.07, 0.05 + Math.random() * 0.03, 2200 + Math.random() * 1500)
  },
  bloop() { tone(300, { dur: 0.22, vol: 0.2, glide: 700 }); tone(600, { t: 0.08, dur: 0.18, vol: 0.08, glide: 1200 }) },
  stamp() { noise(0, 0.06, 0.25, 600, 'lowpass'); marimba(1047, 0.02, 0.15) },
  mirror() { [1568, 1319, 1047].forEach((f, i) => tone(f, { t: i * 0.04, dur: 0.25, vol: 0.06 })); noise(0, 0.2, 0.08, 4000, 'highpass') },
  shutter() { noise(0, 0.05, 0.3, 2500); noise(0.07, 0.06, 0.25, 1800) },
  squish(kind = 0) {
    const now = performance.now()
    if (now - lastSquish < 110) return
    lastSquish = now
    if (kind === 1) tone(220 + Math.random() * 40, { dur: 0.14, vol: 0.12, glide: 520 })
    else if (kind === 2) tone(520 + Math.random() * 40, { dur: 0.14, vol: 0.12, glide: 200 })
    else if (kind === 3) { tone(300, { dur: 0.16, vol: 0.08, glide: 900, type: 'triangle' }); noise(0, 0.12, 0.05, 1500) }
    else tone(150 + Math.random() * 60, { dur: 0.12, vol: 0.13, glide: 240 })
  },
  puff() { noise(0, 0.25, 0.06, 700, 'lowpass') },
  blow() { noise(0, 0.7, 0.35, 900, 'lowpass'); noise(0.05, 0.6, 0.12, 2500) },
  woof(p = 1) {
    if (muteStore.get()) return
    const c = ac()
    if (!c) return
    ;[0, 0.17].forEach((dt, k) => {
      if (k && Math.random() < 0.4) return
      const now = c.currentTime + dt
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
      o.type = 'sawtooth'
      f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 4
      o.frequency.setValueAtTime(420 * p, now)
      o.frequency.exponentialRampToValueAtTime(210 * p, now + 0.13)
      g.gain.setValueAtTime(0.0001, now)
      g.gain.exponentialRampToValueAtTime(0.16, now + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
      o.connect(f); f.connect(g); g.connect(master)
      o.start(now); o.stop(now + 0.18)
      noise(dt, 0.05, 0.08, 900)
    })
  },
  giggle() { [880, 990, 880, 1046, 932].forEach((f, i) => tone(f, { t: i * 0.07, dur: 0.07, vol: 0.07, type: 'triangle', glide: f * 1.1 })) },
  boop() { tone(600, { dur: 0.08, vol: 0.12, glide: 1200 }) },
  yawn() { tone(420, { dur: 0.9, vol: 0.08, type: 'triangle', glide: 210, attack: 0.15 }) },
  lullaby() {
    const notes = [659, 587, 523, 587, 659, 659, 659, 587, 587, 587, 659, 784, 784]
    notes.forEach((f, i) => tone(f, { t: i * 0.42, dur: 0.8, vol: 0.06, type: 'sine', attack: 0.04 }))
  },
  win() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319]
    notes.forEach((f, i) => marimba(f, i * 0.12, 0.3))
    const end = notes.length * 0.12 + 0.05
    ;[523, 659, 784, 1047].forEach((f) => tone(f, { t: end, dur: 1.4, vol: 0.09, type: 'triangle', attack: 0.02 }))
    ;[2093, 2637, 3136].forEach((f, i) => tone(f, { t: end + 0.1 + i * 0.08, dur: 0.4, vol: 0.04 }))
  },
}

// ---------- Instrumentos para la app de Música ----------
function shaped(freq, { type = 'sawtooth', cutoff = 1800, q = 2, attack = 0.02, dur = 0.5, vol = 0.14, from, to, vibrato = 0 } = {}) {
  if (muteStore.get()) return
  const c = ac()
  if (!c) return
  const now = c.currentTime
  const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
  o.type = type
  f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = q
  o.frequency.setValueAtTime(freq * (from ?? 1), now)
  if (from) o.frequency.linearRampToValueAtTime(freq * 1.08, now + dur * 0.3)
  o.frequency.exponentialRampToValueAtTime(freq * (to ?? 1), now + dur)
  let lfo
  if (vibrato) {
    lfo = c.createOscillator(); const lg = c.createGain()
    lfo.frequency.value = 6; lg.gain.value = freq * vibrato
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(now); lfo.stop(now + dur + 0.05)
  }
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(vol, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  o.connect(f); f.connect(g); g.connect(master)
  o.start(now); o.stop(now + dur + 0.05)
}

/** Una nota con el instrumento elegido. */
export function playNote(inst, freq) {
  switch (inst) {
    case 'bells': marimba(freq * 2, 0, 0.3); break
    case 'trumpet': shaped(freq, { cutoff: freq * 5, attack: 0.05, dur: 0.55, vol: 0.16, vibrato: 0.012 }); break
    case 'cat': shaped(freq * 2, { cutoff: 2400, q: 6, attack: 0.04, dur: 0.45, vol: 0.13, from: 0.8, to: 0.85 }); break
    case 'dog': shaped(freq * 1.2, { cutoff: 1200, q: 4, attack: 0.012, dur: 0.18, vol: 0.2, to: 0.55 }); noise(0, 0.05, 0.08, 900); break
    case 'robot': tone(freq, { dur: 0.25, vol: 0.09, type: 'square' }); tone(freq * 2, { t: 0.03, dur: 0.12, vol: 0.04, type: 'square' }); break
    default: // piano
      tone(freq, { dur: 1.3, vol: 0.28, type: 'triangle' })
      tone(freq * 2, { dur: 0.7, vol: 0.08 })
      tone(freq * 3, { dur: 0.3, vol: 0.03 })
  }
}

/** Golpes de batería sintetizados. */
export function drum(kind) {
  switch (kind) {
    case 'kick': tone(150, { dur: 0.35, vol: 0.6, glide: 42 }); break
    case 'snare': noise(0, 0.18, 0.4, 1800, 'highpass'); tone(190, { dur: 0.1, vol: 0.25, glide: 140 }); break
    case 'hat': noise(0, 0.05, 0.25, 7500, 'highpass'); break
    case 'clap': [0, 0.012, 0.026].forEach((t) => noise(t, 0.09, 0.35, 1400)); break
    case 'tom': tone(210, { dur: 0.35, vol: 0.45, glide: 110 }); break
    case 'cowbell': tone(560, { dur: 0.35, vol: 0.08, type: 'square' }); tone(845, { dur: 0.35, vol: 0.06, type: 'square' }); break
    case 'shaker': noise(0, 0.09, 0.18, 5200); noise(0.1, 0.07, 0.12, 5200); break
    case 'boing': sfx.boing(); break
  }
}
