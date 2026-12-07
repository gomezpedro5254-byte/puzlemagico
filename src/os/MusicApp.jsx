import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Circle, Drum, Ear, Music, Piano, Play, Square } from 'lucide-react'
import { drum, playNote, sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { saveTape } from './recordings'

const EMO = { fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' }
const FREQS = [262, 294, 330, 349, 392, 440, 494, 523]
const KEYS = [
  { color: '#ef4444', animal: '🐱' },
  { color: '#f97316', animal: '🐶' },
  { color: '#facc15', animal: '🐥' },
  { color: '#22c55e', animal: '🐸' },
  { color: '#06b6d4', animal: '🐳' },
  { color: '#3b82f6', animal: '🐰' },
  { color: '#8b5cf6', animal: '🦄' },
  { color: '#ec4899', animal: '🐷' },
]
const NOTE_NAMES = {
  es: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'],
  it: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'],
  en: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'],
}
const INSTRUMENTS = [
  { id: 'piano', emoji: '🎹' },
  { id: 'bells', emoji: '🔔' },
  { id: 'trumpet', emoji: '🎺' },
  { id: 'cat', emoji: '🐱' },
  { id: 'dog', emoji: '🐶' },
  { id: 'robot', emoji: '🤖' },
]
// Canciones tradicionales (notas 0..7 = do..do agudo; "2" = nota larga)
const SONGS = [
  { id: 'twinkle', emoji: '⭐', color: '#facc15', notes: [0, 0, 4, 4, 5, 5, [4, 2], 3, 3, 2, 2, 1, 1, [0, 2], 4, 4, 3, 3, 2, 2, [1, 2], 4, 4, 3, 3, 2, 2, [1, 2], 0, 0, 4, 4, 5, 5, [4, 2], 3, 3, 2, 2, 1, 1, [0, 2]] },
  { id: 'joy', emoji: '🎉', color: '#ec4899', notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, [2, 1.5], [1, 0.5], [1, 2], 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, [1, 1.5], [0, 0.5], [0, 2]] },
  { id: 'lamb', emoji: '🐑', color: '#a78bfa', notes: [2, 1, 0, 1, 2, 2, [2, 2], 1, 1, [1, 2], 2, 4, [4, 2], 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, [0, 2]] },
  { id: 'john', emoji: '🔔', color: '#22c55e', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, [4, 2], 2, 3, [4, 2], [4, 0.5], [5, 0.5], [4, 0.5], [3, 0.5], 2, 0, [4, 0.5], [5, 0.5], [4, 0.5], [3, 0.5], 2, 0] },
]
const norm = (n) => (Array.isArray(n) ? { k: n[0], len: n[1] } : { k: n, len: 1 })
const BEAT = 420 // ms por tiempo

const MODES = [
  { id: 'piano', label: 'm_piano', icon: Piano, color: '#8b5cf6' },
  { id: 'songs', label: 'm_songs', icon: Music, color: '#ec4899' },
  { id: 'drums', label: 'm_drums', icon: Drum, color: '#f97316' },
]

/** Notitas que salen volando de la tecla. */
function useFloaters() {
  const [items, setItems] = useState([])
  const add = (x, color) => {
    const id = Math.random()
    setItems((a) => [...a.slice(-14), { id, x, color, s: ['♪', '♫', '♩', '♬'][Math.floor(Math.random() * 4)] }])
    setTimeout(() => setItems((a) => a.filter((i) => i.id !== id)), 1100)
  }
  const layer = (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {items.map((i) => (
        <motion.div key={i.id} className="absolute font-bold" style={{ left: `${i.x}%`, bottom: '55%', color: i.color, fontSize: 40, textShadow: '0 2px 0 #fff' }}
          initial={{ y: 0, opacity: 1, scale: 0.6 }} animate={{ y: -160, opacity: 0, scale: 1.3, x: (Math.random() - 0.5) * 60 }} transition={{ duration: 1.1 }}>{i.s}</motion.div>
      ))}
    </div>
  )
  return [add, layer]
}

/** Teclado de 8 teclas con animalitos. Se puede pasar el dedo por encima (glissando). */
function Keyboard({ onKey, lit = new Set(), guide = -1, lang }) {
  const [down, setDown] = useState(-1)
  const [add, layer] = useFloaters()
  const press = (i) => {
    setDown(i)
    setTimeout(() => setDown((d) => (d === i ? -1 : d)), 180)
    add(i * 12.5 + 4, KEYS[i].color)
    onKey(i)
  }
  return (
    <div className="relative flex-1 min-h-0 flex gap-[1.2vmin] px-2 pb-2 pt-10" style={{ touchAction: 'none' }}>
      {layer}
      {KEYS.map((k, i) => {
        const on = down === i || lit.has(i)
        const g = guide === i
        return (
          <motion.button
            key={i}
            onPointerDown={(e) => { try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* */ } press(i) }}
            onPointerEnter={(e) => { if (e.buttons || e.pressure > 0) press(i) }}
            animate={{ y: on ? 8 : 0, scale: g ? [1, 1.04, 1] : 1 }}
            transition={g ? { scale: { repeat: Infinity, duration: 0.8 } } : { type: 'spring', stiffness: 600, damping: 20 }}
            className="relative flex-1 rounded-b-[26px] rounded-t-xl border-4 flex flex-col items-center justify-between py-3 select-none"
            style={{
              background: `linear-gradient(${k.color}, ${k.color}cc)`,
              borderColor: g ? '#fde047' : '#fff',
              boxShadow: on ? `0 0 30px ${k.color}, inset 0 -4px 0 rgba(0,0,0,.15)` : g ? '0 0 0 6px #fde04799, 0 8px 0 rgba(0,0,0,.18)' : '0 8px 0 rgba(0,0,0,.18)',
              filter: on ? 'brightness(1.25)' : 'none',
            }}
          >
            <motion.span style={{ ...EMO, fontSize: 'clamp(26px,6vmin,56px)' }} animate={on ? { y: -18, rotate: [0, -12, 12, 0] } : { y: 0 }}>{k.animal}</motion.span>
            {g && <motion.span className="absolute top-[38%]" style={{ ...EMO, fontSize: 'clamp(34px,7vmin,64px)' }} animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 0.7 }}>👇</motion.span>}
            <span className="font-bold text-white" style={{ fontSize: 'clamp(15px,3.2vmin,28px)', textShadow: '0 2px 0 rgba(0,0,0,.25)' }}>{NOTE_NAMES[lang]?.[i] ?? NOTE_NAMES.es[i]}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

function InstrumentBar({ inst, setInst }) {
  const t = useT()
  return (
    <div className="flex justify-center gap-2 px-2 overflow-x-auto no-scrollbar shrink-0">
      {INSTRUMENTS.map((it) => (
        <motion.button
          key={it.id}
          aria-label={t('i_' + it.id)}
          whileTap={{ scale: 0.85 }}
          onClick={() => { setInst(it.id); playNote(it.id, FREQS[4]) }}
          className={`shrink-0 flex flex-col items-center rounded-2xl px-2 py-1 border-4 ${inst === it.id ? 'bg-yellow-100 border-yellow-300 toy-shadow-sm' : 'bg-white/70 border-transparent'}`}
        >
          <span style={{ ...EMO, fontSize: 'clamp(26px,5vmin,40px)' }}>{it.emoji}</span>
          <span className="text-xs font-bold text-violet-700 hidden sm:block">{t('i_' + it.id)}</span>
        </motion.button>
      ))}
    </div>
  )
}

// ---------- Piano libre + grabadora ----------
function FreePiano() {
  const t = useT()
  const [inst, setInst] = useState('piano')
  const [rec, setRec] = useState(false)
  const [tape, setTape] = useState([])
  const [playing, setPlaying] = useState(false)
  const [lit, setLit] = useState(new Set())
  const start = useRef(0)
  const timers = useRef([])
  const buf = useRef([])
  const recTimer = useRef(null)
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(recTimer.current) }, [])

  const onKey = (i) => {
    playNote(inst, FREQS[i])
    if (rec) {
      buf.current.push({ i, inst, at: performance.now() - start.current })
      if (buf.current.length > 300) stopRec()
    }
  }
  const startRec = () => {
    stopPlay()
    sfx.pop()
    buf.current = []
    start.current = performance.now()
    setRec(true)
    clearTimeout(recTimer.current)
    recTimer.current = setTimeout(stopRec, 40000)
  }
  const stopRec = () => {
    clearTimeout(recTimer.current)
    setRec(false)
    const notes = buf.current.slice()
    setTape(notes)
    if (notes.length >= 2) saveTape(notes) // queda guardada en "Mis cosas"
    sfx.good()
  }
  const stopPlay = () => { timers.current.forEach(clearTimeout); timers.current = []; setPlaying(false); setLit(new Set()) }
  const play = () => {
    if (!tape.length) return
    stopPlay()
    setPlaying(true)
    const t0 = tape[0].at
    tape.forEach((n) => {
      timers.current.push(setTimeout(() => {
        playNote(n.inst, FREQS[n.i])
        setLit(new Set([n.i]))
        timers.current.push(setTimeout(() => setLit(new Set()), 160))
      }, n.at - t0))
    })
    timers.current.push(setTimeout(() => { setPlaying(false); mascot('happy') }, tape[tape.length - 1].at - t0 + 600))
  }

  return (
    <div className="h-full flex flex-col gap-2">
      <InstrumentBar inst={inst} setInst={setInst} />
      <Keyboard onKey={onKey} lit={lit} lang={t.lang} />
      <div className="shrink-0 flex items-center justify-center gap-4 pb-2">
        <motion.button
          aria-label="REC"
          whileTap={{ scale: 0.88 }}
          onClick={rec ? stopRec : startRec}
          animate={rec ? { scale: [1, 1.12, 1] } : { scale: 1 }}
          transition={rec ? { repeat: Infinity, duration: 0.9 } : {}}
          className="w-16 h-16 rounded-full border-4 border-white bg-rose-500 text-white flex items-center justify-center toy-shadow-sm"
        >
          {rec ? <Square size={28} fill="#fff" /> : <Circle size={32} fill="#fff" />}
        </motion.button>
        <motion.button
          aria-label="Play"
          whileTap={{ scale: 0.88 }}
          onClick={playing ? stopPlay : play}
          className={`w-16 h-16 rounded-full border-4 border-white text-white flex items-center justify-center toy-shadow-sm ${tape.length && !rec ? 'bg-emerald-500' : 'bg-slate-300'}`}
        >
          {playing ? <Square size={28} fill="#fff" /> : <Play size={32} fill="#fff" />}
        </motion.button>
        {tape.length > 0 && !rec && <span style={EMO} className="text-3xl">📼</span>}
      </div>
    </div>
  )
}

// ---------- Canciones guiadas ----------
function Songs() {
  const t = useT()
  const [song, setSong] = useState(null)
  const [pos, setPos] = useState(0)
  const [lit, setLit] = useState(new Set())
  const [listening, setListening] = useState(false)
  const [done, setDone] = useState(false)
  const timers = useRef([])
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setListening(false); setLit(new Set()) }
  useEffect(() => stop, [])

  const notes = song ? song.notes.map(norm) : []
  const listen = () => {
    stop()
    setListening(true)
    let at = 0
    notes.forEach((n) => {
      timers.current.push(setTimeout(() => { playNote('bells', FREQS[n.k]); setLit(new Set([n.k])) }, at))
      timers.current.push(setTimeout(() => setLit(new Set()), at + Math.min(300, n.len * BEAT - 60)))
      at += n.len * BEAT
    })
    timers.current.push(setTimeout(() => { setListening(false) }, at))
  }
  const choose = (s) => {
    sfx.snap()
    setSong(s); setPos(0); setDone(false)
    setTimeout(() => say(t('s_yourTurn')), 200)
  }
  const onKey = (i, e) => {
    if (listening) stop()
    playNote('piano', FREQS[i])
    if (done || !song) return
    if (i === notes[pos].k) {
      const next = pos + 1
      if (next >= notes.length) {
        setDone(true)
        setTimeout(() => { sfx.win(); mascot('happy'); burst(window.innerWidth / 2, window.innerHeight / 2, { count: 40, spread: 260 }); say(t('s_songDone', { song: t('song_' + song.id) })) }, 400)
      }
      setPos(next)
    }
    void e
  }

  if (!song) {
    return (
      <div className="h-full overflow-y-auto no-scrollbar p-3" style={{ touchAction: 'pan-y' }}>
        <div className="grid gap-3 mx-auto" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(220px,40vw),1fr))', maxWidth: 900 }}>
          {SONGS.map((s, i) => (
            <motion.button
              key={s.id}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.07, type: 'spring' }}
              whileTap={{ scale: 0.92 }}
              onClick={() => choose(s)}
              className="rounded-[28px] border-[5px] border-white toy-shadow p-4 flex flex-col items-center gap-2 text-white font-bold"
              style={{ background: `linear-gradient(160deg, ${s.color}, ${s.color}aa)`, fontSize: 'clamp(17px,3vmin,24px)', textShadow: '0 2px 0 rgba(0,0,0,.2)' }}
            >
              <span style={{ ...EMO, fontSize: 'clamp(44px,10vmin,80px)' }}>{s.emoji}</span>
              {t('song_' + s.id)}
            </motion.button>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="h-full flex flex-col gap-2">
      <Keyboard onKey={onKey} lit={lit} guide={done || listening ? -1 : notes[pos]?.k ?? -1} lang={t.lang} />
      <div className="shrink-0 flex items-center justify-center gap-3 pb-2" style={{ paddingLeft: 'clamp(76px,13vmin,110px)', paddingRight: 'clamp(76px,13vmin,110px)' }}>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => { stop(); sfx.slide(); setSong(null) }} className="rounded-full bg-white/80 border-4 border-white px-3 py-1 toy-shadow-sm" style={EMO}>
          <span className="text-3xl">{song.emoji}</span>
        </motion.button>
        <div className="flex-1 max-w-[520px] h-5 rounded-full bg-white/70 overflow-hidden border-2 border-white">
          <motion.div className="h-full" style={{ background: song.color }} animate={{ width: `${(pos / notes.length) * 100}%` }} />
        </div>
        <motion.button aria-label="Escuchar" whileTap={{ scale: 0.88 }} onClick={listening ? stop : listen} className="w-14 h-14 rounded-full bg-sky-500 border-4 border-white text-white flex items-center justify-center toy-shadow-sm">
          {listening ? <Square size={24} fill="#fff" /> : <Ear size={28} strokeWidth={2.6} />}
        </motion.button>
      </div>
      <AnimatePresence>
        {done && (
          <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="pointer-events-auto rounded-[32px] bg-white/95 border-[6px] border-yellow-300 toy-shadow px-8 py-5 flex flex-col items-center gap-3" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.4 }}>
              <span style={EMO} className="text-6xl">🏆</span>
              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.88 }} onClick={() => { setPos(0); setDone(false) }} className="w-16 h-16 rounded-full bg-emerald-500 border-4 border-white text-white flex items-center justify-center toy-shadow-sm"><Play size={30} fill="#fff" /></motion.button>
                <motion.button whileTap={{ scale: 0.88 }} onClick={() => { setSong(null); setDone(false) }} className="w-16 h-16 rounded-full bg-violet-500 border-4 border-white text-white flex items-center justify-center toy-shadow-sm"><Music size={30} /></motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------- Batería ----------
const PADS = [
  { id: 'kick', emoji: '🥁', color: '#ef4444' },
  { id: 'snare', emoji: '💥', color: '#f97316' },
  { id: 'hat', emoji: '✨', color: '#eab308' },
  { id: 'clap', emoji: '👏', color: '#22c55e' },
  { id: 'tom', emoji: '🐘', color: '#06b6d4' },
  { id: 'cowbell', emoji: '🐄', color: '#3b82f6' },
  { id: 'shaker', emoji: '🎊', color: '#8b5cf6' },
  { id: 'boing', emoji: '🐸', color: '#ec4899' },
]
const PATTERN = [['kick', 'hat'], ['hat'], ['snare', 'hat'], ['hat'], ['kick', 'hat'], ['kick', 'hat'], ['snare', 'hat'], ['hat']]

function Drums() {
  const t = useT()
  const [hit, setHit] = useState(null)
  const [beat, setBeat] = useState(false)
  const [step, setStep] = useState(-1)
  useEffect(() => {
    if (!beat) { setStep(-1); return }
    let s = 0
    const iv = setInterval(() => { PATTERN[s % 8].forEach(drum); setStep(s % 8); s++ }, 300)
    return () => clearInterval(iv)
  }, [beat])
  const pad = (p, e) => {
    drum(p.id)
    setHit(p.id + Math.random())
    burst(e.clientX, e.clientY, { count: 6, spread: 60 })
  }
  return (
    <div className="h-full flex flex-col gap-2 p-2">
      <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-2 gap-[1.5vmin]" style={{ touchAction: 'none' }}>
        {PADS.map((p) => (
          <motion.button
            key={p.id}
            aria-label={p.id}
            onPointerDown={(e) => pad(p, e)}
            whileTap={{ scale: 0.9 }}
            animate={hit?.startsWith(p.id) ? { scale: [1, 0.9, 1.04, 1] } : {}}
            transition={{ duration: 0.25 }}
            className="rounded-[28px] border-[5px] border-white toy-shadow flex items-center justify-center"
            style={{ background: `radial-gradient(circle at 40% 35%, ${p.color}aa, ${p.color})` }}
          >
            <span style={{ ...EMO, fontSize: 'clamp(36px,9vmin,84px)' }}>{p.emoji}</span>
          </motion.button>
        ))}
      </div>
      <div className="shrink-0 flex items-center justify-center gap-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { sfx.pop(); setBeat(!beat) }}
          className={`flex items-center gap-2 rounded-full px-5 py-2 border-4 border-white font-bold text-white toy-shadow-sm text-xl ${beat ? 'bg-rose-500' : 'bg-emerald-500'}`}
        >
          {beat ? <Square size={22} fill="#fff" /> : <Play size={24} fill="#fff" />} {t('m_beat')}
        </motion.button>
        <div className="flex gap-1.5">
          {PATTERN.map((_, i) => <div key={i} className="w-4 h-4 rounded-full border-2 border-white" style={{ background: step === i ? '#facc15' : 'rgba(255,255,255,.5)' }} />)}
        </div>
      </div>
    </div>
  )
}

/** Música: piano con animalitos, canciones guiadas y batería. */
export default function MusicApp() {
  const t = useT()
  const [mode, setMode] = useState('piano')
  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: 'linear-gradient(#fdf4ff,#e0f2fe)' }}>
      <div className="shrink-0 flex justify-center gap-2 p-2 overflow-x-auto no-scrollbar">
        {MODES.map((m) => (
          <motion.button
            key={m.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => { sfx.pop(); setMode(m.id) }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold border-4 whitespace-nowrap ${mode === m.id ? 'text-white border-white toy-shadow-sm' : 'bg-white/80 border-transparent'}`}
            style={{ background: mode === m.id ? m.color : undefined, color: mode === m.id ? '#fff' : m.color, fontSize: 'clamp(15px,2.6vmin,22px)' }}
          >
            <m.icon size={24} strokeWidth={2.8} /> {t(m.label)}
          </motion.button>
        ))}
      </div>
      <div className="relative flex-1 min-h-0">
        {mode === 'piano' && <FreePiano />}
        {mode === 'songs' && <Songs />}
        {mode === 'drums' && <Drums />}
      </div>
    </div>
  )
}
