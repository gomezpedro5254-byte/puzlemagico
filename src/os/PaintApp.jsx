import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eraser, PaintBucket, Paintbrush, Rainbow, Save, Sticker, Trash2, Undo2 } from 'lucide-react'
import { RoundBtn } from '../components/ui'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { floodFill } from '../lib/flood'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useSize } from '../lib/store'
import { STAMPS, svgImage } from '../apps/fishParts'

const N = 800 // lienzo cuadrado: así el dibujo después sirve tal cual para el puzle
const COLORS = ['#ef4444', '#f97316', '#facc15', '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f9a8d4', '#a16207', '#1e1b4b']
const SIZES = [8, 20, 40]
const TOOLS = [
  { id: 'brush', icon: Paintbrush },
  { id: 'rainbow', icon: Rainbow },
  { id: 'bucket', icon: PaintBucket },
  { id: 'stamp', icon: Sticker },
  { id: 'eraser', icon: Eraser },
]

/** Paint de juguete: pincel, arcoíris, balde, calcomanías, goma, deshacer y guardar. */
export default function PaintApp({ onSave }) {
  const t = useT()
  const cv = useRef(null)
  const [areaRef, area] = useSize()
  const [tool, setTool] = useState('brush')
  const [color, setColor] = useState(COLORS[7])
  const [size, setSize] = useState(1)
  const [stamp, setStamp] = useState(STAMPS[18])
  const [stampsOpen, setStampsOpen] = useState(false)
  const [sure, setSure] = useState(false)
  const [canUndo, setCanUndo] = useState(false)
  const hist = useRef([])
  const line = useRef(null)
  const hue = useRef(0)

  const ctx = () => cv.current.getContext('2d', { willReadFrequently: true })
  useEffect(() => {
    const c = ctx()
    c.fillStyle = '#fff'
    c.fillRect(0, 0, N, N)
  }, [])

  const land = area.w > area.h * 1.15
  const side = Math.max(120, land ? Math.min(area.h - 16, area.w - 220) : Math.min(area.w - 16, area.h - 230))

  const snapshot = () => {
    hist.current.push(ctx().getImageData(0, 0, N, N))
    if (hist.current.length > 15) hist.current.shift()
    setCanUndo(true)
  }
  const undo = () => {
    const img = hist.current.pop()
    if (img) ctx().putImageData(img, 0, 0)
    setCanUndo(hist.current.length > 0)
    sfx.slide()
  }
  const clear = () => {
    if (!sure) { setSure(true); setTimeout(() => setSure(false), 2500); sfx.boing(); return }
    setSure(false)
    snapshot()
    const c = ctx(); c.fillStyle = '#fff'; c.fillRect(0, 0, N, N)
    sfx.puff()
  }
  const save = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    cv.current.toBlob(async (blob) => {
      if (!blob) return
      try { await onSave?.(blob) } catch { /* */ }
      sfx.win(); mascot('happy')
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 24 })
      say(t('s_saved'))
    }, 'image/png')
  }

  const pos = (e) => {
    const r = cv.current.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * N, y: ((e.clientY - r.top) / r.height) * N }
  }
  const strokeColor = () => {
    if (tool === 'eraser') return '#ffffff'
    if (tool === 'rainbow') { hue.current = (hue.current + 6) % 360; return `hsl(${hue.current} 90% 55%)` }
    return color
  }
  const down = async (e) => {
    if (line.current) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ }
    const p = pos(e)
    if (tool === 'bucket') {
      snapshot()
      const res = floodFill(ctx(), Math.round(Math.max(0, Math.min(N - 1, p.x))), Math.round(Math.max(0, Math.min(N - 1, p.y))), color, N, N, { leak: false })
      if (res === 'ok') { sfx.bloop(); burst(e.clientX, e.clientY, { count: 8 }) } else { hist.current.pop(); setCanUndo(hist.current.length > 0) }
      return
    }
    if (tool === 'stamp') {
      snapshot()
      const img = await svgImage(stamp.svg(color))
      if (!img) return
      const w = stamp.w * [1.2, 2, 3.2][size]
      const h = w * (img.height / img.width || 1)
      ctx().drawImage(img, p.x - w / 2, p.y - h / 2, w, h)
      sfx.stamp(); burst(e.clientX, e.clientY, { count: 6 })
      return
    }
    snapshot()
    line.current = { id: e.pointerId, x: p.x, y: p.y }
    const c = ctx()
    c.fillStyle = strokeColor()
    c.beginPath(); c.arc(p.x, p.y, SIZES[size] / 2, 0, Math.PI * 2); c.fill()
    sfx.crayon()
  }
  const move = (e) => {
    const l = line.current
    if (!l || l.id !== e.pointerId) return
    const p = pos(e)
    const c = ctx()
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = SIZES[size] * (tool === 'eraser' ? 1.6 : 1)
    c.strokeStyle = strokeColor()
    c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(p.x, p.y); c.stroke()
    l.x = p.x; l.y = p.y
  }
  const up = (e) => { if (line.current?.id === e.pointerId) line.current = null }

  const pickTool = (id) => {
    sfx.pick()
    setTool(id)
    setStampsOpen(id === 'stamp' ? (tool === 'stamp' ? !stampsOpen : true) : false)
  }

  const toolBar = (
    <div className={`flex ${land ? 'flex-col' : 'flex-row flex-wrap justify-center'} items-center gap-2 bg-white/70 rounded-[28px] p-2 toy-shadow-sm`}>
      {TOOLS.map((tl) => (
        <RoundBtn key={tl.id} silent label={tl.id} size={52} active={tool === tl.id} onClick={() => pickTool(tl.id)} color={tool === tl.id ? (tl.id === 'rainbow' ? 'linear-gradient(135deg,#ef4444,#facc15,#22c55e,#3b82f6,#a855f7)' : color) : '#a78bfa'}>
          {tl.id === 'stamp' ? <img src={stamp.svg(color)} alt="" className="w-8 h-8 object-contain" draggable={false} /> : <tl.icon size={26} strokeWidth={2.6} />}
        </RoundBtn>
      ))}
      <div className={`${land ? 'h-px w-8' : 'w-px h-8'} bg-violet-300`} />
      {SIZES.map((s, i) => (
        <button key={s} aria-label={'size ' + i} onClick={() => { sfx.tick(); setSize(i) }} className={`w-11 h-11 rounded-full flex items-center justify-center border-4 ${size === i ? 'border-yellow-300 bg-white' : 'border-transparent bg-white/60'}`}>
          <span className="rounded-full block" style={{ width: 6 + i * 9, height: 6 + i * 9, background: tool === 'eraser' ? '#94a3b8' : color }} />
        </button>
      ))}
    </div>
  )
  const actionBar = (
    <div className={`flex ${land ? 'flex-col' : 'flex-row'} items-center gap-2`}>
      <RoundBtn label="undo" size={52} color={canUndo ? '#f59e0b' : '#cbd5e1'} onClick={() => canUndo && undo()}><Undo2 size={26} strokeWidth={2.8} /></RoundBtn>
      <motion.div animate={sure ? { scale: [1, 1.15, 1] } : {}} transition={{ repeat: sure ? Infinity : 0, duration: 0.6 }}>
        <RoundBtn label="clear" size={52} color={sure ? '#dc2626' : '#fb7185'} onClick={clear}><Trash2 size={26} strokeWidth={2.6} /></RoundBtn>
      </motion.div>
      <RoundBtn label="save" size={60} color="#22c55e" onClick={save}><Save size={30} strokeWidth={2.6} /></RoundBtn>
    </div>
  )
  const colorBar = (
    <div className={`grid gap-1.5 bg-white/70 rounded-[28px] p-2 toy-shadow-sm ${land ? 'grid-cols-2' : 'grid-flow-col grid-rows-2'}`}>
      {COLORS.map((c) => (
        <motion.button key={c} aria-label={c} whileTap={{ scale: 0.8 }} onClick={() => { sfx.pick(); setColor(c); if (tool === 'eraser' || tool === 'rainbow') setTool('brush') }}
          className={`w-10 h-10 rounded-full border-4 ${color === c && tool !== 'eraser' && tool !== 'rainbow' ? 'border-yellow-300 scale-110' : 'border-white'}`} style={{ background: c }} />
      ))}
    </div>
  )

  return (
    <div ref={areaRef} className="absolute inset-0 flex items-center justify-center gap-3 p-2" style={{ background: 'linear-gradient(135deg,#fff7ed,#fce7f3)', flexDirection: land ? 'row' : 'column' }}>
      <div className={`flex ${land ? 'flex-col' : 'flex-row'} items-center gap-3`}>{toolBar}</div>
      <div className="relative shrink-0">
        <canvas
          ref={cv}
          width={N}
          height={N}
          className="block rounded-3xl border-[6px] border-white toy-shadow bg-white"
          style={{ width: side, height: side, touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
        <AnimatePresence>
          {stampsOpen && (
            <motion.div
              className="absolute inset-x-2 top-2 z-10 bg-white/95 rounded-3xl p-2 toy-shadow grid gap-1.5 max-h-[70%] overflow-y-auto no-scrollbar"
              style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(54px,1fr))', touchAction: 'pan-y' }}
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            >
              {STAMPS.map((s) => (
                <button key={s.id} onClick={() => { sfx.pick(); setStamp(s); setStampsOpen(false) }} className={`aspect-square rounded-2xl p-1.5 border-4 ${stamp.id === s.id ? 'border-yellow-300 bg-yellow-50' : 'border-transparent bg-violet-50'}`}>
                  <img src={s.svg(color)} alt="" className="w-full h-full object-contain" draggable={false} />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className={`flex ${land ? 'flex-col' : 'flex-row flex-wrap justify-center'} items-center gap-3`}>
        {colorBar}
        {actionBar}
      </div>
    </div>
  )
}
