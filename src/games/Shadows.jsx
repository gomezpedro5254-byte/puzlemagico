import { useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Star } from 'lucide-react'
import { OptionPicker, Toolbar } from '../components/ui'
import { shuffle, useSetting, useSize } from '../lib/store'
import { SHAPES } from '../lib/shapes'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const ROUNDS = 3
const OPTIONS = [3, 4].map((n) => ({ value: n, label: '●'.repeat(n) }))
const TINTS = ['#fb7185', '#fbbf24', '#34d399', '#60a5fa', '#c084fc']

function makeRound(photo, photos, n) {
  const shapes = shuffle(SHAPES).slice(0, n)
  const pool = shuffle([photo, ...photos.filter((p) => p.id !== photo.id)])
  return shapes.map((s, i) => {
    const p = pool[i % pool.length]
    const crop = i >= pool.length
    return {
      key: s.id + Math.random(),
      shape: s,
      url: p.url,
      z: crop ? 1.8 : 1,
      fx: crop ? Math.random() : 0.5,
      fy: crop ? Math.random() : 0.5,
      tint: TINTS[i % TINTS.length],
    }
  })
}

function ShapePhoto({ item, size }) {
  const id = useId().replace(/:/g, '')
  const w = 100 * item.z
  return (
    <svg viewBox="-6 -6 112 112" width={size} height={size} style={{ overflow: 'visible', filter: 'drop-shadow(0 6px 4px rgba(61,36,102,.35))' }}>
      <defs>
        <clipPath id={'c' + id}><path d={item.shape.d} /></clipPath>
      </defs>
      <path d={item.shape.d} fill="#fff" stroke="#fff" strokeWidth="12" strokeLinejoin="round" />
      <path d={item.shape.d} fill={item.tint} />
      <image href={item.url} x={-(w - 100) * item.fx} y={-(w - 100) * item.fy} width={w} height={w} clipPath={`url(#c${id})`} preserveAspectRatio="xMidYMid slice" />
      <path d={item.shape.d} fill="none" stroke={item.tint} strokeWidth="3" strokeLinejoin="round" opacity=".9" />
    </svg>
  )
}

function ShadowSlot({ item, size, filled, slotRef, controls, delay }) {
  const id = useId().replace(/:/g, '')
  return (
    <motion.div ref={slotRef} animate={controls} className="relative" style={{ width: size, height: size }}>
      <motion.div animate={filled ? { rotate: 0 } : { rotate: [-2, 2, -2], y: [0, -3, 0] }} transition={{ duration: 2.6, repeat: Infinity, delay, ease: 'easeInOut' }}>
        <svg viewBox="-6 -6 112 112" width={size} height={size} style={{ overflow: 'visible' }}>
          <defs>
            <filter id={'chalk' + id}>
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={delay * 10} />
              <feDisplacementMap in="SourceGraphic" scale="2.5" />
            </filter>
          </defs>
          <ellipse cx="50" cy="100" rx="38" ry="6" fill="rgba(61,36,102,.12)" />
          <path d={item.shape.d} fill="#3b2766" opacity=".78" />
          <path d={item.shape.d} fill="none" stroke="#fff" strokeWidth="2.2" strokeDasharray="5 5" strokeLinejoin="round" opacity=".55" filter={`url(#chalk${id})`} transform="translate(50 50) scale(.9) translate(-50 -50)" />
          {!filled && (
            <g className="blink" style={{ animationDelay: delay + 's' }}>
              <ellipse cx="41" cy="50" rx="5" ry="6.5" fill="#fff" />
              <ellipse cx="59" cy="50" rx="5" ry="6.5" fill="#fff" />
              <circle cx="42" cy="51.5" r="2.6" fill="#1e1238" />
              <circle cx="60" cy="51.5" r="2.6" fill="#1e1238" />
            </g>
          )}
        </svg>
      </motion.div>
      <AnimatePresence>
        {filled && (
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.5, opacity: 0, rotate: -15 }}
            animate={{ scale: [1.5, 0.92, 1.05, 1], opacity: 1, rotate: 0 }}
            transition={{ duration: 0.55 }}
          >
            <ShapePhoto item={item} size={size} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function Piece({ item, size, onDrop }) {
  return (
    <motion.div
      drag
      dragSnapToOrigin
      dragElastic={1}
      dragMomentum={false}
      whileDrag={{ scale: 1.15, rotate: 6, zIndex: 50 }}
      whileTap={{ scale: 1.08 }}
      onPointerDown={() => { sfx.pick(); mascot('grab', 700) }}
      onDragEnd={(e, info) => onDrop(item, info.point)}
      initial={{ scale: 0, y: -40 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      className="relative cursor-grab touch-none"
      style={{ width: size, height: size }}
    >
      <ShapePhoto item={item} size={size} />
    </motion.div>
  )
}

function Round({ photo, photos, n, onDone }) {
  const [ref, size] = useSize()
  const items = useMemo(() => makeRound(photo, photos, n), [photo, photos, n])
  const [order] = useState(() => shuffle(items.map((_, i) => i)))
  const [slotOrder] = useState(() => {
    let o
    do o = shuffle(items.map((_, i) => i))
    while (o.every((v, i) => v === order[i]))
    return o
  })
  const [placed, setPlaced] = useState(() => new Set())
  const slots = useRef({})
  const c0 = useAnimationControls(), c1 = useAnimationControls(), c2 = useAnimationControls(), c3 = useAnimationControls()
  const shakes = [c0, c1, c2, c3]
  const finished = useRef(false)

  const land = size.w > size.h * 1.15
  const gap = 18
  const P = Math.floor(Math.max(60, Math.min(200, land ? Math.min((size.h - gap * (n + 1)) / n, size.w * 0.22) : Math.min((size.w - gap * (n + 1)) / n, size.h * 0.3))))

  const onDrop = (item, pt) => {
    const idx = items.indexOf(item)
    let hitIdx = -1
    for (const [k, el] of Object.entries(slots.current)) {
      if (!el) continue
      const r = el.getBoundingClientRect()
      const m = r.width * 0.2
      if (pt.x > r.left - m && pt.x < r.right + m && pt.y > r.top - m && pt.y < r.bottom + m) hitIdx = Number(k)
    }
    if (hitIdx === idx) {
      const next = new Set(placed).add(idx)
      setPlaced(next)
      sfx.snap()
      mascot('happy')
      const r = slots.current[idx].getBoundingClientRect()
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 12, spread: r.width * 0.8 })
      if (next.size === items.length && !finished.current) {
        finished.current = true
        setTimeout(onDone, 1000)
      }
    } else if (hitIdx >= 0 && !placed.has(hitIdx)) {
      sfx.boing()
      mascot('think', 900)
      shakes[hitIdx].start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } })
    } else sfx.drop()
  }

  return (
    <div ref={ref} className={`absolute inset-0 flex ${land ? 'flex-row' : 'flex-col'} items-center justify-evenly game-area`}>
      <div className={`flex ${land ? 'flex-col' : 'flex-row'} items-center justify-center`} style={{ gap }}>
        <AnimatePresence>
          {order.map((i) => !placed.has(i) ? <Piece key={items[i].key} item={items[i]} size={P} onDrop={onDrop} /> : <div key={'e' + i} style={{ width: P, height: P }} />)}
        </AnimatePresence>
      </div>
      <div className={`flex ${land ? 'flex-col' : 'flex-row'} items-center justify-center rounded-[36px] p-3`} style={{ gap, background: 'rgba(255,255,255,.35)' }}>
        {slotOrder.map((i, k) => (
          <ShadowSlot key={items[i].key} item={items[i]} size={P} filled={placed.has(i)} slotRef={(el) => (slots.current[i] = el)} controls={shakes[i]} delay={k * 0.4} />
        ))}
      </div>
    </div>
  )
}

export default function Shadows({ photo, photos, onWin }) {
  const [n, setN] = useSetting('shadows.n', 3)
  const [round, setRound] = useState(0)
  const [photosAtStart] = useState(photos)
  const next = () => {
    if (round + 1 >= ROUNDS) { setRound(ROUNDS); onWin() } else { sfx.good(); setRound((r) => r + 1) }
  }
  return (
    <>
      <Toolbar>
        <OptionPicker options={OPTIONS} value={n} onChange={(v) => { setN(v); setRound(0) }} color="#7c3aed" />
        <div className="flex gap-1 bg-white/70 rounded-full px-3 py-2 toy-shadow-sm">
          {Array.from({ length: ROUNDS }, (_, i) => (
            <motion.div key={i} animate={{ scale: i < round ? [1, 1.4, 1] : 1 }}>
              <Star size={28} className={i < round ? 'text-yellow-400' : 'text-violet-200'} fill="currentColor" />
            </motion.div>
          ))}
        </div>
      </Toolbar>
      {round < ROUNDS && <Round key={n + '-' + round} photo={photo} photos={photosAtStart} n={n} onDone={next} />}
    </>
  )
}
