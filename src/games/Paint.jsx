import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, PaintBucket, Stamp, Trash2, Undo2, WandSparkles } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const R = 768
const PAPER = '#fffdf6'
const COLORS = ['#ef4444', '#fb923c', '#facc15', '#4ade80', '#16a34a', '#38bdf8', '#3b82f6', '#a855f7', '#f472b6', '#92400e', '#1e1b4b', '#ffffff']

// ---------- El dibujo para colorear sale de la foto (detección de bordes) ----------
function boxBlur(src, r) {
  const N = R * R, tmp = new Float32Array(N), out = new Float32Array(N), d = 2 * r + 1
  for (let y = 0; y < R; y++) {
    let s = 0
    for (let x = -r; x <= r; x++) s += src[y * R + Math.min(R - 1, Math.max(0, x))]
    for (let x = 0; x < R; x++) {
      tmp[y * R + x] = s / d
      s += src[y * R + Math.min(R - 1, x + r + 1)] - src[y * R + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < R; x++) {
    let s = 0
    for (let y = -r; y <= r; y++) s += tmp[Math.min(R - 1, Math.max(0, y)) * R + x]
    for (let y = 0; y < R; y++) {
      out[y * R + x] = s / d
      s += tmp[Math.min(R - 1, y + r + 1) * R + x] - tmp[Math.max(0, y - r) * R + x]
    }
  }
  return out
}

function computeLines(img) {
  const c = document.createElement('canvas')
  c.width = c.height = R
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0, R, R)
  let d
  try { d = g.getImageData(0, 0, R, R).data } catch { return null }
  const N = R * R
  let lum = new Float32Array(N)
  for (let i = 0; i < N; i++) lum[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11
  lum = boxBlur(boxBlur(lum, 2), 1)
  const mag = new Float32Array(N)
  for (let y = 1; y < R - 1; y++) for (let x = 1; x < R - 1; x++) {
    const i = y * R + x
    const gx = lum[i - R + 1] + 2 * lum[i + 1] + lum[i + R + 1] - lum[i - R - 1] - 2 * lum[i - 1] - lum[i + R - 1]
    const gy = lum[i + R - 1] + 2 * lum[i + R] + lum[i + R + 1] - lum[i - R - 1] - 2 * lum[i - R] - lum[i - R + 1]
    mag[i] = Math.hypot(gx, gy)
  }
  const sample = []
  for (let k = 0; k < 30000; k++) sample.push(mag[(Math.random() * N) | 0])
  sample.sort((a, b) => a - b)
  const thr = Math.max(40, sample[Math.floor(sample.length * 0.87)])
  const out = g.createImageData(R, R)
  const o = out.data
  const wall = new Uint8Array(N)
  for (let i = 0; i < N; i++) {
    const t = Math.min(1, Math.max(0, (mag[i] - thr * 0.7) / (thr * 0.6)))
    if (t > 0) {
      o[i * 4] = 52; o[i * 4 + 1] = 30; o[i * 4 + 2] = 84
      o[i * 4 + 3] = t * 255
    }
    if (mag[i] > thr * 0.8) wall[i] = 1
  }
  // engrosar un poquito los bordes para que el balde no se "escape"
  const barrier = new Uint8Array(N)
  for (let y = 1; y < R - 1; y++) for (let x = 1; x < R - 1; x++) {
    const i = y * R + x
    if (wall[i] || wall[i - 1] || wall[i + 1] || wall[i - R] || wall[i + R]) barrier[i] = 1
  }
  const lc = document.createElement('canvas')
  lc.width = lc.height = R
  lc.getContext('2d').putImageData(out, 0, 0)
  return { canvas: lc, barrier }
}

// ---------- Texturas tipo crayón ----------
const patternCache = new Map()
function crayonPattern(ctx, color) {
  if (patternCache.has(color)) return ctx.createPattern(patternCache.get(color), 'repeat')
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const g = c.getContext('2d')
  g.fillStyle = color
  g.fillRect(0, 0, 48, 48)
  g.globalCompositeOperation = 'destination-out'
  for (let k = 0; k < 260; k++) {
    g.globalAlpha = 0.15 + Math.random() * 0.6
    g.fillRect(Math.random() * 48, Math.random() * 48, 1 + Math.random() * 2, 1)
  }
  patternCache.set(color, c)
  return ctx.createPattern(c, 'repeat')
}

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function floodFill(ctx, barrier, sx, sy, color) {
  sx = Math.round(sx); sy = Math.round(sy)
  let seed = -1
  for (let rr = 0; rr < 8 && seed < 0; rr++)
    for (let dy = -rr; dy <= rr && seed < 0; dy++) for (let dx = -rr; dx <= rr; dx++) {
      const x = sx + dx, y = sy + dy
      if (x >= 0 && y >= 0 && x < R && y < R && !barrier[y * R + x]) { seed = y * R + x; break }
    }
  if (seed < 0) return false
  const img = ctx.getImageData(0, 0, R, R)
  const d = img.data
  const [r, g, b] = hexToRgb(color)
  const seen = new Uint8Array(R * R)
  const stack = [seed]
  seen[seed] = 1
  while (stack.length) {
    const i = stack.pop()
    const j = (Math.random() * 14 - 7) | 0 // granito de crayón
    d[i * 4] = Math.min(255, Math.max(0, r + j)); d[i * 4 + 1] = Math.min(255, Math.max(0, g + j)); d[i * 4 + 2] = Math.min(255, Math.max(0, b + j)); d[i * 4 + 3] = 255
    const x = i % R
    const n = [x > 0 ? i - 1 : -1, x < R - 1 ? i + 1 : -1, i - R, i + R]
    for (const k of n) if (k >= 0 && k < R * R && !seen[k] && !barrier[k]) { seen[k] = 1; stack.push(k) }
  }
  // pintar también el borde de 1px para que no queden huecos blancos entre color y línea
  for (let i = R; i < R * R - R; i++) {
    if (seen[i] || !barrier[i]) continue
    if (seen[i - 1] || seen[i + 1] || seen[i - R] || seen[i + R]) {
      d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return true
}

function stampShape(g, x, y, s, color, kind) {
  g.save()
  g.translate(x, y)
  g.rotate((Math.random() - 0.5) * 0.8)
  g.beginPath()
  if (kind === 0) {
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? s * 0.45 : s
      const t = -Math.PI / 2 + (i * Math.PI) / 5
      g.lineTo(rr * Math.cos(t), rr * Math.sin(t))
    }
    g.closePath()
  } else if (kind === 1) {
    g.moveTo(0, s * 0.8)
    g.bezierCurveTo(-s * 1.2, 0, -s * 0.6, -s, 0, -s * 0.35)
    g.bezierCurveTo(s * 0.6, -s, s * 1.2, 0, 0, s * 0.8)
  } else {
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * Math.PI * 2
      g.moveTo(Math.cos(t) * s * 0.55 + s * 0.42, Math.sin(t) * s * 0.55)
      g.arc(Math.cos(t) * s * 0.55, Math.sin(t) * s * 0.55, s * 0.42, 0, Math.PI * 2)
    }
  }
  g.fillStyle = color
  g.fill()
  g.lineWidth = s * 0.14
  g.strokeStyle = '#fff'
  g.lineJoin = 'round'
  g.stroke()
  if (kind === 2) {
    g.beginPath(); g.arc(0, 0, s * 0.3, 0, Math.PI * 2); g.fillStyle = '#fde047'; g.fill()
  }
  g.restore()
}

// Manchita de pintura dibujada a mano para la paleta
const SPLAT = 'M50 8c10 0 14 9 22 8s16 6 15 15-4 12 1 19 2 18-8 21-12 4-16 12-20 9-28 4-19-2-23-11 2-14-4-21-8-14 3-22 12-7 18-12 12-14 28-14z'

const TOOLS = [
  { id: 'crayon', label: 'Crayón' },
  { id: 'rainbow', label: 'Arcoíris' },
  { id: 'magic', label: 'Colores mágicos' },
  { id: 'bucket', label: 'Balde' },
  { id: 'stamp', label: 'Sellos' },
]

function ToolIcon({ id }) {
  if (id === 'crayon')
    return (
      <svg viewBox="0 0 40 40" width="30" height="30">
        <g transform="rotate(-40 20 20)">
          <rect x="14" y="4" width="12" height="26" rx="3" fill="#fff" />
          <rect x="14" y="10" width="12" height="4" fill="rgba(0,0,0,.2)" />
          <path d="M14 30 L20 38 L26 30Z" fill="#fff" />
        </g>
      </svg>
    )
  if (id === 'rainbow')
    return (
      <svg viewBox="0 0 40 40" width="32" height="32">
        {['#ef4444', '#facc15', '#4ade80', '#38bdf8'].map((c, i) => (
          <path key={c} d={`M${6 + i * 4} 30 A${14 - i * 4} ${14 - i * 4} 0 0 1 ${34 - i * 4} 30`} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
        ))}
      </svg>
    )
  if (id === 'magic') return <WandSparkles size={28} strokeWidth={2.5} />
  if (id === 'bucket') return <PaintBucket size={28} strokeWidth={2.5} />
  return <Stamp size={28} strokeWidth={2.5} />
}

function Board({ photo, onWin, onSave, tool, color, actions }) {
  const [ref, size] = useSize()
  const paint = useRef(null)
  const lineRef = useRef(null)
  const lines = useMemo(() => computeLines(photo.img), [photo])
  const photoR = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = R
    c.getContext('2d').drawImage(photo.img, 0, 0, R, R)
    return c
  }, [photo])
  const history = useRef([])
  const strokes = useRef(new Map())
  const hue = useRef(0)
  const stampKind = useRef(0)
  const touched = useRef(false)

  const land = size.w >= size.h * 1.1
  const S = Math.floor(land ? Math.min(size.h - 20, size.w - 170) : Math.min(size.w - 20, size.h - 170))

  useEffect(() => {
    const lc = lineRef.current
    lc.width = lc.height = R
    const g = lc.getContext('2d')
    if (lines) g.drawImage(lines.canvas, 0, 0)
    else { g.globalAlpha = 0.35; g.drawImage(photoR, 0, 0) }
    paint.current.width = paint.current.height = R
  }, [lines, photoR])

  const ctx = () => paint.current.getContext('2d', { willReadFrequently: true })
  const snapshot = () => {
    history.current.push(ctx().getImageData(0, 0, R, R))
    if (history.current.length > 6) history.current.shift()
  }

  actions.current = {
    undo: () => {
      const h = history.current.pop()
      if (h) { ctx().putImageData(h, 0, 0); sfx.tap() } else sfx.wrong()
    },
    clear: () => { snapshot(); ctx().clearRect(0, 0, R, R); sfx.flip() },
    done: () => {
      const c = document.createElement('canvas')
      c.width = c.height = R
      const g = c.getContext('2d')
      g.fillStyle = PAPER
      g.fillRect(0, 0, R, R)
      g.drawImage(paint.current, 0, 0)
      g.drawImage(lineRef.current, 0, 0)
      sfx.shutter()
      c.toBlob((blob) => {
        if (!blob) return onWin()
        onSave?.(blob).catch?.(() => {})
        onWin(URL.createObjectURL(blob))
      }, 'image/jpeg', 0.92)
    },
  }

  const toCanvas = (e) => {
    const r = paint.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * R, ((e.clientY - r.top) / r.height) * R]
  }

  const segment = (a, b) => {
    const g = ctx()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const w = R * 0.038
    if (tool === 'rainbow') {
      hue.current = (hue.current + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6) % 360
      g.strokeStyle = `hsl(${hue.current} 90% 60%)`
      g.lineWidth = w * 1.1
    } else if (tool === 'magic') {
      g.strokeStyle = g.createPattern(photoR, 'no-repeat')
      g.lineWidth = w * 1.6
    } else {
      g.strokeStyle = crayonPattern(g, color)
      g.lineWidth = w
    }
    g.beginPath()
    g.moveTo(a[0], a[1])
    g.lineTo(b[0] + 0.01, b[1])
    g.stroke()
    if (tool === 'crayon') {
      g.lineWidth = w * 0.55
      g.beginPath()
      g.moveTo(a[0] + 2, a[1] - 2)
      g.lineTo(b[0] + 2, b[1] - 2)
      g.stroke()
    }
  }

  const onDown = (e) => {
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* nada */ }
    const p = toCanvas(e)
    touched.current = true
    if (tool === 'bucket') {
      snapshot()
      if (lines && floodFill(ctx(), lines.barrier, p[0], p[1], color)) {
        sfx.bloop()
        burst(e.clientX, e.clientY, { count: 6, spread: 40, kind: 'dot', size: 14 })
        mascot('happy', 900)
      } else { history.current.pop(); sfx.tap() }
      return
    }
    if (tool === 'stamp') {
      snapshot()
      stampShape(ctx(), p[0], p[1], R * 0.055, color === '#ffffff' ? '#fde047' : color, stampKind.current)
      stampKind.current = (stampKind.current + 1) % 3
      sfx.stamp()
      return
    }
    if (strokes.current.size === 0) snapshot()
    strokes.current.set(e.pointerId, p)
    segment(p, p)
    mascot('wow', 600)
  }
  const onMove = (e) => {
    const prev = strokes.current.get(e.pointerId)
    if (!prev) return
    const p = toCanvas(e)
    segment(prev, p)
    strokes.current.set(e.pointerId, p)
    if (tool === 'magic' || tool === 'rainbow') sfx.sparkle()
    else sfx.crayon()
  }
  const onUp = (e) => strokes.current.delete(e.pointerId)

  return (
    <div ref={ref} className={`absolute inset-0 flex ${land ? 'flex-row' : 'flex-col'} items-center justify-center gap-3 game-area`}>
      <div
        className="relative rounded-[18px] overflow-hidden toy-shadow shrink-0"
        style={{ width: S, height: S, background: PAPER, border: '6px solid white', backgroundImage: 'radial-gradient(rgba(146,64,14,.05) 1px, transparent 1.5px)', backgroundSize: '7px 7px' }}
      >
        <canvas
          ref={paint}
          className="absolute inset-0 w-full h-full"
          style={{ touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        <canvas ref={lineRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      </div>
      <Palette land={land} S={S} color={color} actions={actions} />
    </div>
  )
}

function Palette({ land, S, color, actions }) {
  const cols = land ? 2 : 6
  const sz = Math.max(38, Math.min(62, (land ? S : S) / (land ? 6.6 : 6.6)))
  return (
    <div className="grid gap-1.5 p-2 rounded-[28px] bg-white/60 toy-shadow-sm" style={{ gridTemplateColumns: `repeat(${cols}, ${sz}px)` }}>
      {COLORS.map((c, i) => {
        const on = c === color
        return (
          <motion.button
            key={c}
            aria-label="Color"
            onClick={() => { sfx.tick(); actions.current.setColor(c) }}
            animate={{ scale: on ? 1.18 : 1, rotate: on ? [0, -8, 8, 0] : 0 }}
            transition={{ duration: 0.35 }}
            whileTap={{ scale: 0.85 }}
            style={{ width: sz, height: sz, touchAction: 'manipulation' }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full" style={{ transform: `rotate(${i * 47}deg)` }}>
              <path d={SPLAT} fill={c} stroke={on ? '#3d2466' : 'rgba(61,36,102,.25)'} strokeWidth={on ? 6 : 3} />
              <ellipse cx="38" cy="36" rx="10" ry="6" fill="#fff" opacity=".45" />
            </svg>
          </motion.button>
        )
      })}
    </div>
  )
}

export default function Paint({ photo, onWin, onSave }) {
  const [tool, setTool] = useState('crayon')
  const [color, setColor] = useState('#ef4444')
  const actions = useRef({})
  actions.current.setColor = (c) => {
    setColor(c)
    if (tool === 'magic' || tool === 'rainbow') setTool('crayon')
  }
  return (
    <>
      <Toolbar>
        <div className="flex items-center gap-1 bg-white/70 rounded-full p-1.5 toy-shadow-sm">
          {TOOLS.map((t) => (
            <motion.button
              key={t.id}
              aria-label={t.label}
              whileTap={{ scale: 0.85 }}
              animate={{ scale: tool === t.id ? 1.1 : 1, y: tool === t.id ? -2 : 0 }}
              onClick={() => { sfx.tap(); setTool(t.id) }}
              className="w-12 h-12 rounded-full flex items-center justify-center text-white"
              style={{
                background: tool === t.id ? (t.id === 'crayon' || t.id === 'bucket' || t.id === 'stamp' ? color === '#ffffff' ? '#cbd5e1' : color : '#a855f7') : '#c4b5fd',
                border: tool === t.id ? '3px solid #fde047' : '3px solid white',
              }}
            >
              <ToolIcon id={t.id} />
            </motion.button>
          ))}
        </div>
        <RoundBtn label="Deshacer" onClick={() => actions.current.undo()} silent color="#60a5fa" size={48}>
          <Undo2 size={24} strokeWidth={2.8} />
        </RoundBtn>
        <RoundBtn label="Borrar todo" onClick={() => actions.current.clear()} silent color="#fb7185" size={48}>
          <Trash2 size={22} strokeWidth={2.6} />
        </RoundBtn>
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <RoundBtn label="Listo" onClick={() => actions.current.done()} silent color="linear-gradient(145deg,#4ade80,#16a34a)" size={56}>
            <Check size={30} strokeWidth={3.2} />
          </RoundBtn>
        </motion.div>
      </Toolbar>
      <Board photo={photo} onWin={onWin} onSave={onSave} tool={tool} color={color} actions={actions} />
    </>
  )
}
