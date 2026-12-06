import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { mascot, mascotStore, burst } from '../lib/fx'
import { sfx } from '../lib/audio'
import { useStore } from '../lib/store'

const OL = '#3d2466'

function Face({ mood }) {
  const happy = mood === 'happy' || mood === 'love'
  const wow = mood === 'grab' || mood === 'wow'
  const think = mood === 'think'
  return (
    <g>
      {happy ? (
        <>
          <path d="M36 52 Q42 44 48 52" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M72 52 Q78 44 84 52" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <g className="blink">
          <ellipse cx="42" cy="52" rx={wow ? 8 : 7} ry={wow ? 10 : 9} fill={OL} />
          <ellipse cx="78" cy="52" rx={wow ? 8 : 7} ry={wow ? 10 : 9} fill={OL} />
          <circle cx="45" cy="48" r="3" fill="#fff" />
          <circle cx="81" cy="48" r="3" fill="#fff" />
        </g>
      )}
      <ellipse cx="32" cy="66" rx="7" ry="4.5" fill="#ff8fb5" opacity="0.7" />
      <ellipse cx="88" cy="66" rx="7" ry="4.5" fill="#ff8fb5" opacity="0.7" />
      <path d="M56 60 L64 60 L60 65Z" fill="#ff6b9a" />
      {happy ? (
        <path d="M48 68 Q60 84 72 68 Z" fill="#ff5d8a" stroke={OL} strokeWidth="3" strokeLinejoin="round" />
      ) : wow ? (
        <ellipse cx="60" cy="72" rx="6" ry="7" fill="#ff5d8a" stroke={OL} strokeWidth="3" />
      ) : think ? (
        <path d="M52 72 Q60 68 68 72" stroke={OL} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M60 65 Q60 72 53 72 M60 65 Q60 72 67 72" stroke={OL} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
    </g>
  )
}

export default function Mascot() {
  const { mood, t } = useStore(mascotStore)
  const controls = useAnimationControls()
  const [hearts, setHearts] = useState(0)

  useEffect(() => {
    if (mood === 'happy' || mood === 'love') controls.start({ y: [0, -38, 0, -16, 0], rotate: [0, -8, 8, 0], transition: { duration: 0.8 } })
    else if (mood === 'grab' || mood === 'wow') controls.start({ scale: [1, 1.15, 1.05], transition: { duration: 0.3 } })
    else if (mood === 'think') controls.start({ rotate: [0, -12, 10, -6, 0], transition: { duration: 0.7 } })
    else controls.start({ scale: 1, rotate: 0, y: 0 })
  }, [mood, t, controls])

  const poke = (e) => {
    sfx.meow()
    mascot('love', 1400)
    setHearts((h) => h + 1)
    burst(e.clientX, e.clientY, { count: 8, spread: 60, size: 18 })
  }

  return (
    <div className="fixed left-2 bottom-2 z-[90] select-none" style={{ width: 'clamp(64px, 11vmin, 96px)' }}>
      <AnimatePresence>
        {mood === 'love' && (
          <motion.div key={hearts} className="absolute -top-6 left-1/2 text-2xl" initial={{ y: 10, opacity: 0, x: '-50%' }} animate={{ y: -30, opacity: [0, 1, 0] }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
            💖
          </motion.div>
        )}
        {mood === 'happy' && (
          <motion.div key={'s' + t} className="absolute -top-8 left-1/2 text-2xl" initial={{ y: 10, opacity: 0, x: '-50%', scale: 0.5 }} animate={{ y: -24, opacity: [0, 1, 0], scale: 1.2 }} transition={{ duration: 1.3 }}>
            ⭐
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button aria-label="Gatito" animate={controls} onPointerDown={poke} className="block w-full" style={{ touchAction: 'manipulation' }}>
        <motion.svg viewBox="0 0 120 120" className="w-full drop-shadow-lg" animate={{ y: [0, -3, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
          <path d="M92 104 Q116 96 110 74" stroke="#ffad5a" strokeWidth="10" fill="none" strokeLinecap="round" />
          <ellipse cx="60" cy="102" rx="30" ry="16" fill="#ffad5a" stroke={OL} strokeWidth="4" />
          <polygon points="22,36 26,6 50,26" fill="#ffad5a" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
          <polygon points="98,36 94,6 70,26" fill="#ffad5a" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
          <polygon points="28,30 30,16 42,26" fill="#ffb3c8" />
          <polygon points="92,30 90,16 78,26" fill="#ffb3c8" />
          <ellipse cx="60" cy="56" rx="42" ry="36" fill="#ffad5a" stroke={OL} strokeWidth="4" />
          <path d="M60 22 v10 M50 24 l2 8 M70 24 l-2 8" stroke="#e8822c" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="70" rx="20" ry="13" fill="#ffe2bf" />
          <Face mood={mood} />
          <path d="M26 62 L10 58 M26 68 L10 70 M94 62 L110 58 M94 68 L110 70" stroke={OL} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M44 94 q16 8 32 0" stroke="#ff5d8a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="60" cy="99" r="5" fill="#ffd84d" stroke={OL} strokeWidth="2.5" />
        </motion.svg>
      </motion.button>
    </div>
  )
}
