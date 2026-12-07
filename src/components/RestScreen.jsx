import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { PetArt } from './Mascot'
import ParentGate from './ParentGate'
import { addBonus } from '../lib/playtime'
import { sfx } from '../lib/audio'
import { burst } from '../lib/fx'
import { useT } from '../lib/i18n'

const STARS = Array.from({ length: 40 }, () => ({ x: Math.random() * 100, y: Math.random() * 60, s: 2 + Math.random() * 4, d: 1.5 + Math.random() * 3 }))

function HoldLock({ onUnlock }) {
  const [holding, setHolding] = useState(false)
  const t = useRef(null)
  const stop = () => { clearTimeout(t.current); setHolding(false) }
  return (
    <button
      aria-label="Más tiempo (adultos)"
      className="relative w-12 h-12 rounded-full bg-white/10 text-white/50 flex items-center justify-center"
      style={{ touchAction: 'none' }}
      onPointerDown={() => { setHolding(true); t.current = setTimeout(() => { setHolding(false); onUnlock() }, 2000) }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Lock size={20} />
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
        <motion.circle cx="24" cy="24" r="21" fill="none" stroke="#fde047" strokeWidth="4" strokeLinecap="round" initial={false} animate={{ pathLength: holding ? 1 : 0, opacity: holding ? 1 : 0 }} transition={{ pathLength: { duration: holding ? 2 : 0.2, ease: 'linear' } }} />
      </svg>
    </button>
  )
}

/** Pantalla de "a descansar": el gatito y el perrito se duermen. Solo un adulto puede dar más tiempo. */
export default function RestScreen() {
  const t = useT()
  const [gate, setGate] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    sfx.yawn()
    const t = setTimeout(() => sfx.lullaby(), 900)
    return () => clearTimeout(t)
  }, [])

  const give = (min) => { addBonus(min); sfx.magic() }

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(180deg,#1e1b4b 0%,#3b2f7a 55%,#6d4fb0 100%)', touchAction: 'none' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
    >
      {STARS.map((s, i) => (
        <motion.div key={i} className="absolute rounded-full bg-yellow-100" style={{ left: s.x + '%', top: s.y + '%', width: s.s, height: s.s }} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: s.d, repeat: Infinity }} />
      ))}
      <motion.div className="absolute top-[8%] right-[12%]" animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 6, repeat: Infinity }}>
        <svg viewBox="0 0 100 100" style={{ width: 'clamp(70px,16vmin,140px)' }}>
          <circle cx="50" cy="50" r="40" fill="#fef3c7" />
          <circle cx="68" cy="40" r="36" fill="#2f2770" />
          <circle cx="30" cy="40" r="4" fill="#fde68a" /><circle cx="36" cy="64" r="6" fill="#fde68a" />
          <path d="M22 52 Q27 56 32 52" stroke="#a16207" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </motion.div>

      <div className="relative flex items-end" style={{ gap: 'clamp(4px,2vmin,24px)' }}>
        <motion.button aria-label="Gatito durmiendo" onClick={(e) => { sfx.yawn(); burst(e.clientX, e.clientY - 40, { count: 3, spread: 60, kind: 'heart', size: 18 }) }} animate={{ scaleY: [1, 1.04, 1] }} transition={{ duration: 3, repeat: Infinity }} style={{ width: 'clamp(110px,26vmin,240px)', originY: 1 }}>
          <PetArt kind="cat" mood="sleep" />
        </motion.button>
        <motion.button aria-label="Perrito durmiendo" onClick={(e) => { sfx.yawn(); burst(e.clientX, e.clientY - 40, { count: 3, spread: 60, kind: 'heart', size: 18 }) }} animate={{ scaleY: [1, 1.04, 1] }} transition={{ duration: 3.4, repeat: Infinity, delay: 0.8 }} style={{ width: 'clamp(110px,26vmin,240px)', originY: 1 }}>
          <PetArt kind="dog" mood="sleep" />
        </motion.button>
        {['z', 'z', 'Z'].map((z, i) => (
          <motion.span key={i} className="absolute font-bold text-yellow-100" style={{ left: '50%', top: 0, fontSize: 22 + i * 10 }} animate={{ y: [0, -90], x: [0, 30 + i * 15], opacity: [0, 1, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i }}>
            {z}
          </motion.span>
        ))}
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-[115%] h-10 rounded-[50%] bg-pink-300/70" />
      </div>

      <motion.p className="mt-10 font-bold text-white text-center" style={{ fontSize: 'clamp(26px,6vmin,48px)', textShadow: '0 4px 0 rgba(0,0,0,.25)' }} animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 3, repeat: Infinity }}>
        {t('rest')}
      </motion.p>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
        <HoldLock onUnlock={() => setGate(true)} />
      </div>

      <AnimatePresence>
        {gate && <ParentGate key="g" title={t('moreTime')} onPass={() => { setGate(false); setMenu(true) }} onCancel={() => setGate(false)} />}
        {menu && (
          <motion.div key="m" className="fixed inset-0 z-[140] bg-slate-900/60 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="bg-white rounded-3xl p-5 w-full max-w-xs text-slate-700 shadow-2xl">
              <h2 className="font-bold text-lg text-slate-800">{t('howMuch')}</h2>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {[10, 20, 40].map((m) => (
                  <button key={m} onClick={() => { give(m); setMenu(false) }} className="py-3 rounded-xl bg-emerald-500 text-white font-bold">+{m} min</button>
                ))}
              </div>
              <button onClick={() => setMenu(false)} className="w-full mt-3 py-3 rounded-xl bg-slate-100 font-semibold">{t('keepResting')}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
