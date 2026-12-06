import { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Shuffle } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const N = 3
const EMPTY = N * N - 1
const neighbors = (p) => {
  const r = Math.floor(p / N), c = p % N, out = []
  if (r > 0) out.push(p - N)
  if (r < N - 1) out.push(p + N)
  if (c > 0) out.push(p - 1)
  if (c < N - 1) out.push(p + 1)
  return out
}

/** Mezcla con movimientos válidos desde el estado resuelto: siempre tiene solución. */
function scrambled(moves = 28) {
  const pos = Array.from({ length: N * N }, (_, i) => i) // pos[tile] = casilla
  let prev = -1
  for (let k = 0; k < moves || pos.every((p, i) => p === i); k++) {
    const e = pos[EMPTY]
    const opts = neighbors(e).filter((q) => q !== prev)
    const q = opts[Math.floor(Math.random() * opts.length)]
    const t = pos.indexOf(q)
    pos[t] = e
    pos[EMPTY] = q
    prev = e
  }
  return pos
}

function Board({ photo, onWin }) {
  const [ref, size] = useSize()
  const [pos, setPos] = useState(() => scrambled())
  const [done, setDone] = useState(false)
  const S = Math.floor(Math.min(size.w - 24, size.h - 24))
  const gap = Math.max(3, S * 0.012)
  const ts = (S - gap * (N + 1)) / N
  const movable = useMemo(() => new Set(neighbors(pos[EMPTY])), [pos])
  const wonRef = useRef(false)

  const tap = (tile, e) => {
    if (done) return
    const p = pos[tile]
    if (!movable.has(p)) {
      sfx.wrong()
      mascot('think', 900)
      return
    }
    const next = [...pos]
    next[tile] = pos[EMPTY]
    next[EMPTY] = p
    setPos(next)
    sfx.slide()
    if (next[tile] === tile) {
      sfx.good()
      burst(e.clientX, e.clientY, { count: 6, spread: 50, size: 16 })
    }
    if (next.every((q, i) => q === i) && !wonRef.current) {
      wonRef.current = true
      setDone(true)
      sfx.snap()
      mascot('happy', 2500)
      onWin()
    }
  }

  const xy = (p) => ({ x: gap + (p % N) * (ts + gap), y: gap + Math.floor(p / N) * (ts + gap) })

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center game-area">
      {S > 0 && (
        <div className="relative rounded-[22px] toy-shadow" style={{ width: S, height: S, background: 'linear-gradient(145deg,#ccfbf1,#99f6e4)', border: '5px solid white' }}>
          {pos.map((p, tile) => {
            if (tile === EMPTY && !done) return null
            const { x, y } = xy(p)
            const col = tile % N, row = Math.floor(tile / N)
            const canMove = !done && movable.has(p)
            return (
              <motion.button
                key={tile}
                aria-label="Ficha"
                className={`absolute left-0 top-0 rounded-2xl overflow-hidden ${canMove ? 'glow-move' : ''}`}
                style={{
                  width: ts, height: ts,
                  backgroundImage: `url("${photo.url}")`,
                  backgroundSize: `${ts * N}px ${ts * N}px`,
                  backgroundPosition: `${-col * ts}px ${-row * ts}px`,
                  boxShadow: canMove ? undefined : '0 3px 0 rgba(13,148,136,.35)',
                  touchAction: 'manipulation',
                }}
                initial={tile === EMPTY ? { opacity: 0, scale: 0.5, x, y } : false}
                animate={{ x, y, opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                whileTap={canMove ? { scale: 0.94 } : { rotate: [0, -3, 3, 0] }}
                onClick={(e) => tap(tile, e)}
              >
                <span className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(145deg, rgba(255,255,255,.28), transparent 40%, rgba(0,0,0,.12))' }} />
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Sliding({ photo, onWin }) {
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <img src={photo.url} alt="" className="w-14 h-14 rounded-2xl border-[3px] border-white toy-shadow-sm" />
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={seed} photo={photo} onWin={onWin} />
    </>
  )
}
