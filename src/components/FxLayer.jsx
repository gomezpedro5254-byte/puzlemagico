import { motion } from 'framer-motion'
import { fxStore } from '../lib/fx'
import { useStore } from '../lib/store'

const COLORS = ['#fde047', '#f472b6', '#60a5fa', '#a78bfa', '#4ade80', '#fb923c']
const HEARTS = ['#f43f5e', '#f472b6', '#fb7185', '#e879f9']
const SHAPES = {
  star: 'M12 1.5l3.1 6.9 7.4.8-5.6 5 1.6 7.3L12 17.8l-6.5 3.7 1.6-7.3-5.6-5 7.4-.8z',
  heart: 'M12 21C5 15.2 2 11.6 2 8.1 2 5.3 4.2 3 7 3c2 0 3.5 1 5 3 1.5-2 3-3 5-3 2.8 0 5 2.3 5 5.1 0 3.5-3 7.1-10 12.9z',
  note: 'M9.5 18.5a3.2 3.2 0 1 1-2-3V4.2l12-2.4v12.7a3.2 3.2 0 1 1-2-3V6.1l-8 1.6z',
}
// Las corazones y notas suben flotando; el resto explota en círculo.
const FLOATY = new Set(['heart', 'note'])

function Burst({ b }) {
  const floaty = FLOATY.has(b.kind)
  const parts = Array.from({ length: b.count }, (_, i) => {
    const a = floaty ? -Math.PI / 2 + (Math.random() - 0.5) * 1.6 : (i / b.count) * Math.PI * 2 + Math.random() * 0.5
    const d = b.spread * (0.6 + Math.random() * 0.6)
    const pal = b.kind === 'heart' ? HEARTS : COLORS
    return { a, d, c: pal[i % pal.length], s: b.size * (0.6 + Math.random() * 0.7), r: floaty ? (Math.random() - 0.5) * 50 : Math.random() * 360, delay: floaty ? i * 0.06 : 0 }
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
      animate={
        floaty
          ? { x: [0, Math.cos(p.a) * p.d * 0.5 + 10, Math.cos(p.a) * p.d], y: [0, -p.d * 0.6, -p.d * 1.3], scale: [0.3, 1.2, 0.9], opacity: [1, 1, 0], rotate: p.r }
          : { x: Math.cos(p.a) * p.d, y: Math.sin(p.a) * p.d + 20, scale: [0.2, 1.2, 0.6], opacity: [1, 1, 0], rotate: p.r }
      }
      transition={{ duration: floaty ? 1.3 : 0.9, ease: 'easeOut', delay: p.delay }}
    >
      {b.kind === 'dot' ? (
        <circle cx="12" cy="12" r="9" fill={p.c} />
      ) : (
        <path d={SHAPES[b.kind] || SHAPES.star} fill={p.c} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      )}
    </motion.svg>
  ))
}

export default function FxLayer() {
  const bursts = useStore(fxStore)
  return (
    <div className="fixed inset-0 pointer-events-none z-[130] overflow-hidden">
      {bursts.map((b) => <Burst key={b.id} b={b} />)}
    </div>
  )
}
