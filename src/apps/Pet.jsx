import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Apple, Bath, Hand, House, Moon, Repeat2, Shirt, ShowerHead, Sun } from 'lucide-react'
import { RoundBtn } from '../components/ui'
import { PetArt } from '../components/Mascot'
import { FOODS, WEAR, WEAR_BOX } from './petItems'
import { sfx } from '../lib/audio'
import { burst } from '../lib/fx'
import { rand } from '../lib/store'
import { useT } from '../lib/i18n'

// Mascota virtual SANA: las ganas bajan despacito, pero nunca se enferma, no se pone triste ni se va.
// Solo "pide" con una nubecita. No hay castigos ni avisos para volver.

const KEY = 'pm.pet'
const RATE = { food: 0.15, clean: 0.1, fun: 0.2, sleep: 0.1 } // por hora
const NEEDS = ['food', 'clean', 'fun', 'sleep']
const clamp01 = (v) => Math.max(0, Math.min(1, v))

function decay(p) {
  const h = (Date.now() - (p.t || Date.now())) / 3600000
  const needs = { ...p.needs }
  for (const k of NEEDS) needs[k] = clamp01((needs[k] ?? 1) - RATE[k] * h)
  return { ...p, needs, t: Date.now() }
}
function load() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY))
    if (p?.kind) return decay(p)
  } catch { /* nada guardado */ }
  return { kind: null, needs: { food: 0.6, clean: 0.6, fun: 0.5, sleep: 0.8 }, wear: {}, t: Date.now() }
}

const MUD = [[38, 88], [80, 100], [92, 60], [30, 40], [70, 30]]

function BallArt() {
  return (
    <svg viewBox="0 0 40 40" className="w-full h-full">
      <circle cx="20" cy="20" r="18" fill="#f43f5e" stroke="#3d2466" strokeWidth="2.5" />
      <path d="M2 20 Q20 10 38 20" stroke="#fde047" strokeWidth="5" fill="none" />
      <path d="M6 30 Q20 22 34 30" stroke="#fff" strokeWidth="4" fill="none" />
      <circle cx="13" cy="11" r="3.5" fill="#fff" opacity=".7" />
    </svg>
  )
}

const NEED_ICON = {
  food: <Apple size={30} strokeWidth={2.6} />,
  clean: <Bath size={30} strokeWidth={2.6} />,
  fun: <div className="w-8 h-8"><BallArt /></div>,
  sleep: <Moon size={30} strokeWidth={2.6} />,
}

function NeedBtn({ label, value, color, active, onClick, children }) {
  const r = 34, C = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: 'clamp(60px,11vmin,84px)', height: 'clamp(60px,11vmin,84px)' }}>
      {value != null && (
        <svg viewBox="0 0 76 76" className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <circle cx="38" cy="38" r={r} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="6" />
          <motion.circle cx="38" cy="38" r={r} fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - value) }} transition={{ duration: 0.6 }} />
        </svg>
      )}
      <motion.button
        aria-label={label}
        whileTap={{ scale: 0.85 }}
        onClick={onClick}
        className={`absolute inset-[9%] rounded-full flex items-center justify-center text-white border-4 toy-shadow-sm ${active ? 'border-yellow-300' : 'border-white'}`}
        style={{ background: color }}
      >
        {children}
      </motion.button>
    </div>
  )
}

function Choose({ onPick }) {
  const t = useT()
  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-6 p-4">
      <h2 className="font-bold text-violet-700 text-center" style={{ fontSize: 'clamp(24px,5vmin,44px)' }}>{t('whoCare')}</h2>
      <div className="flex gap-[6vmin]">
        {['cat', 'dog'].map((k, i) => (
          <motion.button
            key={k}
            aria-label={t(k)}
            initial={{ scale: 0 }}
            animate={{ scale: 1, y: [0, -10, 0] }}
            transition={{ scale: { type: 'spring', delay: i * 0.15 }, y: { duration: 1.4 + i * 0.3, repeat: Infinity } }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { k === 'cat' ? sfx.meow() : sfx.woof(); burst(e.clientX, e.clientY, { kind: 'heart', count: 10 }); onPick(k) }}
            className="rounded-[40px] bg-white/70 border-[6px] border-white toy-shadow p-4"
            style={{ width: 'clamp(140px,32vmin,260px)' }}
          >
            <PetArt kind={k} mood="happy" wag />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export default function Pet({ onBack }) {
  const [pet, setPet] = useState(load)
  const [mode, setMode] = useState(null) // food | bath | play | wear
  const [mood, setMoodState] = useState('happy')
  const [sleeping, setSleeping] = useState(false)
  const [foam, setFoam] = useState([])
  const [showering, setShowering] = useState(false)
  const [drag, setDrag] = useState(null)
  const [eating, setEating] = useState(null)
  const petRef = useRef(null)
  const ballRef = useRef(null)
  const ctrl = useAnimationControls()
  const ballCtrl = useAnimationControls()
  const moodTimer = useRef(null)
  const rub = useRef(null)
  const busy = useRef(false)

  const setMood = useCallback((m, ms = 1500) => {
    clearTimeout(moodTimer.current)
    setMoodState(m)
    if (ms) moodTimer.current = setTimeout(() => setMoodState('idle'), ms)
  }, [])

  // guardar
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...pet, t: Date.now() })) } catch { /* lleno */ } }, [pet])
  // las ganas bajan despacito mientras está abierta
  useEffect(() => {
    const iv = setInterval(() => setPet((p) => (p.kind ? decay(p) : p)), 30000)
    return () => clearInterval(iv)
  }, [])
  // durmiendo: se recupera rápido y se despierta sola
  useEffect(() => {
    if (!sleeping) return
    const iv = setInterval(() => {
      setPet((p) => {
        const s = clamp01(p.needs.sleep + 0.05)
        if (s >= 1) setTimeout(() => wake(), 50)
        return { ...p, needs: { ...p.needs, sleep: s } }
      })
    }, 1000)
    return () => clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleeping])

  const add = (k, v) => setPet((p) => ({ ...p, needs: { ...p.needs, [k]: clamp01(p.needs[k] + v) } }))
  const voice = (p = 1) => (pet.kind === 'dog' ? sfx.woof(p) : sfx.meow(p))
  const petBox = () => petRef.current?.getBoundingClientRect()
  const mouthPos = () => { const r = petBox(); return r ? { x: r.left + r.width * 0.5, y: r.top + r.height * 0.62, r: r.width * 0.3 } : null }

  const trick = async () => {
    if (busy.current) return
    busy.current = true
    const t = Math.floor(rand(0, 3))
    if (t === 0) await ctrl.start({ y: [0, -60, 0], scaleY: [1, 1.1, 0.9, 1], transition: { duration: 0.6 } })
    else if (t === 1) await ctrl.start({ rotate: [0, -12, 12, -8, 0], transition: { duration: 0.6 } })
    else await ctrl.start({ y: [0, -50, 0], rotate: [0, 360], transition: { duration: 0.8 } })
    ctrl.set({ rotate: 0 })
    busy.current = false
  }

  // ---------- caricias / jabón ----------
  const onPetDown = (e) => {
    if (sleeping) { sfx.yawn(); burst(e.clientX, e.clientY - 30, { kind: 'heart', count: 3, size: 16 }); return }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* puntero sintético */ }
    rub.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dist: 0, last: 0, moved: false }
  }
  const onPetMove = (e) => {
    const r = rub.current
    if (!r || r.id !== e.pointerId) return
    const d = Math.hypot(e.clientX - r.x, e.clientY - r.y)
    const px = r.x, py = r.y
    r.x = e.clientX; r.y = e.clientY
    r.dist += d
    if (r.dist > 15) r.moved = true
    if (mode === 'bath' && !showering) {
      const b = petBox()
      const steps = Math.min(8, Math.max(1, Math.round(d / (b.width / 14))))
      const add = []
      for (let i = 1; i <= steps; i++) {
        const cx = px + ((e.clientX - px) * i) / steps, cy = py + ((e.clientY - py) * i) / steps
        const fx = ((cx - b.left) / b.width) * 120, fy = ((cy - b.top) / b.height) * 120
        if (fx > 5 && fx < 115 && fy > 5 && fy < 118) add.push({ x: fx + rand(-4, 4), y: fy + rand(-4, 4), r: rand(5, 11), id: Math.random() })
      }
      if (add.length) setFoam((f) => (f.length > 80 ? f : [...f, ...add]))
      sfx.squish(3)
      return
    }
    if (r.dist > 160) {
      r.dist = 0
      setMood('love', 1600)
      burst(e.clientX, e.clientY - 20, { kind: 'heart', count: 4, size: 18, spread: 50 })
      pet.kind === 'dog' ? sfx.giggle() : sfx.meow(1.4)
      add('fun', 0.04)
    }
  }
  const onPetUp = (e) => {
    const r = rub.current
    if (!r || r.id !== e.pointerId) return
    rub.current = null
    if (!r.moved && mode !== 'bath') { voice(rand(0.9, 1.2)); setMood('happy', 1200); trick() }
  }

  // ---------- comida ----------
  const startDrag = (food, e) => {
    if (sleeping || eating) return
    sfx.pick()
    setDrag({ food, x: e.clientX, y: e.clientY, near: false })
  }
  useEffect(() => {
    if (!drag) return
    const move = (e) => {
      const m = mouthPos()
      const near = m && Math.hypot(e.clientX - m.x, e.clientY - m.y) < m.r * 1.6
      setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY, near })
      setMoodState(near ? 'wow' : 'idle')
    }
    const up = (e) => {
      const m = mouthPos()
      const near = m && Math.hypot(e.clientX - m.x, e.clientY - m.y) < m.r * 1.6
      const food = drag.food
      setDrag(null)
      if (near) eat(food)
      else { sfx.drop(); setMoodState('idle') }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!drag])

  const eat = (food) => {
    if (pet.needs.food > 0.95) {
      setMood('think', 1400)
      ctrl.start({ rotate: [0, -8, 8, -8, 8, 0], transition: { duration: 0.6 } })
      sfx.boop()
      return
    }
    setEating({ food, bites: 0 })
    let b = 0
    const bite = () => {
      b++
      const m = mouthPos()
      sfx.pop()
      setMoodState(b % 2 ? 'wow' : 'happy')
      ctrl.start({ scaleY: [1, 0.94, 1], transition: { duration: 0.25 } })
      if (m) burst(m.x, m.y + 10, { kind: 'dot', count: 5, size: 10, spread: 40 })
      setEating((s) => s && { ...s, bites: b })
      if (b < 3) setTimeout(bite, 380)
      else setTimeout(() => {
        setEating(null)
        const fav = food.fav === pet.kind
        add('food', fav ? 0.4 : 0.28)
        setMood('love', 1800)
        sfx.good()
        voice(1.15)
        const mm = mouthPos()
        if (mm) burst(mm.x, mm.y - 40, { kind: 'heart', count: fav ? 10 : 5 })
      }, 350)
    }
    setTimeout(bite, 200)
  }

  // ---------- baño ----------
  const shower = () => {
    setShowering(true)
    sfx.blow()
    setTimeout(() => sfx.blow(), 700)
    setTimeout(() => {
      setFoam([])
      setShowering(false)
      add('clean', 1)
      setMood('happy', 2000)
      sfx.magic()
      const b = petBox()
      if (b) burst(b.left + b.width / 2, b.top + b.height / 2, { count: 16, spread: 140 })
      voice(1.2)
    }, 1600)
  }

  // ---------- pelota ----------
  const throwBall = async () => {
    if (busy.current || sleeping) return
    const b = ballRef.current?.getBoundingClientRect(), p = petBox()
    if (!b || !p) return
    busy.current = true
    sfx.boing()
    const dx = p.left + p.width / 2 - (b.left + b.width / 2)
    const dy = p.top + p.height * 0.1 - (b.top + b.height / 2)
    ballCtrl.start({ x: [0, dx / 2, dx], y: [0, dy - 120, dy], rotate: [0, 360], transition: { duration: 0.8, ease: 'easeOut' } })
    setMood('wow', 900)
    await new Promise((r) => setTimeout(r, 350))
    await ctrl.start({ y: [0, -70, 0], transition: { duration: 0.7 } })
    sfx.giggle()
    voice(1.25)
    setMood('happy', 1500)
    burst(p.left + p.width / 2, p.top + p.height * 0.1, { count: 10 })
    add('fun', 0.2)
    await ballCtrl.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 120, damping: 14 } })
    busy.current = false
  }

  // ---------- dormir ----------
  const sleep = () => {
    setMode(null)
    setSleeping(true)
    setMoodState('sleep')
    sfx.yawn()
    setTimeout(() => sfx.lullaby(), 800)
  }
  function wake() {
    setSleeping(false)
    setMood('happy', 1500)
    sfx.yawn()
    ctrl.start({ scaleY: [1, 1.12, 1], scaleX: [1, 0.94, 1], transition: { duration: 0.8 } })
  }

  const toggleWear = (slot, id) => {
    setPet((p) => ({ ...p, wear: { ...p.wear, [slot]: p.wear?.[slot] === id ? null : id } }))
    sfx.stamp()
    setMood('love', 1200)
  }

  if (!pet.kind) {
    return (
      <div className="h-full w-full relative">
        <div className="absolute top-2 left-2 z-10" style={{ marginTop: 'env(safe-area-inset-top)' }}>
          <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={56}><House size={28} strokeWidth={2.6} /></RoundBtn>
        </div>
        <Choose onPick={(k) => setPet((p) => ({ ...p, kind: k }))} />
      </div>
    )
  }

  const want = !sleeping && !mode && !eating ? NEEDS.filter((k) => pet.needs[k] < 0.35).sort((a, b) => pet.needs[a] - pet.needs[b])[0] : null
  const shownMood = sleeping ? 'sleep' : mood
  const wearOf = (slot) => WEAR[slot].find((w) => w.id === pet.wear?.[slot])
  const openFor = { food: 'food', clean: 'bath', fun: 'play', sleep: null }

  return (
    <div className="h-full w-full flex flex-col">
      {/* barra superior */}
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px] relative z-10" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={56}><House size={28} strokeWidth={2.6} /></RoundBtn>
        <div className="flex-1" />
        <RoundBtn label="Cambiar de mascota" onClick={() => { setPet((p) => ({ ...p, kind: p.kind === 'cat' ? 'dog' : 'cat' })); setSleeping(false); setMood('happy') }} color="linear-gradient(145deg,#e9d5ff,#a78bfa)" size={52}>
          <div className="w-9 -mb-1"><PetArt kind={pet.kind === 'cat' ? 'dog' : 'cat'} mood="idle" /></div>
          <Repeat2 size={16} className="absolute -bottom-1 -right-1 bg-violet-500 rounded-full p-0.5" />
        </RoundBtn>
      </div>

      {/* cuarto */}
      <div className="relative flex-1 min-h-0 mx-2 rounded-[28px] overflow-hidden border-[6px] border-white toy-shadow game-area" style={{ background: 'linear-gradient(180deg,#fde7f3 0%,#fbcfe8 64%,#e7b98a 64%,#d9a06b 100%)' }}>
        {/* ventana */}
        <div className="absolute rounded-2xl border-[6px] border-white overflow-hidden" style={{ left: '6%', top: '8%', width: '22%', height: '32%', background: sleeping ? 'linear-gradient(#1e1b4b,#4338ca)' : 'linear-gradient(#7dd3fc,#e0f2fe)' }}>
          {sleeping ? <div className="absolute right-[18%] top-[18%] w-[30%] aspect-square rounded-full" style={{ boxShadow: '8px -4px 0 0 #fef3c7' }} /> : <motion.div className="absolute top-[28%] w-[45%] h-[22%] rounded-full bg-white" animate={{ x: ['-60%', '220%'] }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }} />}
          <div className="absolute inset-x-0 top-1/2 h-[6px] -mt-[3px] bg-white" /><div className="absolute inset-y-0 left-1/2 w-[6px] -ml-[3px] bg-white" />
        </div>
        {/* cuadrito y planta */}
        <div className="absolute rounded-xl border-4 border-amber-700 bg-amber-100 flex items-center justify-center" style={{ right: '8%', top: '10%', width: '13%', height: '20%' }}>
          <svg viewBox="0 0 40 40" className="w-3/4 h-3/4"><path d="M20 34 C6 24 6 12 14 10 C18 9 20 12 20 15 C20 12 22 9 26 10 C34 12 34 24 20 34Z" fill="#f472b6" /></svg>
        </div>
        <svg viewBox="0 0 60 90" className="absolute" style={{ right: '4%', bottom: '30%', width: '9%' }}>
          <path d="M30 60 Q10 40 14 20 M30 60 Q30 30 32 8 M30 60 Q50 40 48 22" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="14" cy="20" rx="8" ry="12" fill="#22c55e" /><ellipse cx="32" cy="8" rx="8" ry="10" fill="#4ade80" /><ellipse cx="48" cy="22" rx="8" ry="12" fill="#22c55e" />
          <path d="M16 58 h28 l-4 30 h-20z" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
        </svg>
        {/* alfombra */}
        <div className="absolute left-1/2 -translate-x-1/2 rounded-[50%]" style={{ bottom: '8%', width: 'min(70%, 64vmin)', height: '16%', background: 'radial-gradient(#c4b5fd 0 40%,#a78bfa 41% 60%,#c4b5fd 61%)' }} />

        {/* mascota */}
        <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: '10%', width: 'clamp(170px,44vmin,400px)' }}>
          <motion.div
            ref={petRef}
            animate={ctrl}
            className="relative"
            style={{ originY: 1, touchAction: 'none' }}
            onPointerDown={onPetDown}
            onPointerMove={onPetMove}
            onPointerUp={onPetUp}
            onPointerCancel={onPetUp}
          >
            <motion.div animate={{ scaleY: [1, 1.03, 1] }} transition={{ duration: sleeping ? 3 : 2, repeat: Infinity }} style={{ originY: 1 }}>
              <PetArt kind={pet.kind} mood={shownMood} wag={mood === 'happy' || mood === 'love'} />
              <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
                {pet.needs.clean < 0.45 && MUD.slice(0, Math.ceil((0.45 - pet.needs.clean) * 12)).map(([x, y], i) => (
                  <g key={i} fill="#92400e" opacity=".55"><ellipse cx={x} cy={y} rx="7" ry="5" /><circle cx={x + 7} cy={y + 4} r="2.5" /><circle cx={x - 6} cy={y - 4} r="2" /></g>
                ))}
                {wearOf('neck')?.art}
                {wearOf('eyes')?.art}
                {wearOf('head')?.art}
                {foam.map((f) => (
                  <motion.g key={f.id} initial={{ scale: 0 }} animate={{ scale: showering ? 0 : 1 }} transition={{ duration: showering ? 1.2 : 0.2 }} style={{ originX: `${f.x}px`, originY: `${f.y}px` }}>
                    <circle cx={f.x} cy={f.y} r={f.r} fill="#fff" stroke="#bae6fd" strokeWidth="1.5" />
                    <circle cx={f.x - f.r * 0.3} cy={f.y - f.r * 0.3} r={f.r * 0.25} fill="#e0f2fe" />
                  </motion.g>
                ))}
              </svg>
            </motion.div>
            {/* comida en la boca */}
            <AnimatePresence>
              {eating && (
                <motion.div key="eat" className="absolute pointer-events-none" style={{ left: '50%', top: '64%', width: '26%', x: '-50%', y: '-50%' }} initial={{ scale: 1 }} animate={{ scale: 1 - eating.bites * 0.28 }} exit={{ scale: 0 }}>
                  <svg viewBox="0 0 60 60" className="w-full">{eating.food.art}</svg>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          {/* nubecita: lo que quiere */}
          <AnimatePresence>
            {want && (
              <motion.button
                key={want}
                aria-label="Lo que quiere"
                className="absolute -top-[8%] -right-[18%] w-[34%] aspect-square rounded-full bg-white border-4 border-violet-200 toy-shadow-sm flex items-center justify-center text-violet-500"
                initial={{ scale: 0 }}
                animate={{ scale: 1, y: [0, -6, 0] }}
                exit={{ scale: 0 }}
                transition={{ y: { duration: 1.6, repeat: Infinity } }}
                onClick={() => { sfx.tap(); if (want === 'sleep') sleep(); else setMode(openFor[want]) }}
              >
                {NEED_ICON[want]}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* pelota */}
        {mode === 'play' && (
          <motion.button ref={ballRef} aria-label="Pelota" className="absolute" style={{ right: '12%', bottom: '12%', width: 'clamp(50px,9vmin,80px)', height: 'clamp(50px,9vmin,80px)' }} animate={ballCtrl} onClick={throwBall}>
            <BallArt />
          </motion.button>
        )}

        {/* ducha */}
        <AnimatePresence>
          {showering && (
            <motion.div key="rain" className="absolute inset-0 pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {Array.from({ length: 40 }, (_, i) => (
                <motion.div key={i} className="absolute w-1.5 h-6 rounded-full bg-sky-400/80" style={{ left: `${25 + Math.random() * 50}%` }} initial={{ top: '-10%' }} animate={{ top: '100%' }} transition={{ duration: 0.7, delay: Math.random() * 0.8, repeat: 1, ease: 'linear' }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* noche */}
        <AnimatePresence>
          {sleeping && (
            <motion.div key="night" className="absolute inset-0 bg-indigo-950/55 pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {['z', 'z', 'Z'].map((z, i) => (
                <motion.span key={i} className="absolute font-bold text-yellow-100" style={{ left: '56%', top: '38%', fontSize: 24 + i * 10 }} animate={{ y: [0, -80], x: [0, 30 + i * 12], opacity: [0, 1, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i }}>{z}</motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* botón de ducha */}
        <AnimatePresence>
          {mode === 'bath' && foam.length >= 10 && !showering && (
            <motion.div key="sh" className="absolute top-3 right-3" initial={{ scale: 0 }} animate={{ scale: [1, 1.12, 1] }} exit={{ scale: 0 }} transition={{ scale: { duration: 1, repeat: Infinity } }}>
              <RoundBtn label="Ducha" onClick={shower} color="linear-gradient(145deg,#7dd3fc,#0284c7)" size={72}><ShowerHead size={38} strokeWidth={2.6} /></RoundBtn>
            </motion.div>
          )}
        </AnimatePresence>
        {mode === 'bath' && foam.length < 10 && (
          <motion.div className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-3 py-2 flex items-center gap-2 text-sky-600 pointer-events-none" animate={{ y: [0, -4, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
            <svg viewBox="0 0 60 40" width="46" height="30"><rect x="6" y="8" width="48" height="26" rx="12" fill="#f9a8d4" stroke="#9d174d" strokeWidth="3" /><circle cx="14" cy="8" r="6" fill="#fff" stroke="#bae6fd" strokeWidth="2" /><circle cx="26" cy="4" r="4" fill="#fff" stroke="#bae6fd" strokeWidth="2" /></svg>
            <motion.span animate={{ x: [-8, 8, -8] }} transition={{ duration: 0.8, repeat: Infinity }} ><Hand size={28} strokeWidth={2.6} /></motion.span>
          </motion.div>
        )}
      </div>

      {/* bandejas */}
      <AnimatePresence mode="wait">
        {mode === 'food' && (
          <motion.div key="food" className="shrink-0 flex justify-center gap-2 mt-2 mx-auto bg-white/60 rounded-full p-2 max-w-full overflow-x-auto no-scrollbar" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>
            {FOODS.map((f) => (
              <button key={f.id} aria-label="Comida" onPointerDown={(e) => startDrag(f, e)} className="shrink-0 rounded-2xl bg-white p-1 border-[3px] border-white toy-shadow-sm" style={{ width: 'clamp(52px,9vmin,72px)', height: 'clamp(52px,9vmin,72px)', touchAction: 'none', opacity: drag?.food === f ? 0.3 : 1 }}>
                <svg viewBox="0 0 60 60" className="w-full h-full">{f.art}</svg>
              </button>
            ))}
          </motion.div>
        )}
        {mode === 'wear' && (
          <motion.div key="wear" className="shrink-0 flex items-center gap-2 mt-2 mx-auto bg-white/60 rounded-full p-2 overflow-x-auto no-scrollbar" style={{ maxWidth: 'calc(100% - 2 * clamp(70px,12vmin,100px))' }} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>
            {Object.entries(WEAR).map(([slot, items], si) => (
              <div key={slot} className={`flex gap-2 shrink-0 ${si ? 'pl-2 border-l-4 border-white' : ''}`}>
                {items.map((w) => (
                  <motion.button key={w.id} aria-label="Ropa" whileTap={{ scale: 0.85 }} onClick={() => toggleWear(slot, w.id)} className="shrink-0 rounded-2xl bg-white p-1 border-[3px]" style={{ width: 'clamp(52px,9vmin,68px)', height: 'clamp(52px,9vmin,68px)', borderColor: pet.wear?.[slot] === w.id ? '#facc15' : '#fff' }}>
                    <svg viewBox={WEAR_BOX[slot]} className="w-full h-full">{w.art}</svg>
                  </motion.button>
                ))}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* acciones */}
      <div className="shrink-0 flex items-center justify-center gap-[2vmin] p-2" style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))', paddingLeft: 'clamp(70px,12vmin,100px)', paddingRight: 'clamp(70px,12vmin,100px)' }}>
        {sleeping ? (
          <NeedBtn label="Despertar" color="linear-gradient(145deg,#fde047,#f59e0b)" onClick={wake}><Sun size={34} strokeWidth={2.6} /></NeedBtn>
        ) : (
          <>
            <NeedBtn label="Comer" value={pet.needs.food} active={mode === 'food'} color="linear-gradient(145deg,#fca5a5,#ef4444)" onClick={() => { sfx.tap(); setMode(mode === 'food' ? null : 'food') }}><Apple size={30} strokeWidth={2.6} /></NeedBtn>
            <NeedBtn label="Bañar" value={pet.needs.clean} active={mode === 'bath'} color="linear-gradient(145deg,#7dd3fc,#0ea5e9)" onClick={() => { sfx.tap(); setMode(mode === 'bath' ? null : 'bath') }}><Bath size={30} strokeWidth={2.6} /></NeedBtn>
            <NeedBtn label="Jugar" value={pet.needs.fun} active={mode === 'play'} color="linear-gradient(145deg,#fde68a,#f59e0b)" onClick={() => { sfx.tap(); setMode(mode === 'play' ? null : 'play') }}><div className="w-[55%] aspect-square"><BallArt /></div></NeedBtn>
            <NeedBtn label="Dormir" value={pet.needs.sleep} color="linear-gradient(145deg,#a5b4fc,#4f46e5)" onClick={sleep}><Moon size={30} strokeWidth={2.6} /></NeedBtn>
            <NeedBtn label="Vestir" active={mode === 'wear'} color="linear-gradient(145deg,#f9a8d4,#db2777)" onClick={() => { sfx.tap(); setMode(mode === 'wear' ? null : 'wear') }}><Shirt size={30} strokeWidth={2.6} /></NeedBtn>
          </>
        )}
      </div>

      {/* comida arrastrada */}
      {drag && (
        <div className="fixed pointer-events-none z-[100]" style={{ left: drag.x, top: drag.y, width: 'clamp(60px,11vmin,90px)', transform: `translate(-50%,-50%) scale(${drag.near ? 1.15 : 1})` }}>
          <svg viewBox="0 0 60 60" className="w-full drop-shadow-lg">{drag.food.art}</svg>
        </div>
      )}
    </div>
  )
}
