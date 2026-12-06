import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Shuffle, Star } from 'lucide-react'
import { OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { shuffle, useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const OPTIONS = [6, 8, 12].map((n) => ({ value: n, label: String(n) }))

// Recortes con zoom de la foto actual (para cuando hay pocas fotos).
const CROPS = [
  { z: 2, x: 0, y: 0 }, { z: 2, x: 1, y: 0 }, { z: 2, x: 0, y: 1 }, { z: 2, x: 1, y: 1 },
  { z: 2.5, x: 0.5, y: 0.5 }, { z: 3, x: 0.5, y: 0.2 },
]

function buildFaces(photo, photos, pairs) {
  const others = shuffle(photos.filter((p) => p.id !== photo.id)).map((p) => ({ url: p.url, z: 1, x: 0.5, y: 0.5 }))
  const faces = [{ url: photo.url, z: 1, x: 0.5, y: 0.5 }, ...others].slice(0, pairs)
  const crops = shuffle(CROPS)
  while (faces.length < pairs) faces.push({ url: photo.url, ...crops[faces.length % crops.length] })
  return shuffle([...faces, ...faces].map((f, i) => ({ ...f, key: i, pair: faces.indexOf(f) })))
}

function bestGrid(n, w, h, gap) {
  let best = null
  for (let c = 1; c <= n; c++) {
    if (n % c) continue
    const r = n / c
    const s = Math.min((w - gap * (c + 1)) / c, (h - gap * (r + 1)) / r)
    if (!best || s > best.s) best = { c, r, s }
  }
  return best
}

function Card({ face, size, open, matched, onFlip }) {
  return (
    <motion.button
      aria-label="Carta"
      className="relative"
      style={{ width: size, height: size, perspective: 900, touchAction: 'manipulation' }}
      whileTap={{ scale: 0.93 }}
      animate={matched ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      onClick={onFlip}
    >
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: open ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <div
          className="absolute inset-0 rounded-[22%] flex items-center justify-center border-[5px] border-white toy-shadow-sm"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', background: 'repeating-linear-gradient(45deg,#60a5fa 0 14px,#818cf8 14px 28px)' }}
        >
          <Star className="text-yellow-300 drop-shadow" fill="currentColor" style={{ width: '45%', height: '45%' }} />
        </div>
        <div
          className="absolute inset-0 rounded-[22%] border-[5px] overflow-hidden bg-white"
          style={{
            backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
            borderColor: matched ? '#fde047' : '#ffffff',
            boxShadow: matched ? '0 0 18px 6px rgba(253,224,71,.75)' : '0 4px 0 rgba(37,99,235,.25)',
            backgroundImage: `url("${face.url}")`,
            backgroundSize: `${face.z * 100}%`,
            backgroundPosition: `${face.x * 100}% ${face.y * 100}%`,
          }}
        />
      </motion.div>
    </motion.button>
  )
}

function Board({ photo, photos, count, onWin }) {
  const [ref, size] = useSize()
  const [cards] = useState(() => buildFaces(photo, photos, count / 2))
  const [open, setOpen] = useState([])
  const [matched, setMatched] = useState(() => new Set())
  const lock = useRef(false)
  const won = useRef(false)
  const gap = Math.max(8, Math.min(size.w, size.h) * 0.025)
  const grid = size.w ? bestGrid(count, size.w, size.h, gap) : null

  const flip = (i, e) => {
    if (lock.current || open.includes(i) || matched.has(cards[i].pair)) return
    sfx.flip()
    const next = [...open, i]
    setOpen(next)
    if (next.length < 2) { mascot('wow', 700); return }
    lock.current = true
    const [a, b] = next
    if (cards[a].pair === cards[b].pair) {
      setTimeout(() => {
        const m = new Set(matched).add(cards[a].pair)
        setMatched(m)
        setOpen([])
        lock.current = false
        sfx.snap()
        mascot('happy')
        burst(e.clientX, e.clientY, { count: 12, spread: 90 })
        if (m.size === count / 2 && !won.current) { won.current = true; onWin() }
      }, 450)
    } else {
      setTimeout(() => { sfx.wrong(); mascot('think', 900) }, 500)
      setTimeout(() => { setOpen([]); lock.current = false }, 1100)
    }
  }

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center game-area">
      {grid && (
        <div className="grid" style={{ gap, gridTemplateColumns: `repeat(${grid.c}, ${grid.s}px)` }}>
          {cards.map((f, i) => (
            <motion.div key={f.key} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: i * 0.04 }}>
              <Card face={f} size={grid.s} open={open.includes(i) || matched.has(f.pair)} matched={matched.has(f.pair)} onFlip={(e) => flip(i, e)} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Memory({ photo, photos, onWin }) {
  const [count, setCount] = useSetting('memory.count', 6)
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <OptionPicker options={OPTIONS} value={count} onChange={setCount} color="#2563eb" />
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={count + '-' + seed} photo={photo} photos={photos} count={count} onWin={onWin} />
    </>
  )
}
