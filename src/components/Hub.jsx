import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Title, ParentLock } from './Home'
import ParentGate from './ParentGate'
import ParentPanel from './ParentPanel'
import { PetArt } from './Mascot'
import { sfx } from '../lib/audio'
import { useT } from '../lib/i18n'
import { burst, mascot } from '../lib/fx'

/** Dibujitos propios para cada app (más lindos que un ícono genérico). */
function PuzzleArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M14 18h26a8 8 0 1 1 14 0h28v26a8 8 0 1 0 0 14v26H54a8 8 0 1 0-14 0H14V58a8 8 0 1 1 0-14z" fill="#fff" opacity=".95" />
      <path d="M20 24h20v20H20z" fill="#f9a8d4" /><path d="M54 24h22v20H54z" fill="#fde68a" />
      <path d="M20 58h20v20H20z" fill="#a5f3fc" /><path d="M54 58h22v20H54z" fill="#c4b5fd" />
      <circle cx="30" cy="34" r="4" fill="#be185d" /><path d="M58 40l7-10 7 10z" fill="#d97706" />
      <path d="M22 72q8-8 16 0" stroke="#0e7490" strokeWidth="3" fill="none" /><circle cx="65" cy="68" r="5" fill="#6d28d9" />
    </svg>
  )
}

function FishArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="78" cy="22" r="6" fill="none" stroke="#fff" strokeWidth="3" opacity=".8" />
      <circle cx="86" cy="38" r="3.5" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />
      <path d="M18 50 L4 36 L6 64 Z" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="44" cy="50" rx="30" ry="21" fill="#fdba74" stroke="#7c2d12" strokeWidth="3" />
      <path d="M36 31 q4 19 0 38 M50 30 q4 20 0 40" stroke="#f97316" strokeWidth="5" fill="none" />
      <path d="M40 30 l10 -12 l8 14" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="60" cy="45" r="7" fill="#fff" stroke="#7c2d12" strokeWidth="2" /><circle cx="62" cy="46" r="3.5" fill="#1e1b4b" />
      <path d="M66 58 q4 3 7 0" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M8 86 q10-8 20 0 t20 0 t20 0 t20 0" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" />
    </svg>
  )
}

function PetTileArt() {
  return (
    <div className="relative w-full h-full">
      <div className="absolute left-0 bottom-0 w-[62%]"><PetArt kind="cat" mood="happy" /></div>
      <div className="absolute right-0 bottom-0 w-[62%]"><PetArt kind="dog" mood="love" /></div>
    </div>
  )
}

function PipesTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#155e75" strokeWidth="24" fill="none" />
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#22d3ee" strokeWidth="16" fill="none" />
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" />
      <circle cx="40" cy="30" r="10" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
      <path d="M74 8 L77 16 L86 16 L79 21 L82 29 L74 24 L66 29 L69 21 L62 16 L71 16Z" fill="#fde047" stroke="#a16207" strokeWidth="2" />
    </svg>
  )
}

function LearnTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <text x="8" y="62" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="54" fill="#fff" stroke="#9d174d" strokeWidth="3">A</text>
      <text x="48" y="54" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="40" fill="#fde047" stroke="#a16207" strokeWidth="3">b</text>
      <text x="56" y="94" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="42" fill="#a5f3fc" stroke="#0e7490" strokeWidth="3">3</text>
      <path d="M14 82 q10 -10 22 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 8" />
    </svg>
  )
}

export const APPS = [
  { id: 'puzzle', label: 'puzzle', art: PuzzleArt, color: 'linear-gradient(145deg,#f472b6,#8b5cf6)' },
  { id: 'pet', label: 'pet', art: PetTileArt, color: 'linear-gradient(160deg,#fde68a,#f472b6)' },
  { id: 'learn', label: 'learn', art: LearnTileArt, color: 'linear-gradient(160deg,#f9a8d4,#a855f7)' },
  { id: 'pipes', label: 'pipes', art: PipesTileArt, color: 'linear-gradient(160deg,#86efac,#0d9488)' },
  { id: 'aquarium', label: 'aquarium', art: FishArt, color: 'linear-gradient(160deg,#38bdf8,#1d4ed8)' },
]

export default function Hub({ gallery, onOpen }) {
  const t = useT()
  const [gate, setGate] = useState(false)
  const [parent, setParent] = useState(false)
  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-[5vmin] p-4" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <Title text={t('world')} />
      <div className="flex flex-wrap items-center justify-center" style={{ gap: 'clamp(16px,4vmin,40px)' }}>
        {APPS.map((a, i) => (
          <motion.button
            key={a.id}
            aria-label={t(a.label)}
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: [-2, 2, -2] }}
            transition={{ scale: { type: 'spring', stiffness: 260, damping: 14, delay: i * 0.1 }, rotate: { duration: 4 + i, repeat: Infinity, ease: 'easeInOut' } }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { sfx.snap(); mascot('happy'); burst(e.clientX, e.clientY, { count: 10 }); setTimeout(() => onOpen(a.id), 180) }}
            className="flex flex-col items-center gap-2"
          >
            <div className="rounded-[40px] border-[6px] border-white toy-shadow p-[8%]" style={{ background: a.color, width: 'clamp(110px,24vmin,220px)', height: 'clamp(110px,24vmin,220px)' }}>
              <a.art />
            </div>
            <span className="font-bold text-violet-700" style={{ fontSize: 'clamp(16px,3vmin,26px)' }}>{t(a.label)}</span>
          </motion.button>
        ))}
      </div>

      <ParentLock onUnlock={() => { sfx.magic(); setGate(true) }} />
      <AnimatePresence>
        {gate && <ParentGate key="gate" onPass={() => { setGate(false); setParent(true) }} onCancel={() => setGate(false)} />}
        {parent && <ParentPanel key="panel" gallery={gallery} onClose={() => setParent(false)} />}
      </AnimatePresence>
    </div>
  )
}
