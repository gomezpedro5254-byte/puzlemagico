import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { burst, mascotStore, pokeStore } from '../lib/fx'
import { sfx } from '../lib/audio'
import { useStore } from '../lib/store'

const OL = '#3d2466'

// ---------- caritas compartidas ----------
function Eyes({ mood, dog }) {
  const happy = mood === 'happy' || mood === 'love'
  const wow = mood === 'grab' || mood === 'wow'
  if (mood === 'sleep')
    return (
      <>
        <path d="M34 54 Q42 59 50 54" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M70 54 Q78 59 86 54" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    )
  if (happy)
    return (
      <>
        <path d="M35 54 Q42 45 49 54" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M71 54 Q78 45 85 54" stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    )
  if (mood === 'dizzy')
    return (
      <g stroke={OL} strokeWidth="3.5" strokeLinecap="round">
        <path d="M36 47l12 12M48 47l-12 12M72 47l12 12M84 47l-12 12" />
      </g>
    )
  return (
    <g className="blink">
      <ellipse cx="42" cy="53" rx={wow ? 8.5 : 7} ry={wow ? 10.5 : 9} fill={OL} />
      <ellipse cx="78" cy="53" rx={wow ? 8.5 : 7} ry={wow ? 10.5 : 9} fill={OL} />
      <circle cx="45" cy="49" r="3" fill="#fff" />
      <circle cx="81" cy="49" r="3" fill="#fff" />
      {dog && <circle cx="40" cy="57" r="1.6" fill="#fff" />}
    </g>
  )
}

function Mouth({ mood, dog }) {
  const happy = mood === 'happy' || mood === 'love'
  if (happy)
    return (
      <g>
        <path d="M48 70 Q60 86 72 70 Z" fill="#ff5d8a" stroke={OL} strokeWidth="3" strokeLinejoin="round" />
        {dog && <path d="M55 76 Q60 90 65 76 Z" fill="#fb7185" stroke={OL} strokeWidth="2.5" />}
      </g>
    )
  if (mood === 'grab' || mood === 'wow') return <ellipse cx="60" cy="74" rx="6" ry="7" fill="#ff5d8a" stroke={OL} strokeWidth="3" />
  if (mood === 'sleep') return <ellipse cx="60" cy="74" rx="4" ry="3" fill={OL} opacity=".7" />
  if (mood === 'think' || mood === 'dizzy') return <path d="M52 74 Q56 70 60 74 T68 74" stroke={OL} strokeWidth="3.5" fill="none" strokeLinecap="round" />
  return <path d="M60 67 Q60 74 53 74 M60 67 Q60 74 67 74" stroke={OL} strokeWidth="3.5" fill="none" strokeLinecap="round" />
}

function CatBody({ mood }) {
  return (
    <>
      <path d="M92 104 Q116 96 110 74" stroke="#ffad5a" strokeWidth="10" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="102" rx="30" ry="16" fill="#ffad5a" stroke={OL} strokeWidth="4" />
      <polygon points="22,36 26,6 50,26" fill="#ffad5a" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
      <polygon points="98,36 94,6 70,26" fill="#ffad5a" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
      <polygon points="28,30 30,16 42,26" fill="#ffb3c8" />
      <polygon points="92,30 90,16 78,26" fill="#ffb3c8" />
      <ellipse cx="60" cy="57" rx="42" ry="36" fill="#ffad5a" stroke={OL} strokeWidth="4" />
      <path d="M60 23 v10 M50 25 l2 8 M70 25 l-2 8" stroke="#e8822c" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="60" cy="71" rx="20" ry="13" fill="#ffe2bf" />
      <Eyes mood={mood} />
      <ellipse cx="32" cy="67" rx="7" ry="4.5" fill="#ff8fb5" opacity="0.7" />
      <ellipse cx="88" cy="67" rx="7" ry="4.5" fill="#ff8fb5" opacity="0.7" />
      <path d="M56 61 L64 61 L60 66Z" fill="#ff6b9a" />
      <Mouth mood={mood} />
      <path d="M26 63 L10 59 M26 69 L10 71 M94 63 L110 59 M94 69 L110 71" stroke={OL} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 95 q16 8 32 0" stroke="#ff5d8a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="100" r="5" fill="#ffd84d" stroke={OL} strokeWidth="2.5" />
    </>
  )
}

function DogBody({ mood, wag }) {
  return (
    <>
      <motion.path
        d="M30 102 Q8 98 10 78"
        stroke="#c8925a"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        style={{ originX: '30px', originY: '102px' }}
        animate={{ rotate: wag ? [0, -25, 15, -25, 0] : [0, -8, 0] }}
        transition={{ duration: wag ? 0.5 : 1.6, repeat: Infinity }}
      />
      <ellipse cx="60" cy="102" rx="30" ry="16" fill="#e8b77d" stroke={OL} strokeWidth="4" />
      <ellipse cx="60" cy="56" rx="40" ry="35" fill="#e8b77d" stroke={OL} strokeWidth="4" />
      <ellipse cx="78" cy="50" rx="15" ry="13" fill="#b87a44" opacity=".85" />
      <motion.path
        d="M26 30 Q6 34 10 66 Q14 78 26 70 Q30 50 32 36Z"
        fill="#9a5f33"
        stroke={OL}
        strokeWidth="4"
        strokeLinejoin="round"
        style={{ originX: '28px', originY: '32px' }}
        animate={{ rotate: mood === 'happy' || mood === 'love' ? [0, -12, 0] : 0 }}
        transition={{ duration: 0.4, repeat: mood === 'happy' || mood === 'love' ? 2 : 0 }}
      />
      <motion.path
        d="M94 30 Q114 34 110 66 Q106 78 94 70 Q90 50 88 36Z"
        fill="#9a5f33"
        stroke={OL}
        strokeWidth="4"
        strokeLinejoin="round"
        style={{ originX: '92px', originY: '32px' }}
        animate={{ rotate: mood === 'happy' || mood === 'love' ? [0, 12, 0] : 0 }}
        transition={{ duration: 0.4, repeat: mood === 'happy' || mood === 'love' ? 2 : 0 }}
      />
      <ellipse cx="60" cy="72" rx="22" ry="15" fill="#fff1dc" />
      <Eyes mood={mood} dog />
      <ellipse cx="60" cy="63" rx="8" ry="5.5" fill={OL} />
      <ellipse cx="58" cy="61.5" rx="2.5" ry="1.5" fill="#fff" opacity=".7" />
      <ellipse cx="32" cy="68" rx="6" ry="4" fill="#ff8fb5" opacity="0.6" />
      <ellipse cx="88" cy="68" rx="6" ry="4" fill="#ff8fb5" opacity="0.6" />
      <Mouth mood={mood} dog />
      <path d="M42 94 q18 8 36 0" stroke="#3b82f6" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M53 99 h14 a3 3 0 1 1 0 5 h-14 a3 3 0 1 1 0 -5z" fill="#fde047" stroke={OL} strokeWidth="2" />
    </>
  )
}

/** Dibujo del animalito (también lo usa la pantalla de "a dormir"). */
export function PetArt({ kind, mood, wag }) {
  return (
    <svg viewBox="0 0 120 120" className="w-full drop-shadow-lg overflow-visible">
      {kind === 'dog' ? <DogBody mood={mood} wag={wag} /> : <CatBody mood={mood} />}
    </svg>
  )
}

// ---------- reacciones al tocar ----------
const TRICKS = [
  { anim: { y: [0, -60, 0, -18, 0], rotate: [0, -10, 10, 0] }, fx: 'star', mood: 'happy' },
  { anim: { y: [0, -70, -70, 0], rotate: [0, 0, 360, 360] }, fx: 'star', mood: 'wow', dur: 0.9 },
  { anim: { scaleX: [1, 1.35, 0.8, 1.12, 1], scaleY: [1, 0.65, 1.25, 0.92, 1] }, fx: 'dot', mood: 'happy' },
  { anim: { rotate: [0, -18, 18, -18, 18, -10, 0], y: [0, -8, 0, -8, 0] }, fx: 'note', mood: 'happy', dur: 1 },
  { anim: { rotateY: [0, 360] }, fx: 'heart', mood: 'love', dur: 0.7 },
  { anim: { x: [0, -10, 10, -8, 8, 0], rotate: [0, 8, -8, 0] }, fx: 'dot', mood: 'dizzy' },
  { anim: { scale: [1, 1.4, 1], rotate: [0, -6, 0] }, fx: 'heart', mood: 'love' },
]

function Pet({ kind, side }) {
  const { mood: globalMood, t } = useStore(mascotStore)
  const poke = useStore(pokeStore)
  const controls = useAnimationControls()
  const [local, setLocal] = useState(null)
  const timer = useRef(null)
  const taps = useRef([])
  const last = useRef(-1)
  const ref = useRef(null)
  const mood = local || globalMood

  const setMood = (m, ms = 1300) => {
    setLocal(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLocal(null), ms)
  }

  // reacciones a lo que pasa en el juego
  useEffect(() => {
    if (globalMood === 'happy' || globalMood === 'love') controls.start({ y: [0, -38, 0, -14, 0], rotate: [0, side === 'left' ? -8 : 8, 0], transition: { duration: 0.8, delay: side === 'right' ? 0.12 : 0 } })
    else if (globalMood === 'grab' || globalMood === 'wow') controls.start({ scale: [1, 1.15, 1.05], transition: { duration: 0.3 } })
    else if (globalMood === 'think') controls.start({ rotate: [0, -12, 10, -6, 0], transition: { duration: 0.7 } })
    else if (globalMood === 'sleep') controls.start({ rotate: side === 'left' ? -10 : 10, y: 6, transition: { duration: 1 } })
    else controls.start({ scale: 1, rotate: 0, y: 0, x: 0, scaleX: 1, scaleY: 1, rotateY: 0 })
  }, [globalMood, t, controls, side])

  // si tocan al otro, este a veces se suma
  useEffect(() => {
    if (!poke.from || poke.from === kind) return
    if (poke.combo >= 3) {
      setMood('happy', 1600)
      controls.start({ rotate: [0, -20, 20, -20, 20, 0], y: [0, -20, 0, -20, 0], transition: { duration: 1 } })
      setTimeout(() => (kind === 'dog' ? sfx.woof(1.1) : sfx.meow(1.1)), 250)
    } else if (Math.random() < 0.45) {
      setTimeout(() => {
        setMood('wow', 900)
        controls.start({ y: [0, -16, 0], transition: { duration: 0.35 } })
        if (Math.random() < 0.5) kind === 'dog' ? sfx.woof(1.25) : sfx.meow(1.3)
      }, 350)
    }
  }, [poke]) // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (e) => {
    const now = Date.now()
    taps.current = [...taps.current.filter((x) => now - x < 1600), now]
    const combo = taps.current.length
    let i
    do i = Math.floor(Math.random() * TRICKS.length)
    while (i === last.current)
    last.current = i
    const tr = TRICKS[i]
    const p = 0.85 + Math.random() * 0.4
    if (kind === 'dog') sfx.woof(p)
    else sfx.meow(p)
    if (combo >= 3 && combo % 3 === 0) {
      // ¡fiesta! los dos bailan con confeti
      sfx.giggle()
      setMood('happy', 1800)
      controls.start({ rotate: [0, 360], y: [0, -80, 0], transition: { duration: 0.9 } })
      burst(e.clientX, e.clientY - 30, { count: 18, spread: 120, size: 22 })
      burst(e.clientX, e.clientY - 30, { count: 6, spread: 90, size: 26, kind: 'heart' })
    } else {
      setMood(tr.mood)
      controls.start({ ...tr.anim, transition: { duration: tr.dur || 0.7 } })
      burst(e.clientX, e.clientY - 20, { count: tr.fx === 'heart' || tr.fx === 'note' ? 5 : 9, spread: 70, size: tr.fx === 'dot' ? 12 : 20, kind: tr.fx })
    }
    pokeStore.set({ from: kind, t: now, combo })
  }

  return (
    <div
      ref={ref}
      className={`fixed bottom-2 z-[90] select-none ${side === 'left' ? 'left-2' : 'right-2'}`}
      style={{ width: 'clamp(60px, 10.5vmin, 92px)', marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <AnimatePresence>
        {mood === 'sleep' && (
          <motion.div key="z" className="absolute -top-6 right-0 font-bold text-violet-500 text-xl" initial={{ opacity: 0, y: 6 }} animate={{ opacity: [0, 1, 0], y: -18, x: 8 }} transition={{ duration: 2, repeat: Infinity }}>
            z
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button aria-label={kind === 'dog' ? 'Perrito' : 'Gatito'} animate={controls} onPointerDown={tap} className="block w-full" style={{ touchAction: 'manipulation', transformPerspective: 400 }}>
        <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: side === 'right' ? 0.7 : 0 }}>
          <PetArt kind={kind} mood={mood} wag={mood === 'happy' || mood === 'love'} />
        </motion.div>
      </motion.button>
    </div>
  )
}

export default function Mascots() {
  return (
    <>
      <Pet kind="cat" side="left" />
      <Pet kind="dog" side="right" />
    </>
  )
}
