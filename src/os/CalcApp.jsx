import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sfx } from '../lib/audio'
import { burst } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { numName } from '../apps/learn/glyphs'

const KEY_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e']
const DOTS = ['#f472b6', '#60a5fa', '#facc15', '#4ade80']

/** Bolitas para "ver" el número (de a 5, como en los dedos). */
function Dots({ n, color }) {
  if (n < 0 || n > 20) return null
  const groups = []
  for (let i = 0; i < n; i += 5) groups.push(Math.min(5, n - i))
  return (
    <div className="flex flex-wrap justify-center gap-3 min-h-[34px]">
      {groups.map((g, gi) => (
        <div key={gi} className="flex gap-1">
          {Array.from({ length: g }, (_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: (gi * 5 + i) * 0.04, type: 'spring' }} className="w-6 h-6 rounded-full border-2 border-white block" style={{ background: color }} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Calculadora de juguete: suma y resta con números grandes, bolitas y voz. */
export default function CalcApp() {
  const t = useT()
  const [a, setA] = useState('')
  const [op, setOp] = useState(null)
  const [b, setB] = useState('')
  const [res, setRes] = useState(null)
  const word = (n) => (n < 0 ? t('s_minus') + ' ' : '') + (numName(Math.abs(n), t.lang) || String(Math.abs(n)))

  const digit = (d) => {
    sfx.tick()
    say(word(d))
    if (res !== null) { setA(String(d)); setOp(null); setB(''); setRes(null); return }
    if (op) setB((v) => (v.length < 2 ? (v === '0' ? '' : v) + d : v))
    else setA((v) => (v.length < 2 ? (v === '0' ? '' : v) + d : v))
  }
  const oper = (o) => {
    sfx.pop()
    say(t(o === '+' ? 's_plus' : 's_minus'))
    if (res !== null) { setA(String(res)); setB(''); setRes(null); setOp(o); return }
    if (a === '') setA('0')
    setOp(o)
  }
  const equals = (e) => {
    if (!op || b === '') { sfx.boing(); return }
    const r = op === '+' ? +a + +b : +a - +b
    setRes(r)
    sfx.good()
    burst(e.clientX, e.clientY, { count: 14 })
    say(`${word(+a)} ${t(op === '+' ? 's_plus' : 's_minus')} ${word(+b)} ${t('s_equals')} ${word(r)}`)
  }
  const clear = () => { sfx.puff(); setA(''); setOp(null); setB(''); setRes(null) }

  const shown = res !== null ? res : op ? (b === '' ? null : +b) : a === '' ? null : +a
  const Key = ({ label, color, onClick, wide }) => (
    <motion.button
      whileTap={{ scale: 0.85, y: 4 }}
      onClick={onClick}
      className={`rounded-[22px] border-4 border-white text-white font-bold flex items-center justify-center toy-shadow-sm ${wide ? 'col-span-2' : ''}`}
      style={{ background: color, fontSize: 'clamp(28px,6vmin,52px)', textShadow: '0 2px 0 rgba(0,0,0,.2)' }}
    >
      {label}
    </motion.button>
  )

  return (
    <div className="absolute inset-0 flex items-center justify-center p-3" style={{ background: 'linear-gradient(#dbeafe,#e0e7ff)' }}>
      <div className="h-full w-full flex flex-col gap-3" style={{ maxWidth: 'min(560px, 80vh)' }}>
        {/* pantalla */}
        <div className="shrink-0 rounded-[28px] bg-[#d9f99d] border-[6px] border-slate-700 px-4 py-2 flex flex-col items-end gap-1" style={{ boxShadow: 'inset 0 4px 0 rgba(0,0,0,.12)' }}>
          <div className="font-bold text-slate-800 tabular-nums whitespace-nowrap" style={{ fontSize: 'clamp(34px,8vmin,70px)', lineHeight: 1.1 }}>
            {a || '0'}{op && <span className="text-violet-600"> {op === '+' ? '+' : '−'} </span>}{b}
            <AnimatePresence>{res !== null && <motion.span key="r" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} className="text-rose-600 inline-block"> = {res}</motion.span>}</AnimatePresence>
          </div>
          <div className="w-full">{shown !== null && <Dots key={String(shown) + (res !== null)} n={shown} color={DOTS[Math.abs(shown) % DOTS.length]} />}</div>
        </div>
        {/* teclas */}
        <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-4 gap-2">
          {[7, 8, 9].map((d) => <Key key={d} label={d} color={KEY_COLORS[d]} onClick={() => digit(d)} />)}
          <Key label="C" color="#64748b" onClick={clear} />
          {[4, 5, 6].map((d) => <Key key={d} label={d} color={KEY_COLORS[d]} onClick={() => digit(d)} />)}
          <Key label="+" color="#8b5cf6" onClick={() => oper('+')} />
          {[1, 2, 3].map((d) => <Key key={d} label={d} color={KEY_COLORS[d]} onClick={() => digit(d)} />)}
          <Key label="−" color="#8b5cf6" onClick={() => oper('-')} />
          <Key label="0" color={KEY_COLORS[0]} onClick={() => digit(0)} wide />
          <Key label="=" color="#e11d48" onClick={equals} wide />
        </div>
      </div>
    </div>
  )
}
