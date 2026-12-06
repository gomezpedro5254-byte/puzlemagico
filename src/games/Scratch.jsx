import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Shuffle, Star, WandSparkles } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const G = 40 // grilla para medir cuánto se descubrió
const GOAL = 0.85

function starPath(g, cx, cy, r, rot = 0) {
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r
    const t = -Math.PI / 2 + rot + (i * Math.PI) / 5
    g.lineTo(cx + rr * Math.cos(t), cy + rr * Math.sin(t))
  }
  g.closePath()
}

function paintCover(g, S) {
  g.globalCompositeOperation = 'source-over'
  const grd = g.createLinearGradient(0, 0, S, S)
  grd.addColorStop(0, '#c4b5fd')
  grd.addColorStop(0.5, '#f9a8d4')
  grd.addColorStop(1, '#93c5fd')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  // nubes
  for (let k = 0; k < 9; k++) {
    const x = Math.random() * S, y = Math.random() * S, s = S * (0.06 + Math.random() * 0.06)
    g.fillStyle = 'rgba(255,255,255,0.85)'
    ;[[0, 0, 1.3], [-1.1, 0.2, 0.9], [1.1, 0.25, 0.85], [0.4, -0.6, 0.9], [-0.5, -0.5, 0.75]].forEach(([dx, dy, r]) => {
      g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill()
    })
  }
  // estrellitas y brillitos
  const cols = ['#fde047', '#ffffff', '#fef08a', '#fbcfe8']
  for (let k = 0; k < 26; k++) {
    g.fillStyle = cols[k % cols.length]
    starPath(g, Math.random() * S, Math.random() * S, S * (0.015 + Math.random() * 0.03), Math.random())
    g.fill()
  }
  for (let k = 0; k < 120; k++) {
    g.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.6})`
    g.beginPath(); g.arc(Math.random() * S, Math.random() * S, 1 + Math.random() * 2.5, 0, Math.PI * 2); g.fill()
  }
  // estrella grande central
  g.fillStyle = '#fde047'
  g.strokeStyle = '#ffffff'
  g.lineWidth = S * 0.015
  g.lineJoin = 'round'
  starPath(g, S / 2, S / 2, S * 0.16, 0)
  g.fill(); g.stroke()
}

function Board({ photo, onWin }) {
  const [ref, size] = useSize()
  const S = Math.floor(Math.min(size.w - 24, size.h - 24))
  const canvas = useRef(null)
  const grid = useRef(new Uint8Array(G * G))
  const cleared = useRef(0)
  const last = useRef(new Map())
  const lastFx = useRef(0)
  const [pct, setPct] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [wand, setWand] = useState(null)
  const brush = S * 0.11

  useEffect(() => {
    if (S <= 0) return
    const cv = canvas.current
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    cv.width = S * dpr
    cv.height = S * dpr
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    paintCover(g, S)
    grid.current = new Uint8Array(G * G)
    cleared.current = 0
    setPct(0)
  }, [S])

  const mark = (x, y) => {
    const cell = S / G
    const rc = brush / 2 / cell
    const gx = x / cell, gy = y / cell
    for (let j = Math.max(0, Math.floor(gy - rc)); j <= Math.min(G - 1, Math.ceil(gy + rc)); j++)
      for (let i = Math.max(0, Math.floor(gx - rc)); i <= Math.min(G - 1, Math.ceil(gx + rc)); i++) {
        if (Math.hypot(i + 0.5 - gx, j + 0.5 - gy) <= rc && !grid.current[j * G + i]) {
          grid.current[j * G + i] = 1
          cleared.current++
        }
      }
  }

  const erase = (x0, y0, x1, y1) => {
    const g = canvas.current.getContext('2d')
    g.globalCompositeOperation = 'destination-out'
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = brush
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x1 + 0.01, y1)
    g.stroke()
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (brush / 4)))
    for (let k = 0; k <= steps; k++) mark(x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps)
    const p = cleared.current / (G * G)
    setPct(p)
    if (p >= GOAL && !revealed) reveal()
  }

  const reveal = () => {
    setRevealed(true)
    setWand(null)
    sfx.snap()
    mascot('happy', 2500)
    const r = canvas.current.getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, { count: 20, spread: r.width * 0.45, size: 28 })
    onWin()
  }

  const pos = (e) => {
    const r = canvas.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S]
  }

  const onDown = (e) => {
    if (revealed) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* sin captura */ }
    const [x, y] = pos(e)
    last.current.set(e.pointerId, [x, y])
    erase(x, y, x, y)
    mascot('wow', 800)
  }
  const onMove = (e) => {
    const prev = last.current.get(e.pointerId)
    if (!prev || revealed) return
    const [x, y] = pos(e)
    erase(prev[0], prev[1], x, y)
    last.current.set(e.pointerId, [x, y])
    setWand({ x: e.clientX, y: e.clientY })
    sfx.sparkle()
    const now = performance.now()
    if (now - lastFx.current > 110) {
      lastFx.current = now
      burst(e.clientX, e.clientY, { count: 3, spread: 34, size: 12 })
    }
  }
  const onUp = (e) => { last.current.delete(e.pointerId); if (!last.current.size) setWand(null) }

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center game-area">
      {S > 0 && (
        <div className="relative rounded-[28px] overflow-hidden border-[6px] border-white toy-shadow" style={{ width: S + 12, height: S + 12 }}>
          <img src={photo.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <motion.canvas
            ref={canvas}
            className="absolute inset-0 w-full h-full"
            style={{ touchAction: 'none', cursor: 'crosshair' }}
            animate={{ opacity: revealed ? 0 : 1, scale: revealed ? 1.1 : 1 }}
            transition={{ duration: 0.7 }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
        </div>
      )}
      {wand && (
        <div className="fixed pointer-events-none z-[70] text-yellow-400 drop-shadow-lg" style={{ left: wand.x + 6, top: wand.y - 46 }}>
          <WandSparkles size={44} strokeWidth={2.4} />
        </div>
      )}
      <Toolbar>
        <div className="flex items-center gap-2 bg-white/70 rounded-full px-3 py-2 toy-shadow-sm">
          <Star className="text-yellow-400" fill="currentColor" size={28} />
          <div className="w-[clamp(90px,28vw,240px)] h-5 rounded-full bg-violet-100 overflow-hidden border-2 border-white">
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,#fde047,#f472b6,#a78bfa)' }} animate={{ width: Math.min(100, (pct / GOAL) * 100) + '%' }} />
          </div>
        </div>
      </Toolbar>
    </div>
  )
}

export default function Scratch({ photo, onWin }) {
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <RoundBtn label="Otra vez" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={seed} photo={photo} onWin={onWin} />
    </>
  )
}
