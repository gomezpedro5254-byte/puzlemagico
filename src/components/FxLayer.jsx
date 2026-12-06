import { motion } from 'framer-motion'
import { fxStore } from '../lib/fx'
import { useStore } from '../lib/store'

const COLORS = ['#fde047', '#f472b6', '#60a5fa', '#a78bfa', '#4ade80', '#fb923c']
const STAR = 'M12 1.5l3.1 6.9 7.4.8-5.6 5 1.6 7.3L12 17.8l-6.5 3.7 1.6-7.3-5.6-5 7.4-.8z'

function Burst({ b }) {
  const parts = Array.from({ length: b.count }, (_, i) => {
    const a = (i / b.count) * Math.PI * 2 + Math.random() * 0.5
    const d = b.spread * (0.6 + Math.random() * 0.6)
    return { a, d, c: COLORS[i % COLORS.length], s: b.size * (0.6 + Math.random() * 0.7), r: Math.random() * 360 }
  })
  return parts.map((p, i) => (
    <motion.svg
      key={i}
      viewBox="0 0 24 24"
      width={p.s}
      height={p.s}
      className="absolute"
      style={{ left: b.x - p.s / 2, top: b.y - p.s / 2 }}
      initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
      animate={{ x: Math.cos(p.a) * p.d, y: Math.sin(p.a) * p.d + 20, scale: [0.2, 1.2, 0.6], opacity: [1, 1, 0], rotate: p.r }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      {b.kind === 'dot' ? <circle cx="12" cy="12" r="9" fill={p.c} /> : <path d={STAR} fill={p.c} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />}
    </motion.svg>
  ))
}

export default function FxLayer() {
  const bursts = useStore(fxStore)
  return (
    <div className="fixed inset-0 pointer-events-none z-[80] overflow-hidden">
      {bursts.map((b) => <Burst key={b.id} b={b} />)}
    </div>
  )
}
