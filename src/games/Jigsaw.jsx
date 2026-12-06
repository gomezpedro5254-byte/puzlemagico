import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, motionValue } from 'framer-motion'
import { Eye, EyeOff, Shuffle } from 'lucide-react'
import { GridGlyph, OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { shuffle, useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const OPTIONS = [
  [2, 2], [3, 2], [3, 3], [4, 4], [6, 4], [8, 4], [8, 6], [10, 10],
].map(([c, r]) => ({ value: c * r, c, r, label: String(c * r), glyph: c * r <= 16 ? <GridGlyph c={c} r={r} size={20} color="currentColor" /> : null }))

// ---------- Forma clásica de pieza (pestañas y huecos) ----------
function edge(p, x0, y0, x1, y1, s, t) {
  if (!s) { p.lineTo(x1, y1); return }
  const L = Math.hypot(x1 - x0, y1 - y0)
  const ux = (x1 - x0) / L, uy = (y1 - y0) / L
  const nx = uy, ny = -ux // normal hacia afuera (recorrido en sentido horario)
  const P = (a, d) => [x0 + ux * (L / 2 + (a - 0.5) * t) + nx * d * t * s, y0 + uy * (L / 2 + (a - 0.5) * t) + ny * d * t * s]
  p.lineTo(...P(0.34, 0))
  p.bezierCurveTo(...P(0.40, 0), ...P(0.43, 0.07), ...P(0.39, 0.12))
  p.bezierCurveTo(...P(0.32, 0.21), ...P(0.39, 0.31), ...P(0.50, 0.31))
  p.bezierCurveTo(...P(0.61, 0.31), ...P(0.68, 0.21), ...P(0.61, 0.12))
  p.bezierCurveTo(...P(0.57, 0.07), ...P(0.60, 0), ...P(0.66, 0))
  p.lineTo(x1, y1)
}
function piecePath(w, h, m, tabs, t, ox = 0, oy = 0) {
  const p = new Path2D()
  const x = m + ox, y = m + oy
  p.moveTo(x, y)
  edge(p, x, y, x + w, y, tabs.top, t)
  edge(p, x + w, y, x + w, y + h, tabs.right, t)
  edge(p, x + w, y + h, x, y + h, tabs.bottom, t)
  edge(p, x, y + h, x, y, tabs.left, t)
  p.closePath()
  return p
}
function makeEdges(c, r) {
  const rs = () => (Math.random() < 0.5 ? 1 : -1)
  return {
    h: Array.from({ length: r - 1 }, () => Array.from({ length: c }, rs)),
    v: Array.from({ length: r }, () => Array.from({ length: c - 1 }, rs)),
  }
}
const tabsFor = (e, c, r, col, row) => ({
  top: row === 0 ? 0 : -e.h[row - 1][col],
  bottom: row === r - 1 ? 0 : e.h[row][col],
  left: col === 0 ? 0 : -e.v[row][col - 1],
  right: col === c - 1 ? 0 : e.v[row][col],
})

function computeLayout(w, h) {
  if (!w || !h) return null
  const land = w >= h * 1.05
  if (land) {
    const B = Math.floor(Math.min(h - 24, w * 0.56))
    const bx = Math.max(12, Math.floor((w * 0.58 - B) / 2)), by = Math.floor((h - B) / 2)
    return { B, bx, by, tray: { x: bx + B + 14, y: 8, w: w - (bx + B + 14) - 8, h: h - 16 } }
  }
  const B = Math.floor(Math.min(w - 24, h * 0.56))
  const bx = Math.floor((w - B) / 2), by = 10
  return { B, bx, by, tray: { x: 8, y: by + B + 14, w: w - 16, h: h - (by + B + 14) - 8 } }
}

let hitCtx
const getHitCtx = () => (hitCtx ||= document.createElement('canvas').getContext('2d'))

function PieceCanvas({ p, img, B, placed }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.ceil(p.W * dpr)
    cv.height = Math.ceil(p.H * dpr)
    const g = cv.getContext('2d')
    g.scale(dpr, dpr)
    g.save()
    g.clip(p.path)
    g.drawImage(img, p.m - p.col * p.pw, p.m - p.row * p.ph, B, B)
    // brillo sutil arriba-izquierda para efecto "juguete"
    const grd = g.createLinearGradient(0, 0, p.W, p.H)
    grd.addColorStop(0, 'rgba(255,255,255,0.18)')
    grd.addColorStop(0.5, 'rgba(255,255,255,0)')
    grd.addColorStop(1, 'rgba(0,0,0,0.12)')
    g.fillStyle = grd
    g.fillRect(0, 0, p.W, p.H)
    g.restore()
    g.lineJoin = 'round'
    g.lineWidth = 2.5
    g.strokeStyle = 'rgba(255,255,255,0.85)'
    g.stroke(p.path)
    g.lineWidth = 1
    g.strokeStyle = 'rgba(60,30,100,0.35)'
    g.stroke(p.path)
  }, [p, img, B])
  return (
    <motion.canvas
      ref={ref}
      className="absolute left-0 top-0 pointer-events-none"
      style={{
        x: p.x, y: p.y, zIndex: p.z, scale: p.s, width: p.W, height: p.H,
        filter: placed ? 'none' : 'drop-shadow(0 4px 5px rgba(60,20,110,.35))',
      }}
    />
  )
}

function Board({ photo, c, r, guide, onWin }) {
  const [ref, size] = useSize()
  const L = useMemo(() => computeLayout(size.w, size.h), [size.w, size.h])
  const edges = useMemo(() => makeEdges(c, r), [c, r])
  const [placed, setPlaced] = useState(() => new Set())
  const placedRef = useRef(placed)
  placedRef.current = placed
  const zc = useRef(10)
  const drags = useRef(new Map())
  const won = useRef(false)

  const pieces = useMemo(() => {
    if (!L) return []
    const { B, bx, by, tray } = L
    const pw = B / c, ph = B / r, t = Math.min(pw, ph), m = Math.ceil(t * 0.34)
    const n = c * r
    const cc = Math.max(1, Math.round(Math.sqrt((n * tray.w) / Math.max(1, tray.h))))
    const rr = Math.ceil(n / cc)
    const slots = shuffle(Array.from({ length: n }, (_, i) => i))
    const list = []
    for (let row = 0; row < r; row++) for (let col = 0; col < c; col++) {
      const i = row * c + col
      const tabs = tabsFor(edges, c, r, col, row)
      const W = pw + 2 * m, H = ph + 2 * m
      const tx = bx + col * pw - m, ty = by + row * ph - m
      const slot = slots[i]
      const cx = tray.x + ((slot % cc) + 0.5) * (tray.w / cc) + (Math.random() - 0.5) * (tray.w / cc) * 0.4
      const cy = tray.y + (Math.floor(slot / cc) + 0.5) * (tray.h / rr) + (Math.random() - 0.5) * (tray.h / rr) * 0.4
      const sx = Math.min(Math.max(cx - W / 2, 0), Math.max(0, size.w - W))
      const sy = Math.min(Math.max(cy - H / 2, 0), Math.max(0, size.h - H))
      const isPlaced = placedRef.current.has(i)
      list.push({
        i, col, row, tabs, pw, ph, m, t, W, H, tx, ty,
        path: piecePath(pw, ph, m, tabs, t),
        x: motionValue(isPlaced ? tx : sx),
        y: motionValue(isPlaced ? ty : sy),
        z: motionValue(isPlaced ? 1 : 10 + slot),
        s: motionValue(1),
      })
    }
    return list
  }, [L, c, r, edges, size.w, size.h])

  const outlines = useRef(null)
  useEffect(() => {
    const cv = outlines.current
    if (!cv || !L) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = L.B * dpr
    cv.height = L.B * dpr
    const g = cv.getContext('2d')
    g.scale(dpr, dpr)
    g.strokeStyle = 'rgba(139,92,246,0.35)'
    g.lineWidth = 2
    g.setLineDash([6, 5])
    pieces.forEach((p) => g.stroke(piecePath(p.pw, p.ph, p.m, p.tabs, p.t, p.col * p.pw - p.m, p.row * p.ph - p.m)))
  }, [pieces, L])

  const local = (e) => {
    const rect = ref.current.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top, rect]
  }

  const onDown = (e) => {
    const [px, py] = local(e)
    const ctx = getHitCtx()
    const cand = pieces
      .filter((p) => !placedRef.current.has(p.i) && ![...drags.current.values()].some((d) => d.p === p))
      .sort((a, b) => b.z.get() - a.z.get())
    let hit = null
    for (const p of cand) {
      const lx = px - p.x.get(), ly = py - p.y.get()
      if (lx < 0 || ly < 0 || lx > p.W || ly > p.H) continue
      if (ctx.isPointInPath(p.path, lx, ly)) { hit = p; break }
    }
    if (!hit) {
      // tolerancia para dedos pequeños: la pieza más cercana a menos de media pieza
      let best = Infinity
      for (const p of cand) {
        const d = Math.hypot(px - (p.x.get() + p.W / 2), py - (p.y.get() + p.H / 2))
        if (d < Math.min(p.pw, p.ph) * 0.6 && d < best) { best = d; hit = p }
      }
    }
    if (!hit) return
    try { ref.current.setPointerCapture(e.pointerId) } catch { /* sin captura */ }
    drags.current.set(e.pointerId, { p: hit, ox: px - hit.x.get(), oy: py - hit.y.get() })
    hit.z.set(++zc.current)
    animate(hit.s, 1.08, { type: 'spring', stiffness: 500, damping: 20 })
    sfx.pick()
    mascot('grab', 900)
  }

  const onMove = (e) => {
    const d = drags.current.get(e.pointerId)
    if (!d) return
    const [px, py] = local(e)
    const { p } = d
    p.x.set(Math.min(Math.max(px - d.ox, -p.W / 2), size.w - p.W / 2))
    p.y.set(Math.min(Math.max(py - d.oy, -p.H / 2), size.h - p.H / 2))
  }

  const onUp = (e) => {
    const d = drags.current.get(e.pointerId)
    if (!d) return
    drags.current.delete(e.pointerId)
    const { p } = d
    const dist = Math.hypot(p.x.get() - p.tx, p.y.get() - p.ty)
    animate(p.s, 1, { type: 'spring', stiffness: 500, damping: 20 })
    if (dist < Math.max(22, p.t * 0.42)) {
      animate(p.x, p.tx, { type: 'spring', stiffness: 520, damping: 14 })
      animate(p.y, p.ty, { type: 'spring', stiffness: 520, damping: 14 })
      p.z.set(1 + (p.i % 5))
      const next = new Set(placedRef.current)
      next.add(p.i)
      placedRef.current = next
      setPlaced(next)
      sfx.snap()
      mascot('happy')
      const rect = ref.current.getBoundingClientRect()
      burst(rect.left + p.tx + p.W / 2, rect.top + p.ty + p.H / 2, { count: 10, spread: Math.max(50, p.t * 0.9) })
      if (next.size === pieces.length && !won.current) { won.current = true; onWin() }
    } else {
      sfx.drop()
    }
  }

  return (
    <div
      ref={ref}
      className="absolute inset-0 overflow-hidden game-area"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {L && (
        <div className="absolute rounded-xl bg-white/70 toy-shadow" style={{ left: L.bx - 6, top: L.by - 6, width: L.B + 12, height: L.B + 12, border: '4px solid white' }}>
          <motion.img
            src={photo.url}
            alt=""
            className="absolute rounded-md"
            style={{ left: 2, top: 2, width: L.B, height: L.B }}
            animate={{ opacity: guide ? 0.28 : 0 }}
          />
          <canvas ref={outlines} className="absolute" style={{ left: 2, top: 2, width: L.B, height: L.B }} />
        </div>
      )}
      {L && pieces.map((p) => <PieceCanvas key={p.i + '-' + L.B} p={p} img={photo.img} B={L.B} placed={placed.has(p.i)} />)}
    </div>
  )
}

export default function Jigsaw({ photo, onWin }) {
  const [n, setN] = useSetting('jigsaw.n', 4)
  const [guide, setGuide] = useSetting('jigsaw.guide', true)
  const [seed, setSeed] = useState(0)
  const opt = OPTIONS.find((o) => o.value === n) || OPTIONS[0]
  return (
    <>
      <Toolbar>
        <OptionPicker options={OPTIONS} value={opt.value} onChange={(v) => { setN(v); mascot('wow') }} color="#ec4899" />
        <RoundBtn label="Imagen guía" onClick={() => setGuide(!guide)} color={guide ? '#f59e0b' : '#94a3b8'} size={52}>
          {guide ? <Eye size={26} strokeWidth={2.6} /> : <EyeOff size={26} strokeWidth={2.6} />}
        </RoundBtn>
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={opt.value + '-' + seed} photo={photo} c={opt.c} r={opt.r} guide={guide} onWin={onWin} />
    </>
  )
}
