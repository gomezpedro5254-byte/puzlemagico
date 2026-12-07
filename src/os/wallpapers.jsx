import { motion } from 'framer-motion'

// Fondos de pantalla de la compu de juguete (todos dibujados acá).
const Cloud = ({ x, y, s = 1, d = 40 }) => (
  <motion.div className="absolute" style={{ left: x, top: y, width: 140 * s, height: 60 * s }} animate={{ x: [0, 40, 0] }} transition={{ duration: d, repeat: Infinity, ease: 'easeInOut' }}>
    <svg viewBox="0 0 140 60" className="w-full h-full"><path d="M20 55 Q0 55 6 38 Q10 22 30 26 Q36 4 62 8 Q84 0 94 20 Q120 14 126 34 Q140 40 132 52 Q128 58 116 56 Z" fill="#fff" opacity=".95" /></svg>
  </motion.div>
)

function Sky() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(#7dd3fc,#e0f2fe 70%,#bbf7d0 70%,#86efac)' }}>
      <motion.div className="absolute rounded-full" style={{ right: '8%', top: '8%', width: '12cqmin', height: '12cqmin', background: '#fde047', boxShadow: '0 0 0 2cqmin #fef08a88' }} animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 4, repeat: Infinity }} />
      <Cloud x="10%" y="10%" /><Cloud x="45%" y="20%" s={0.7} d={50} /><Cloud x="70%" y="34%" s={0.5} d={34} />
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute bottom-0 w-full h-[34%]"><path d="M0 40 Q60 0 130 30 T260 26 T400 20 V100 H0Z" fill="#4ade80" /><path d="M0 70 Q90 40 190 62 T400 56 V100 H0Z" fill="#22c55e" /></svg>
    </div>
  )
}
function Ocean() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(#38bdf8,#1d4ed8)' }}>
      {Array.from({ length: 14 }, (_, i) => (
        <motion.div key={i} className="absolute rounded-full border-2 border-white/70" style={{ left: `${(i * 37) % 100}%`, width: 10 + (i % 4) * 8, height: 10 + (i % 4) * 8 }} initial={{ top: '110%' }} animate={{ top: '-10%' }} transition={{ duration: 9 + (i % 5) * 2, repeat: Infinity, delay: i * 0.8, ease: 'linear' }} />
      ))}
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute bottom-0 w-full h-[22%]"><path d="M0 50 Q50 30 100 50 T200 50 T300 50 T400 50 V100 H0Z" fill="#fde68a" /></svg>
      <motion.div className="absolute text-[9cqmin]" style={{ top: '30%', fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"' }} animate={{ left: ['-15%', '110%'] }} transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}>🐠</motion.div>
    </div>
  )
}
function Space() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'radial-gradient(circle at 30% 30%,#4c1d95,#0f172a)' }}>
      {Array.from({ length: 50 }, (_, i) => (
        <motion.div key={i} className="absolute rounded-full bg-white" style={{ left: `${(i * 53) % 100}%`, top: `${(i * 29) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3) }} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2 + (i % 4), repeat: Infinity }} />
      ))}
      <div className="absolute rounded-full" style={{ right: '10%', top: '14%', width: '18cqmin', height: '18cqmin', background: 'radial-gradient(circle at 35% 35%,#fdba74,#ea580c)' }}>
        <div className="absolute left-[-30%] top-[42%] w-[160%] h-[16%] rounded-[50%] border-[0.8cqmin] border-amber-200/80 -rotate-12" />
      </div>
      <motion.div className="absolute rounded-full" style={{ left: '12%', bottom: '22%', width: '9cqmin', height: '9cqmin', background: 'radial-gradient(circle at 35% 35%,#a5f3fc,#0891b2)' }} animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity }} />
    </div>
  )
}
function Candy() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(135deg,#fbcfe8,#e9d5ff,#bfdbfe)' }}>
      {Array.from({ length: 22 }, (_, i) => (
        <motion.div key={i} className="absolute rounded-full" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 67) % 100}%`, width: '5cqmin', height: '5cqmin', background: ['#f472b6', '#facc15', '#60a5fa', '#a78bfa', '#4ade80'][i % 5], opacity: 0.55 }} animate={{ y: [0, -10, 0] }} transition={{ duration: 3 + (i % 4), repeat: Infinity }} />
      ))}
    </div>
  )
}
function Night() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(#1e1b4b,#4338ca 70%,#312e81)' }}>
      {Array.from({ length: 30 }, (_, i) => (
        <motion.div key={i} className="absolute text-yellow-100" style={{ left: `${(i * 31) % 100}%`, top: `${(i * 17) % 60}%`, fontSize: 8 + (i % 4) * 4 }} animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} transition={{ duration: 2 + (i % 5), repeat: Infinity }}>★</motion.div>
      ))}
      <div className="absolute rounded-full" style={{ left: '10%', top: '10%', width: '14cqmin', height: '14cqmin', boxShadow: '3cqmin -1.5cqmin 0 0 #fef3c7' }} />
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute bottom-0 w-full h-[26%]"><path d="M0 50 Q100 20 200 46 T400 40 V100 H0Z" fill="#1e3a8a" /></svg>
    </div>
  )
}

export const WALLPAPERS = { sky: Sky, ocean: Ocean, space: Space, candy: Candy, night: Night }
export const WALL_IDS = Object.keys(WALLPAPERS)
export function Wallpaper({ id }) {
  const W = WALLPAPERS[id] || Sky
  return <div className="absolute inset-0" style={{ containerType: 'size' }}><W /></div>
}
