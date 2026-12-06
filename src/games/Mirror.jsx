import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shuffle } from 'lucide-react'
import { GridGlyph, OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { randInt, useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const OPTIONS = [2, 3, 4].map((n) => ({ value: n, label: String(n * n), glyph: <GridGlyph c={n} r={n} size={20} color="currentColor" /> }))

function HandMirror({ size }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size}>
      <rect x="17" y="24" width="6" height="14" rx="3" fill="#f472b6" stroke="#3d2466" strokeWidth="2" transform="rotate(-30 20 31)" />
      <ellipse cx="18" cy="16" rx="12" ry="13" fill="#f472b6" stroke="#3d2466" strokeWidth="2" />
      <ellipse cx="18" cy="16" rx="8.5" ry="9.5" fill="#bae6fd" />
      <path d="M13 12 Q15 9 18 9" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M31 4 l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2z" fill="#fde047" />
    </svg>
  )
}

function makeTiles(n) {
  return Array.from({ length: n * n }, (_, i) => {
    const mir = n > 2 && Math.random() < 0.35
    return { i, rot: mir ? randInt(0, 3) : randInt(1, 3), mir }
  })
}
const ok = (t) => t.rot % 4 === 0 && !t.mir

function Board({ photo, n, onWin }) {
  const [ref, size] = useSize()
  const [tiles, setTiles] = useState(() => makeTiles(n))
  const [done, setDone] = useState(false)
  const S = Math.floor(Math.min(size.w - 48, size.h - 48))
  const gap = done ? 0 : Math.max(4, S * 0.018)
  const ts = (S - gap * (n - 1)) / n

  const update = (i, fn, e) => {
    if (done) return
    const next = tiles.map((t) => (t.i === i ? fn(t) : t))
    setTiles(next)
    const t = next[i]
    if (ok(t) && !ok(tiles[i])) {
      setTimeout(() => sfx.good(), 120)
      burst(e.clientX, e.clientY, { count: 6, spread: ts * 0.5, size: 16 })
    }
    if (next.every(ok)) {
      setDone(true)
      setTimeout(() => sfx.snap(), 250)
      mascot('happy', 2500)
      onWin()
    }
  }

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center game-area">
      {S > 0 && (
        <motion.div
          className="relative grid rounded-[20px] p-2"
          animate={{ gap, padding: done ? 0 : 8 }}
          style={{ gridTemplateColumns: `repeat(${n}, ${ts}px)`, background: 'linear-gradient(145deg,#fbcfe8,#e9d5ff)', border: '6px solid white' }}
        >
          {tiles.map((t) => {
            const col = t.i % n, row = Math.floor(t.i / n)
            const good = ok(t)
            return (
              <div key={t.i} className="relative" style={{ width: ts, height: ts }}>
                <motion.button
                  aria-label="Girar pieza"
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    borderRadius: done ? 0 : 14,
                    backgroundImage: `url("${photo.url}")`,
                    backgroundSize: `${ts * n}px ${ts * n}px`,
                    backgroundPosition: `${-col * ts}px ${-row * ts}px`,
                    boxShadow: done ? 'none' : good ? '0 0 0 3px #fde047, 0 4px 0 rgba(76,29,149,.2)' : '0 4px 0 rgba(76,29,149,.25)',
                    touchAction: 'manipulation',
                  }}
                  animate={{ rotate: t.rot * 90, scaleX: t.mir ? -1 : 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={(e) => { sfx.slide(); update(t.i, (x) => ({ ...x, rot: x.rot + 1 }), e) }}
                />
                {t.mir && !done && (
                  <motion.button
                    aria-label="Espejo"
                    className="absolute rounded-full bg-white flex items-center justify-center toy-shadow-sm"
                    style={{ width: Math.max(38, ts * 0.34), height: Math.max(38, ts * 0.34), right: -6, bottom: -6, zIndex: 2, touchAction: 'manipulation' }}
                    animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: (t.i % 4) * 0.3 }}
                    whileTap={{ scale: 0.8 }}
                    onClick={(e) => { e.stopPropagation(); sfx.mirror(); mascot('wow', 700); update(t.i, (x) => ({ ...x, mir: false }), e) }}
                  >
                    <HandMirror size={Math.max(28, ts * 0.26)} />
                  </motion.button>
                )}
              </div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}

export default function Mirror({ photo, onWin }) {
  const [n, setN] = useSetting('mirror.n', 2)
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <OptionPicker options={OPTIONS} value={n} onChange={setN} color="#db2777" />
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
        <img src={photo.url} alt="" className="w-12 h-12 rounded-xl border-[3px] border-white toy-shadow-sm" />
      </Toolbar>
      <Board key={n + '-' + seed} photo={photo} n={n} onWin={onWin} />
    </>
  )
}
