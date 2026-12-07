import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Grid3x3, Play, Spline } from 'lucide-react'
import { numName } from '../apps/learn/glyphs'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useSize } from '../lib/store'

const EMO = { fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' }

// ---------------- Laberintos ----------------
const PAIRS = [['🐭', '🧀'], ['🐰', '🥕'], ['🐶', '🦴'], ['🐝', '🌸'], ['🐱', '🐟'], ['🐵', '🍌'], ['🐻', '🍯'], ['🐸', '🪷']]
const LEVELS = [[4, 3], [5, 3], [5, 4], [6, 4], [7, 5], [8, 5], [9, 6], [10, 7]]

/** Laberinto perfecto (un solo camino) con "backtracking". walls[y][x] = {r, b} */
function makeMaze(W, H) {
  const walls = Array.from({ length: H }, () => Array.from({ length: W }, () => ({ r: true, b: true })))
  const seen = Array.from({ length: H }, () => Array(W).fill(false))
  const stack = [[0, 0]]
  seen[0][0] = true
  while (stack.length) {
    const [x, y] = stack.at(-1)
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < W && ny < H && !seen[ny][nx])
    if (!nb.length) { stack.pop(); continue }
    const [nx, ny] = nb[Math.floor(Math.random() * nb.length)]
    if (nx > x) walls[y][x].r = false
    else if (nx < x) walls[y][nx].r = false
    else if (ny > y) walls[y][x].b = false
    else walls[ny][x].b = false
    seen[ny][nx] = true
    stack.push([nx, ny])
  }
  return walls
}
const open = (walls, x, y, nx, ny) => {
  if (nx < 0 || ny < 0 || ny >= walls.length || nx >= walls[0].length) return false
  if (nx > x) return !walls[y][x].r
  if (nx < x) return !walls[y][nx].r
  if (ny > y) return !walls[y][x].b
  return !walls[ny][x].b
}

function Maze() {
  const t = useT()
  const [level, setLevel] = useState(0)
  const [round, setRound] = useState(0)
  const [W, H] = LEVELS[Math.min(level, LEVELS.length - 1)]
  const pair = PAIRS[(level + round) % PAIRS.length]
  const walls = useMemo(() => makeMaze(W, H), [W, H, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [path, setPath] = useState([[0, 0]])
  const [won, setWon] = useState(false)
  const [areaRef, area] = useSize()
  const svg = useRef(null)
  const dragging = useRef(false)
  const cell = Math.max(20, Math.min((area.w - 8) / (W + 0.3), (area.h - 8) / (H + 0.3)))
  const cur = path.at(-1)
  const sw = Math.max(3, cell * 0.12)

  const toCell = (e) => {
    const r = svg.current.getBoundingClientRect()
    const fx = ((e.clientX - r.left) / r.width) * (W * cell + sw * 2) - sw
    const fy = ((e.clientY - r.top) / r.height) * (H * cell + sw * 2) - sw
    return [Math.max(0, Math.min(W - 1, Math.floor(fx / cell))), Math.max(0, Math.min(H - 1, Math.floor(fy / cell)))]
  }
  const move = (e) => {
    if (!dragging.current || won) return
    const [tx, ty] = toCell(e)
    let p = path.slice()
    for (let guard = 0; guard < 6; guard++) {
      const [x, y] = p.at(-1)
      if (x === tx && y === ty) break
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y)
      const tries = Math.abs(tx - x) >= Math.abs(ty - y) ? [[x + dx, y], [x, y + dy]] : [[x, y + dy], [x + dx, y]]
      const step = tries.find(([nx, ny]) => (nx !== x || ny !== y) && open(walls, x, y, nx, ny))
      if (!step) break
      const back = p.length > 1 && p.at(-2)[0] === step[0] && p.at(-2)[1] === step[1]
      p = back ? p.slice(0, -1) : [...p, step]
    }
    if (p.length !== path.length || p.at(-1) !== path.at(-1)) {
      if (p.length > path.length) sfx.tick()
      setPath(p)
      const [ex, ey] = p.at(-1)
      if (ex === W - 1 && ey === H - 1) {
        setWon(true)
        dragging.current = false
        sfx.win(); mascot('happy')
        const r = svg.current.getBoundingClientRect()
        burst(r.right - cell / 2, r.bottom - cell / 2, { count: 30, spread: 180 })
        say(t('s_mazeDone'))
      }
    }
  }
  const next = () => { sfx.snap(); setWon(false); setPath([[0, 0]]); setRound((r) => r + 1); setLevel((l) => l + 1) }

  const lines = []
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (walls[y][x].r && x < W - 1) lines.push(`M${(x + 1) * cell} ${y * cell}V${(y + 1) * cell}`)
    if (walls[y][x].b && y < H - 1) lines.push(`M${x * cell} ${(y + 1) * cell}H${(x + 1) * cell}`)
  }
  const trail = path.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + 0.5) * cell} ${(y + 0.5) * cell}`).join('')

  return (
    <div className="h-full py-3 relative" style={{ paddingLeft: 'clamp(64px,11vmin,96px)', paddingRight: 'clamp(64px,11vmin,96px)' }}>
      <div ref={areaRef} className="h-full flex items-center justify-center">
      {area.w > 0 && (
        <svg
          ref={svg}
          width={W * cell}
          height={H * cell}
          viewBox={`${-sw} ${-sw} ${W * cell + sw * 2} ${H * cell + sw * 2}`}
          className="rounded-3xl bg-white toy-shadow"
          style={{ touchAction: 'none', width: W * cell + sw * 2, height: H * cell + sw * 2 }}
          onPointerDown={(e) => { const [x, y] = toCell(e); const [cx, cy] = cur; if (Math.abs(x - cx) + Math.abs(y - cy) <= 1) { dragging.current = true; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ } move(e) } else sfx.boop() }}
          onPointerMove={move}
          onPointerUp={() => { dragging.current = false }}
          onPointerCancel={() => { dragging.current = false }}
        >
          <rect x={(W - 1) * cell} y={(H - 1) * cell} width={cell} height={cell} rx={cell * 0.2} fill="#fef9c3" />
          <path d={trail} fill="none" stroke="#f9a8d4" strokeWidth={cell * 0.32} strokeLinecap="round" strokeLinejoin="round" />
          <path d={lines.join('')} stroke="#7c3aed" strokeWidth={sw} strokeLinecap="round" />
          <rect x={0} y={0} width={W * cell} height={H * cell} fill="none" stroke="#7c3aed" strokeWidth={sw * 1.4} rx={sw} />
          <text x={(W - 0.5) * cell} y={(H - 0.5) * cell} fontSize={cell * 0.62} textAnchor="middle" dominantBaseline="central" style={EMO}>{pair[1]}</text>
          <motion.text animate={{ x: (cur[0] + 0.5) * cell, y: (cur[1] + 0.5) * cell }} transition={{ type: 'spring', stiffness: 700, damping: 35 }} fontSize={cell * 0.68} textAnchor="middle" dominantBaseline="central" style={EMO}>{pair[0]}</motion.text>
        </svg>
      )}
      </div>
      <AnimatePresence>
        {won && (
          <div key="next" className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.button initial={{ scale: 0 }} animate={{ scale: [1, 1.08, 1] }} exit={{ scale: 0, transition: { duration: 0.2 } }} transition={{ scale: { repeat: Infinity, duration: 1.2 } }} onClick={next}
              className="pointer-events-auto w-24 h-24 rounded-full bg-emerald-500 border-[6px] border-white text-white flex items-center justify-center toy-shadow">
              <Play size={44} fill="#fff" />
            </motion.button>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------- Unir puntos ----------------
const ring = (n, r, cx = 50, cy = 50, rot = -90, r2) => Array.from({ length: n }, (_, i) => {
  const a = ((rot + (i * 360) / n) * Math.PI) / 180
  const rr = r2 && i % 2 ? r2 : r
  return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]
})
const heart = () => Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2
  const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
  return [50 + x * 2.6, 46 + y * 2.6]
})
const SHAPES = [
  { id: 'star', emoji: '⭐', color: '#facc15', pts: ring(10, 44, 50, 53, -90, 18), w: { es: 'una estrella', it: 'una stella', en: 'a star' } },
  { id: 'house', emoji: '🏠', color: '#fb923c', pts: [[18, 90], [18, 46], [50, 14], [82, 46], [82, 90]], w: { es: 'una casa', it: 'una casa', en: 'a house' } },
  { id: 'heart', emoji: '❤️', color: '#f43f5e', pts: heart(), w: { es: 'un corazón', it: 'un cuore', en: 'a heart' } },
  { id: 'fish', emoji: '🐟', color: '#38bdf8', pts: [[8, 50], [28, 30], [52, 26], [72, 38], [92, 20], [92, 80], [72, 62], [52, 74], [28, 70]], w: { es: 'un pez', it: 'un pesce', en: 'a fish' } },
  { id: 'tree', emoji: '🌲', color: '#22c55e', pts: [[50, 6], [72, 34], [62, 34], [82, 62], [58, 62], [58, 92], [42, 92], [42, 62], [18, 62], [38, 34], [28, 34]], w: { es: 'un árbol', it: 'un albero', en: 'a tree' } },
  { id: 'sun', emoji: '☀️', color: '#f59e0b', pts: ring(12, 40), w: { es: 'un sol', it: 'un sole', en: 'a sun' } },
  { id: 'boat', emoji: '⛵', color: '#6366f1', pts: [[50, 8], [80, 58], [92, 62], [76, 86], [24, 86], [8, 62], [50, 62]], w: { es: 'un barco', it: 'una barca', en: 'a boat' } },
]

function Dots() {
  const t = useT()
  const [k, setK] = useState(0)
  const shape = SHAPES[k % SHAPES.length]
  const pts = shape.pts
  const [n, setN] = useState(1) // puntos ya unidos (el 1 arranca unido)
  const [finger, setFinger] = useState(null)
  const done = n > pts.length
  const svg = useRef(null)
  const [areaRef, area] = useSize()
  const side = Math.max(200, Math.min(area.w - 8, area.h - 8))

  const toPt = (e) => {
    const r = svg.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 112 - 6, ((e.clientY - r.top) / r.height) * 112 - 6]
  }
  const target = pts[n % pts.length] // el último vuelve al 1 para cerrar el dibujo
  const check = (e) => {
    if (done) return
    const p = toPt(e)
    setFinger(p)
    if (Math.hypot(p[0] - target[0], p[1] - target[1]) < 7) {
      const nn = n + 1
      setN(nn)
      sfx.pick()
      if (nn <= pts.length) say(numName(nn, t.lang) || String(nn))
      if (nn > pts.length) {
        setFinger(null)
        setTimeout(() => {
          sfx.win(); mascot('happy')
          const r = svg.current.getBoundingClientRect()
          burst(r.left + r.width / 2, r.top + r.height / 2, { count: 36, spread: 220 })
          say(t('s_dotsDone', { w: shape.w[t.lang] || shape.w.es }))
        }, 250)
      }
    }
  }
  const nextShape = () => { sfx.snap(); setK((x) => x + 1); setN(1); setFinger(null) }
  const last = pts[(n - 1) % pts.length]
  const line = pts.slice(0, Math.min(n, pts.length)).concat(done ? [pts[0]] : [])

  return (
    <div className="h-full py-3 relative" style={{ paddingLeft: 'clamp(64px,11vmin,96px)', paddingRight: 'clamp(64px,11vmin,96px)' }}>
      <div ref={areaRef} className="h-full flex items-center justify-center">
      {area.w > 0 && (
        <svg ref={svg} viewBox="-6 -6 112 112" className="rounded-3xl bg-white toy-shadow" style={{ width: side, height: side, touchAction: 'none' }}
          onPointerDown={(e) => { try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ } check(e) }}
          onPointerMove={(e) => { if (e.buttons || e.pressure > 0) check(e) }}
          onPointerUp={() => setFinger(null)}
          onPointerCancel={() => setFinger(null)}
        >
          <AnimatePresence>
            {done && <motion.polygon points={pts.map((p) => p.join(',')).join(' ')} fill={shape.color} initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} />}
          </AnimatePresence>
          <polyline points={line.map((p) => p.join(',')).join(' ')} fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {finger && !done && <line x1={last[0]} y1={last[1]} x2={finger[0]} y2={finger[1]} stroke="#c4b5fd" strokeWidth="1.6" strokeDasharray="2 2" strokeLinecap="round" />}
          {pts.map((p, i) => {
            const joined = i < n
            const isNext = !done && i === n % pts.length && !(i === 0 && n < pts.length)
            return (
              <g key={i}>
                {isNext && <motion.circle cx={p[0]} cy={p[1]} r="6" fill="#fde047" animate={{ r: [4, 7, 4] }} transition={{ repeat: Infinity, duration: 1 }} />}
                <circle cx={p[0]} cy={p[1]} r="2.6" fill={joined ? '#7c3aed' : '#f472b6'} stroke="#fff" strokeWidth="0.8" />
                {!done && <text x={p[0] + (p[0] < 50 ? -4.5 : 4.5)} y={p[1] - 3.5} fontSize="5.2" fontWeight="700" fill="#4c1d95" textAnchor="middle">{i + 1}</text>}
              </g>
            )
          })}
          {done && <motion.text x="50" y="54" fontSize="30" textAnchor="middle" dominantBaseline="central" style={EMO} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.3 }}>{shape.emoji}</motion.text>}
        </svg>
      )}
      </div>
      <AnimatePresence>
        {done && (
          <motion.button initial={{ scale: 0 }} animate={{ scale: [1, 1.08, 1] }} exit={{ scale: 0, transition: { duration: 0.2 } }} transition={{ scale: { repeat: Infinity, duration: 1.2 }, delay: 0.8 }} onClick={nextShape}
            className="absolute bottom-4 right-[clamp(70px,12vmin,104px)] w-20 h-20 rounded-full bg-emerald-500 border-[6px] border-white text-white flex items-center justify-center toy-shadow">
            <Play size={38} fill="#fff" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Caminitos: laberintos y unir los puntos (motricidad fina con el dedo). */
export default function PathsApp() {
  const t = useT()
  const [mode, setMode] = useState('maze')
  const MODES = [
    { id: 'maze', label: 'p_maze', icon: Grid3x3, color: '#7c3aed' },
    { id: 'dots', label: 'p_dots', icon: Spline, color: '#ec4899' },
  ]
  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: 'linear-gradient(#f5f3ff,#fdf2f8)' }}>
      <div className="shrink-0 flex justify-center gap-2 p-2">
        {MODES.map((m) => (
          <motion.button key={m.id} whileTap={{ scale: 0.9 }} onClick={() => { sfx.pop(); setMode(m.id) }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold border-4 whitespace-nowrap ${mode === m.id ? 'text-white border-white toy-shadow-sm' : 'bg-white/80 border-transparent'}`}
            style={{ background: mode === m.id ? m.color : undefined, color: mode === m.id ? '#fff' : m.color, fontSize: 'clamp(15px,2.6vmin,22px)' }}>
            <m.icon size={24} strokeWidth={2.8} /> {t(m.label)}
          </motion.button>
        ))}
      </div>
      <div className="flex-1 min-h-0">{mode === 'maze' ? <Maze /> : <Dots />}</div>
    </div>
  )
}
