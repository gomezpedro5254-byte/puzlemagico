import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Eraser, PaintBucket, Paintbrush, Shapes, Sticker, Undo2, X } from 'lucide-react'
import { RoundBtn } from '../components/ui'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { useSize } from '../lib/store'
import { FISH_SHAPES, FOOD_SHAPES, STAMPS, svgImage } from './fishParts'

const CW = 720, CH = 480
const COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#a16207', '#1e1b4b', '#ffffff']

/** Relleno con balde: si la pintura "se escapa" hasta el borde, no rellena (no hay figura cerrada). */
function floodFill(ctx, x, y, hex) {
  const img = ctx.getImageData(0, 0, CW, CH)
  const d = img.data
  const i0 = (y * CW + x) * 4
  const t = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]]
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]
  if (Math.abs(t[0] - c[0]) + Math.abs(t[1] - c[1]) + Math.abs(t[2] - c[2]) < 10 && t[3] > 250) return 'same'
  const same = (p) => {
    const a = d[p + 3]
    if (t[3] < 40) return a < 90
    return a > 40 && Math.abs(d[p] - t[0]) + Math.abs(d[p + 1] - t[1]) + Math.abs(d[p + 2] - t[2]) < 90
  }
  const seen = new Uint8Array(CW * CH)
  const stack = [x, y]
  const fill = []
  while (stack.length) {
    const py = stack.pop(), px = stack.pop()
    const k = py * CW + px
    if (seen[k]) continue
    seen[k] = 1
    if (!same(k * 4)) continue
    if (px === 0 || py === 0 || px === CW - 1 || py === CH - 1) return 'leak'
    fill.push(k)
    stack.push(px + 1, py, px - 1, py, px, py + 1, px, py - 1)
  }
  const done = new Uint8Array(CW * CH)
  for (const k of fill) { const p = k * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; done[k] = 1 }
  // engorda el borde 2 píxeles: tapa el borde semitransparente del trazo para que no quede una línea clara
  let edge = fill
  for (let pass = 0; pass < 2; pass++) {
    const next = []
    for (const k of edge) {
      for (const nk of [k + 1, k - 1, k + CW, k - CW]) {
        if (nk < 0 || nk >= CW * CH || done[nk]) continue
        const p = nk * 4
        if (d[p + 3] < 250) {
          const a = d[p + 3] / 255
          d[p] = Math.round(d[p] * a + c[0] * (1 - a)); d[p + 1] = Math.round(d[p + 1] * a + c[1] * (1 - a)); d[p + 2] = Math.round(d[p + 2] * a + c[2] * (1 - a)); d[p + 3] = 255
          done[nk] = 1; next.push(nk)
        }
      }
    }
    edge = next
  }
  ctx.putImageData(img, 0, 0)
  return 'ok'
}


/** Pizarrón para dibujar un pez (o su comida): lápiz, balde, partes listas y formas. */
export default function DrawFish({ onCancel, onDone, mode = 'fish' }) {
  const food = mode === 'food'
  const cvRef = useRef(null)
  const [areaRef, area] = useSize()
  const [color, setColor] = useState(food ? COLORS[8] : COLORS[1])
  const [tool, setTool] = useState('shape')
  const [big, setBig] = useState(true)
  const [stamp, setStamp] = useState(STAMPS[0])
  const history = useRef([])
  const [canUndo, setCanUndo] = useState(false)
  const stroke = useRef(null)
  const shapes = food ? FOOD_SHAPES : FISH_SHAPES

  useEffect(() => {
    const ctx = cvRef.current.getContext('2d', { willReadFrequently: true })
    ctx.lineCap = ctx.lineJoin = 'round'
  }, [])

  const ctx = () => cvRef.current.getContext('2d', { willReadFrequently: true })
  const snapshot = () => {
    history.current.push(ctx().getImageData(0, 0, CW, CH))
    if (history.current.length > 15) history.current.shift()
    setCanUndo(true)
  }
  const undo = () => {
    const h = history.current.pop()
    if (h) ctx().putImageData(h, 0, 0)
    setCanUndo(history.current.length > 0)
  }
  const pos = (e) => {
    const r = cvRef.current.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * CW, y: ((e.clientY - r.top) / r.height) * CH }
  }

  const placeShape = async (s, e) => {
    const img = await svgImage(s.svg(color))
    if (!img) return
    snapshot()
    const c = ctx()
    c.globalCompositeOperation = 'source-over'
    const k = Math.min((CW * (food ? 0.5 : 0.8)) / img.width, (CH * (food ? 0.6 : 0.82)) / img.height)
    const w = img.width * k, h = img.height * k
    c.drawImage(img, (CW - w) / 2, (CH - h) / 2, w, h)
    sfx.magic()
    if (e) burst(e.clientX, e.clientY, { count: 8 })
    setTool('stamp')
  }

  const placeStamp = async (p, e) => {
    const img = await svgImage(stamp.svg(color))
    if (!img) return
    snapshot()
    const c = ctx()
    c.globalCompositeOperation = 'source-over'
    const w = stamp.w * (big ? 1.45 : 1), h = (w * img.height) / img.width
    c.drawImage(img, p.x - w / 2, p.y - h / 2, w, h)
    sfx.stamp()
    burst(e.clientX, e.clientY, { count: 5, kind: 'dot', size: 14 })
  }

  const onDown = (e) => {
    const p = pos(e)
    const c = ctx()
    if (tool === 'bucket') {
      snapshot()
      const res = floodFill(c, Math.round(Math.max(0, Math.min(CW - 1, p.x))), Math.round(Math.max(0, Math.min(CH - 1, p.y))), color)
      if (res === 'ok') { sfx.stamp(); burst(e.clientX, e.clientY, { count: 8, kind: 'dot' }) }
      else { history.current.pop(); setCanUndo(history.current.length > 0); if (res === 'leak') { sfx.wrong(); mascot('think', 2000) } }
      return
    }
    if (tool === 'stamp') { placeStamp(p, e); return }
    if (tool === 'shape') { setTool('brush') }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* puntero sintético */ }
    snapshot()
    stroke.current = { id: e.pointerId, x: p.x, y: p.y }
    const erase = tool === 'eraser'
    c.globalCompositeOperation = erase ? 'destination-out' : 'source-over'
    c.strokeStyle = color
    c.fillStyle = color
    c.lineWidth = (big ? 26 : 12) * (erase ? 1.6 : 1)
    c.beginPath(); c.arc(p.x, p.y, c.lineWidth / 2, 0, 7); c.fill()
  }
  const onMove = (e) => {
    const s = stroke.current
    if (!s || s.id !== e.pointerId) return
    const p = pos(e)
    const c = ctx()
    c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(p.x, p.y); c.stroke()
    s.x = p.x; s.y = p.y
    sfx.crayon()
  }
  const onUp = (e) => { if (stroke.current?.id === e.pointerId) stroke.current = null }

  const finish = (e) => {
    const c = ctx()
    const d = c.getImageData(0, 0, CW, CH).data
    let x0 = CW, y0 = CH, x1 = -1, y1 = -1
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      if (d[(y * CW + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    }
    if (x1 < 0 || (x1 - x0 < 20 && y1 - y0 < 20)) { sfx.wrong(); mascot('think', 2000); return }
    const pad = 4
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(CW - 1, x1 + pad); y1 = Math.min(CH - 1, y1 + pad)
    const w = x1 - x0 + 1, h = y1 - y0 + 1
    const k = Math.min(1, (food ? 120 : 220) / Math.max(w, h))
    const out = document.createElement('canvas')
    out.width = Math.round(w * k); out.height = Math.round(h * k)
    out.getContext('2d').drawImage(cvRef.current, x0, y0, w, h, 0, 0, out.width, out.height)
    sfx.snap()
    burst(e.clientX, e.clientY, { count: 14 })
    onDone(out.toDataURL('image/png'))
  }

  // tamaño del pizarrón (3:2) dentro del espacio disponible
  const bw = Math.max(0, Math.min(area.w, area.h * 1.5))
  const tools = [
    { id: 'shape', icon: Shapes, label: 'Formas' },
    { id: 'stamp', icon: Sticker, label: 'Partes' },
    { id: 'brush', icon: Paintbrush, label: 'Pincel' },
    { id: 'bucket', icon: PaintBucket, label: 'Balde' },
    { id: 'eraser', icon: Eraser, label: 'Goma' },
  ]
  const tray = tool === 'shape' ? shapes : tool === 'stamp' ? STAMPS : null
  const pill = 'clamp(48px,8.5vmin,64px)'

  return (
    <motion.div className="fixed inset-0 z-[80] app-bg flex flex-col" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 220, damping: 26 }}>
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px] overflow-x-auto no-scrollbar" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Cancelar" onClick={onCancel} color="linear-gradient(145deg,#cbd5e1,#64748b)" size={52}><X size={28} strokeWidth={3} /></RoundBtn>
        <RoundBtn label="Deshacer" onClick={undo} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={52} style={{ opacity: canUndo ? 1 : 0.4, width: 52, height: 52 }}><Undo2 size={26} strokeWidth={3} /></RoundBtn>
        <div className="flex-1" />
        {tools.map((t) => (
          <RoundBtn key={t.id} label={t.label} active={tool === t.id} onClick={() => setTool(t.id)} color={tool === t.id ? 'linear-gradient(145deg,#fb7185,#ec4899)' : 'linear-gradient(145deg,#93c5fd,#3b82f6)'} size={52}>
            <t.icon size={26} strokeWidth={2.6} />
          </RoundBtn>
        ))}
        <RoundBtn label="Tamaño" onClick={() => setBig(!big)} color="linear-gradient(145deg,#fde68a,#f59e0b)" size={52}>
          <span className="rounded-full bg-white" style={{ width: big ? 24 : 11, height: big ? 24 : 11 }} />
        </RoundBtn>
        <div className="flex-1" />
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
          <RoundBtn label={food ? '¡Listo! A comer' : '¡Listo! A nadar'} onClick={finish} color="linear-gradient(145deg,#4ade80,#16a34a)" size={60} silent><Check size={34} strokeWidth={3.4} /></RoundBtn>
        </motion.div>
      </div>

      <div ref={areaRef} className="flex-1 min-h-0 mx-3 flex items-center justify-center">
        <div className="relative rounded-[28px] overflow-hidden border-[6px] border-white toy-shadow" style={{ width: bw, height: bw / 1.5, background: food ? 'radial-gradient(circle at 50% 40%,#fffbeb,#fde68a)' : 'radial-gradient(circle at 50% 40%,#f0f9ff,#bae6fd)' }}>
          <canvas
            ref={cvRef}
            width={CW}
            height={CH}
            className="absolute inset-0 w-full h-full game-area"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
        </div>
      </div>

      {tray && (
        <div className="shrink-0 mt-2 self-center overflow-x-auto no-scrollbar" style={{ touchAction: 'pan-x', maxWidth: 'calc(100% - 2 * clamp(70px,12vmin,100px))' }}>
          <div className="flex gap-2 px-3 py-1 w-max mx-auto bg-white/60 rounded-full">
            {tray.map((s) => {
              const on = tool === 'stamp' && stamp.id === s.id
              return (
                <motion.button
                  key={s.id}
                  aria-label={tool === 'shape' ? 'Forma' : 'Parte'}
                  whileTap={{ scale: 0.85 }}
                  animate={{ scale: on ? 1.12 : 1 }}
                  onClick={(e) => { if (tool === 'shape') placeShape(s, e); else { setStamp(s); sfx.tick() } }}
                  className="shrink-0 rounded-2xl bg-white flex items-center justify-center p-1.5 border-[3px]"
                  style={{ width: pill, height: pill, borderColor: on ? '#fde047' : '#fff' }}
                >
                  <img src={s.svg(color)} alt="" className="max-w-full max-h-full" draggable={false} />
                </motion.button>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center gap-2 p-3 shrink-0 flex-wrap" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingLeft: 'clamp(70px,12vmin,100px)', paddingRight: 'clamp(70px,12vmin,100px)' }}>
        {COLORS.map((c) => (
          <motion.button
            key={c}
            aria-label="Color"
            whileTap={{ scale: 0.8 }}
            animate={{ scale: color === c ? 1.2 : 1, y: color === c ? -4 : 0 }}
            onClick={() => { setColor(c); if (tool === 'eraser') setTool('brush'); sfx.tick() }}
            className="rounded-full border-4 toy-shadow-sm"
            style={{ background: c, width: 'clamp(32px,6vmin,48px)', height: 'clamp(32px,6vmin,48px)', borderColor: color === c ? '#fde047' : '#fff' }}
          />
        ))}
      </div>
    </motion.div>
  )
}
