import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Hand, HelpCircle, Star, Volume2 } from 'lucide-react'
import AnalogClock, { digital, timePhrase } from './Clock'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useSize } from '../lib/store'

const MODES = [
  { id: 'explore', label: 'c_explore', icon: Hand, color: '#8b5cf6' },
  { id: 'quiz', label: 'c_quiz', icon: HelpCircle, color: '#ec4899' },
  { id: 'set', label: 'c_set', icon: Check, color: '#22c55e' },
]

// Más aciertos = horas un poquito más difíciles: en punto → y media → cuartos.
function pickTime(score, not) {
  const mins = score < 3 ? [0] : score < 7 ? [0, 30] : [0, 30, 15, 45]
  let t
  do t = (Math.floor(Math.random() * 12)) * 60 + mins[Math.floor(Math.random() * mins.length)]
  while (t === not)
  return t
}
const hm = (total) => [Math.floor(total / 60) || 12, total % 60]
const phrase = (total, lang) => { const [h, m] = hm(total); return timePhrase(h, m, lang) }
const dig = (total) => { const [h, m] = hm(total); return digital(h, m) }

function useClockBox() {
  const [ref, box] = useSize()
  const side = Math.max(160, Math.min(box.w * 0.9, box.h - 20, 520))
  return [ref, side]
}

function Stars({ n }) {
  return (
    <div className="absolute top-2 right-3 flex items-center gap-1 bg-white/80 rounded-full px-3 py-1 font-bold text-amber-500 text-xl toy-shadow-sm">
      <Star size={22} fill="#facc15" stroke="#ca8a04" /> {n}
    </div>
  )
}

function Explore() {
  const t = useT()
  const [total, setTotal] = useState(3 * 60)
  const [ref, side] = useClockBox()
  const speak = () => say(phrase(total, t.lang))
  return (
    <div className="h-full flex flex-col items-center gap-3 p-3">
      <div ref={ref} className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div style={{ width: side, height: side }}>
          <AnalogClock total={total} showMinutes onChange={(v) => { sfx.tick(); setTotal(v) }} onRelease={speak} />
        </div>
      </div>
      <button onClick={() => { sfx.pop(); speak() }} className="flex items-center gap-3 bg-white rounded-full px-6 py-2 border-4 border-violet-300 toy-shadow-sm">
        <span className="font-bold text-violet-700 tabular-nums" style={{ fontSize: 'clamp(32px,7vmin,56px)' }}>{dig(total)}</span>
        <Volume2 size={34} className="text-violet-500" />
      </button>
    </div>
  )
}

function Quiz() {
  const t = useT()
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(() => pickTime(0))
  const [wrong, setWrong] = useState([])
  const [won, setWon] = useState(false)
  const [ref, side] = useClockBox()
  const options = useMemo(() => {
    const set = new Set([target])
    while (set.size < 3) set.add(pickTime(score, target))
    return [...set].sort(() => Math.random() - 0.5)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  useEffect(() => { const id = setTimeout(() => say(t('s_whatTime')), 300); return () => clearTimeout(id) }, [target, t])

  const pick = (o, e) => {
    if (won || wrong.includes(o)) return
    if (o === target) {
      setWon(true)
      sfx.good(); mascot('happy')
      burst(e.clientX, e.clientY, { count: 18 })
      say(t('s_yesTime', { time: phrase(target, t.lang) }))
      setTimeout(() => { setScore((s) => s + 1); setWrong([]); setWon(false); setTarget(pickTime(score + 1, target)) }, 2200)
    } else {
      sfx.wrong()
      setWrong((w) => [...w, o])
      say(phrase(o, t.lang) + '... ' + t('s_tryTime'))
    }
  }
  return (
    <div className="h-full flex flex-col items-center gap-3 p-3 relative">
      <Stars n={score} />
      <div ref={ref} className="flex-1 min-h-0 w-full flex items-center justify-center">
        <motion.div key={target} initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} style={{ width: side, height: side }}>
          <AnalogClock total={target} />
        </motion.div>
      </div>
      <div className="flex gap-3 pb-2">
        {options.map((o) => {
          const bad = wrong.includes(o), good = won && o === target
          return (
            <motion.button
              key={o}
              onClick={(e) => pick(o, e)}
              animate={bad ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.35 } : good ? { scale: [1, 1.2, 1.1] } : {}}
              whileTap={{ scale: 0.9 }}
              className={`rounded-3xl px-5 py-2 border-4 toy-shadow-sm font-bold tabular-nums ${good ? 'bg-emerald-400 border-white text-white' : 'bg-white border-pink-300 text-violet-700'}`}
              style={{ fontSize: 'clamp(30px,6.5vmin,54px)', minWidth: 'clamp(110px,20vmin,170px)' }}
            >
              {dig(o)}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

function SetTime() {
  const t = useT()
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(() => pickTime(0, 540))
  const [total, setTotal] = useState(540) // empieza a las 9: las agujas separadas se agarran mejor
  const [state, setState] = useState(null) // 'ok' | 'no'
  const [ref, side] = useClockBox()
  const btn = useRef(null)
  const ask = () => say(t('s_setTime', { time: phrase(target, t.lang) }))
  useEffect(() => { const id = setTimeout(ask, 300); return () => clearTimeout(id) }, [target, t]) // eslint-disable-line react-hooks/exhaustive-deps

  const check = (e) => {
    if (state === 'ok') return
    if (total === target) {
      setState('ok')
      sfx.win(); mascot('happy')
      burst(e.clientX, e.clientY, { count: 24 })
      say(t('s_yesTime', { time: phrase(target, t.lang) }))
      setTimeout(() => { setScore((s) => s + 1); setState(null); setTarget(pickTime(score + 1, target)) }, 2400)
    } else {
      setState('no')
      sfx.wrong()
      say(t('s_tryTime'))
      setTimeout(() => setState(null), 900)
    }
  }
  return (
    <div className="h-full flex flex-col items-center gap-2 p-3 relative">
      <Stars n={score} />
      <button onClick={() => { sfx.pop(); ask() }} className="flex items-center gap-3 bg-white rounded-full px-6 py-1 border-4 border-emerald-300 toy-shadow-sm">
        <span className="font-bold text-emerald-600 tabular-nums" style={{ fontSize: 'clamp(30px,6.5vmin,54px)' }}>{dig(target)}</span>
        <Volume2 size={30} className="text-emerald-500" />
      </button>
      <div ref={ref} className="flex-1 min-h-0 w-full flex items-center justify-center gap-[4vmin]">
        <div style={{ width: side, height: side }}>
          <AnalogClock total={total} face={state === 'ok' ? '#bbf7d0' : '#fff'} onChange={(v) => { sfx.tick(); setTotal(v) }} onRelease={() => say(phrase(total, t.lang))} />
        </div>
        <motion.button
          ref={btn}
          aria-label="OK"
          onClick={check}
          animate={state === 'no' ? { x: [0, -12, 12, -8, 8, 0] } : { scale: [1, 1.06, 1] }}
          transition={state === 'no' ? { duration: 0.4 } : { duration: 1.4, repeat: Infinity }}
          whileTap={{ scale: 0.88 }}
          className="shrink-0 rounded-full bg-emerald-500 border-[5px] border-white text-white flex items-center justify-center toy-shadow"
          style={{ width: 'clamp(76px,14vmin,120px)', height: 'clamp(76px,14vmin,120px)' }}
        >
          <Check size={56} strokeWidth={3.5} />
        </motion.button>
      </div>
    </div>
  )
}

/** Reloj: aprender a leer la hora jugando. */
export default function ClockApp() {
  const t = useT()
  const [mode, setMode] = useState('explore')
  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: 'linear-gradient(#ede9fe,#e0e7ff)' }}>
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
      <div className="flex-1 min-h-0">
        {mode === 'explore' && <Explore />}
        {mode === 'quiz' && <Quiz />}
        {mode === 'set' && <SetTime />}
      </div>
    </div>
  )
}
