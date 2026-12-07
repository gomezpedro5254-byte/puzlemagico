import { useState } from 'react'
import { motion } from 'framer-motion'
import { Delete, X } from 'lucide-react'
import { pinStore } from '../lib/playtime'
import { useStore } from '../lib/store'
import { useT } from '../lib/i18n'

/**
 * Control para adultos: pide el PIN si hay uno; si no, una multiplicación
 * (fácil para un adulto, difícil para una nena de 5).
 */
export default function ParentGate({ onPass, onCancel, title }) {
  const t = useT()
  const pin = useStore(pinStore)
  const [q] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4)
    return { a, b, r: String(a * b) }
  })
  const [val, setVal] = useState('')
  const [bad, setBad] = useState(0)
  const target = pin || q.r
  const len = pin ? pin.length : q.r.length

  const press = (d) => {
    const next = (val + d).slice(0, len)
    setVal(next)
    if (next.length === len) {
      if (next === target) setTimeout(onPass, 120)
      else setTimeout(() => { setBad((b) => b + 1); setVal('') }, 200)
    }
  }

  return (
    <motion.div className="fixed inset-0 z-[140] bg-slate-900/60 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="relative bg-white rounded-3xl p-5 w-full max-w-xs text-slate-700 shadow-2xl" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
        <button onClick={onCancel} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center" aria-label="Cerrar"><X size={18} /></button>
        <h2 className="font-bold text-lg text-slate-800 pr-8">{title || t('adultsOnly')}</h2>
        <p className="text-sm text-slate-500 mb-3">{pin ? t('enterPin') : t('howMuchIs', { a: q.a, b: q.b })}</p>
        <motion.div className="flex justify-center gap-2 mb-4" animate={bad ? { x: [0, -10, 10, -6, 6, 0] } : {}} key={bad}>
          {Array.from({ length: len }, (_, i) => (
            <div key={i} className="w-11 h-12 rounded-xl border-2 border-slate-200 flex items-center justify-center text-2xl font-bold">
              {pin ? (val[i] ? '•' : '') : val[i] || ''}
            </div>
          ))}
        </motion.div>
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} onClick={() => press(d)} className="h-12 rounded-xl bg-slate-100 text-xl font-semibold active:bg-violet-200">{d}</button>
          ))}
          <div />
          <button onClick={() => press('0')} className="h-12 rounded-xl bg-slate-100 text-xl font-semibold active:bg-violet-200">0</button>
          <button onClick={() => setVal((v) => v.slice(0, -1))} className="h-12 rounded-xl bg-slate-100 flex items-center justify-center" aria-label="Borrar"><Delete size={20} /></button>
        </div>
      </motion.div>
    </motion.div>
  )
}
