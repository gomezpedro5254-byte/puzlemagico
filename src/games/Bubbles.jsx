import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Shuffle, Star } from 'lucide-react'
import { OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { shuffle, useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const Dot = ({ s }) => <span className="inline-block rounded-full border-2 border-current" style={{ width: s, height: s }} />
const LEVELS = [
  { value: 4, label: '', glyph: <Dot s={22} /> },
  { value: 6, label: '', glyph: <Dot s={15} /> },
  { value: 8, label: '', glyph: <Dot s={9} /> },
]

function makeBubbles(n) {
  const s = 1 / n, rowH = s * 0.866
  const list = []
  for (let row = 0, y = s * 0.35; y < 1 + rowH * 0.4; row++, y += rowH) {
    for (let x = row % 2 ? 0 : s / 2; x < 1 + s * 0.4; x += s) {
      list.push({
        id: list.length,
        x: x + (Math.random() - 0.5) * s * 0.12,
        y: y + (Math.random() - 0.5) * s * 0.12,
        r: s * (0.6 + Math.random() * 0.1),
        gold: false,
        wob: 2.2 + Math.random() * 2,
        delay: Math.random() * 2,
      })
    }
  }
  shuffle(list).slice(0, n >= 6 ? 3 : 2).forEach((b) => { b.gold = true })
  return list
}

const BUBBLE_BG = [
  'radial-gradient(circle at 32% 28%, rgba(255,255,255,.95) 0 7%, rgba(255,255,255,0) 8.5%)',
  'radial-gradient(circle at 68% 74%, rgba(255,255,255,.55) 0 4%, transparent 5.5%)',
  'radial-gradient(circle at 50% 50%, rgba(255,255,255,.1) 0 52%, rgba(160,215,255,.55) 70%, rgba(255,160,225,.75) 86%, rgba(255,255,255,.95) 100%)',
  'conic-gradient(from 40deg, rgba(255,120,200,.28), rgba(120,200,255,.28), rgba(150,255,190,.28), rgba(255,230,120,.28), rgba(255,120,200,.28))',
].join(',')
const GOLD_BG = [
  'radial-gradient(circle at 32% 28%, rgba(255,255,255,.95) 0 8%, rgba(255,255,255,0) 9.5%)',
  'radial-gradient(circle at 50% 50%, rgba(255,240,150,.55) 0 50%, rgba(255,200,40,.8) 78%, rgba(255,255,255,.95) 100%)',
].join(',')

function paintFoam(g, S) {
  const grd = g.createLinearGradient(0, 0, S, S)
  grd.addColorStop(0, '#e0f7ff')
  grd.addColorStop(0.5, '#f5e8ff')
  grd.addColorStop(1, '#dff9ef')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  for (let k = 0; k < 260; k++) {
    const r = 2 + Math.random() * S * 0.025
    g.beginPath()
    g.arc(Math.random() * S, Math.random() * S, r, 0, Math.PI * 2)
    g.strokeStyle = `rgba(255,255,255,${0.5 + Math.random() * 0.5})`
    g.lineWidth = 1 + Math.random() * 1.5
    g.stroke()
    if (Math.random() < 0.3) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fill() }
  }
}

function Board({ photo, n, onWin }) {
  const [ref, size] = useSize()
  const S = Math.floor(Math.min(size.w - 24, size.h - 24))
  const bubbles = useMemo(() => makeBubbles(n), [n])
  const [popped, setPopped] = useState(() => new Set())
  const poppedRef = useRef(new Set())
  const foam = useRef(null)
  const board = useRef(null)
  const pressed = useRef(false)
  const combo = useRef({ n: 0, t: 0 })
  const won = useRef(false)
  const [clear, setClear] = useState(false)

  useEffect(() => {
    if (S <= 0) return
    const c = foam.current
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    c.width = c.height = S * dpr
    const g = c.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    paintFoam(g, S)
    g.globalCompositeOperation = 'destination-out'
    poppedRef.current.forEach((id) => {
      const b = bubbles[id]
      g.beginPath(); g.arc(b.x * S, b.y * S, b.r * S * 1.15, 0, Math.PI * 2); g.fill()
    })
  }, [S, bubbles])

  const pop = (id) => {
    if (poppedRef.current.has(id) || won.current) return
    const b = bubbles[id]
    poppedRef.current.add(id)
    setPopped(new Set(poppedRef.current))
    const g = foam.current.getContext('2d')
    const cx = b.x * S, cy = b.y * S, rr = b.r * S * 1.15
    const grd = g.createRadialGradient(cx, cy, rr * 0.6, cx, cy, rr)
    grd.addColorStop(0, 'rgba(0,0,0,1)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalCompositeOperation = 'destination-out'
    g.fillStyle = grd
    g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill()
    const now = performance.now()
    combo.current = { n: now - combo.current.t < 700 ? combo.current.n + 1 : 0, t: now }
    sfx.bubble(combo.current.n)
    const r = board.current.getBoundingClientRect()
    burst(r.left + 6 + cx, r.top + 6 + cy, { count: b.gold ? 14 : 6, spread: rr * (b.gold ? 1.6 : 0.9), kind: b.gold ? 'star' : 'dot', size: b.gold ? 20 : 10 })
    if (b.gold) {
      sfx.magic()
      mascot('happy')
      bubbles
        .filter((o) => !poppedRef.current.has(o.id) && Math.hypot(o.x - b.x, o.y - b.y) < 2.3 / n)
        .sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))
        .forEach((o, k) => setTimeout(() => pop(o.id), 90 + k * 70))
    } else if (combo.current.n > 0 && combo.current.n % 6 === 0) mascot('happy')
    if (poppedRef.current.size === bubbles.length) {
      won.current = true
      setClear(true)
      setTimeout(() => sfx.snap(), 200)
      mascot('happy', 2500)
      onWin()
    }
  }

  const hit = (e) => {
    const r = board.current.getBoundingClientRect()
    const fx = (e.clientX - r.left - 6) / S, fy = (e.clientY - r.top - 6) / S
    for (const b of bubbles) if (!poppedRef.current.has(b.id) && Math.hypot(b.x - fx, b.y - fy) < b.r) pop(b.id)
  }

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center game-area overflow-hidden">
      <FloatingBubbles />
      {S > 0 && (
        <div
          ref={board}
          className="relative rounded-[32px] overflow-hidden border-[6px] border-white toy-shadow"
          style={{ width: S + 12, height: S + 12, touchAction: 'none' }}
          onPointerDown={(e) => { pressed.current = true; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* nada */ } hit(e) }}
          onPointerMove={(e) => { if (pressed.current) hit(e) }}
          onPointerUp={() => { pressed.current = false }}
          onPointerCancel={() => { pressed.current = false }}
        >
          <img src={photo.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <motion.canvas ref={foam} className="absolute inset-0 w-full h-full pointer-events-none" animate={{ opacity: clear ? 0 : 1 }} transition={{ duration: 0.6 }} />
          <AnimatePresence>
            {bubbles.map((b) => !popped.has(b.id) && (
              <motion.div
                key={b.id}
                className="absolute rounded-full pointer-events-none flex items-center justify-center"
                style={{ left: (b.x - b.r) * S, top: (b.y - b.r) * S, width: b.r * 2 * S, height: b.r * 2 * S, background: b.gold ? GOLD_BG : BUBBLE_BG, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.7)' }}
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.05, 0.97, 1], rotate: b.gold ? [0, 10, -10, 0] : 0 }}
                exit={{ scale: 1.45, opacity: 0, transition: { duration: 0.14 } }}
                transition={{ duration: b.wob, repeat: Infinity, delay: b.delay, ease: 'easeInOut' }}
              >
                {b.gold && <Star className="text-yellow-300 drop-shadow" fill="#fff6b0" strokeWidth={1.5} style={{ width: '46%', height: '46%' }} />}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

/** Burbujitas sueltas que suben por los costados: también se pueden reventar. */
function FloatingBubbles() {
  const [list, setList] = useState([])
  useEffect(() => {
    let id = 0
    const iv = setInterval(() => {
      const b = { id: ++id, x: Math.random() < 0.5 ? Math.random() * 14 : 86 + Math.random() * 12, s: 26 + Math.random() * 34, d: 6 + Math.random() * 4 }
      setList((l) => (l.length > 7 ? l : [...l, b]))
      setTimeout(() => setList((l) => l.filter((q) => q.id !== b.id)), b.d * 1000)
    }, 1300)
    return () => clearInterval(iv)
  }, [])
  const remove = (id) => setList((l) => l.filter((b) => b.id !== id))
  return (
    <div className="absolute inset-0 pointer-events-none">
      <AnimatePresence>
        {list.map((b) => (
          <motion.button
            key={b.id}
            aria-label="Burbuja"
            className="absolute rounded-full pointer-events-auto"
            style={{ left: b.x + '%', bottom: -60, width: b.s, height: b.s, background: BUBBLE_BG, touchAction: 'manipulation' }}
            initial={{ y: 0 }}
            animate={{ y: '-110vh', x: [0, 14, -14, 0] }}
            exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.12 } }}
            transition={{ y: { duration: b.d, ease: 'linear' }, x: { duration: 2.5, repeat: Infinity } }}
            onPointerDown={(e) => { sfx.bubble(8); burst(e.clientX, e.clientY, { count: 5, spread: 30, kind: 'dot', size: 9 }); remove(b.id) }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default function Bubbles({ photo, onWin }) {
  const [n, setN] = useSetting('bubbles.n', 4)
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <OptionPicker options={LEVELS} value={n} onChange={setN} color="#06b6d4" />
        <RoundBtn label="Más burbujas" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={n + '-' + seed} photo={photo} n={n} onWin={onWin} />
    </>
  )
}
