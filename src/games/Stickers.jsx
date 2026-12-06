import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCw, Trash2, X } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { STICKERS } from '../lib/stickers'
import { loadImage } from '../lib/image'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const byKey = Object.fromEntries(STICKERS.map((s) => [s.k, s]))
let uidN = 0

export default function Stickers({ photo, onWin, onSave }) {
  const [ref, size] = useSize()
  const board = useRef(null)
  const [items, setItems] = useState([])
  const [sel, setSel] = useState(null)
  const [ghost, setGhost] = useState(null)
  const gest = useRef({ pointers: new Map(), mode: null })
  const itemsRef = useRef(items)
  itemsRef.current = items

  const land = size.w >= size.h * 1.1
  const cols = land ? 2 : 8
  const rows = Math.ceil(STICKERS.length / cols)
  const trayCell = Math.floor(Math.max(36, Math.min(76, land ? (size.h - 30) / rows : (size.w - 30) / cols)))
  const trayW = land ? cols * trayCell + 24 : 0
  const trayH = land ? 0 : rows * trayCell + 24
  const S = Math.floor(Math.max(120, Math.min(size.w - trayW - 30, size.h - trayH - 30)))

  const patch = (uid, fn) => setItems((l) => l.map((it) => (it.uid === uid ? { ...it, ...fn(it) } : it)))

  // ---------- arrastrar desde la bandeja ----------
  const trayDown = (e, k) => {
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* nada */ }
    setGhost({ k, x: e.clientX, y: e.clientY })
    sfx.pick()
    mascot('wow', 800)
  }
  const trayMove = (e) => ghost && setGhost((g) => g && { ...g, x: e.clientX, y: e.clientY })
  const trayUp = (e) => {
    if (!ghost) return
    const r = board.current?.getBoundingClientRect()
    if (r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
      const uid = ++uidN
      setItems((l) => [...l, { uid, k: ghost.k, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, s: 0.32, r: (Math.random() - 0.5) * 16 }])
      setSel(uid)
      sfx.stamp()
      burst(e.clientX, e.clientY, { count: 8, spread: 60, size: 16 })
      mascot('happy', 1000)
    } else sfx.drop()
    setGhost(null)
  }

  // ---------- mover, girar y agrandar en el tablero ----------
  const boardPoint = (e) => {
    const r = board.current.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, cx: e.clientX, cy: e.clientY }
  }
  const capture = (e) => { try { board.current.setPointerCapture(e.pointerId) } catch { /* nada */ } }

  const stickerDown = (e, it) => {
    e.stopPropagation()
    capture(e)
    setSel(it.uid)
    const g = gest.current
    g.pointers.set(e.pointerId, boardPoint(e))
    // lo traigo al frente
    setItems((l) => [...l.filter((x) => x.uid !== it.uid), it])
    if (g.pointers.size >= 2 && g.mode && g.mode.uid === it.uid) {
      const [a, b] = [...g.pointers.values()]
      g.mode = { type: 'pinch', uid: it.uid, d0: Math.hypot(a.cx - b.cx, a.cy - b.cy), a0: Math.atan2(b.cy - a.cy, b.cx - a.cx), s0: it.s, r0: it.r }
    } else {
      const p = boardPoint(e)
      g.mode = { type: 'move', uid: it.uid, ox: it.x - p.x, oy: it.y - p.y }
      sfx.pick()
    }
  }

  const handleDown = (e, it) => {
    e.stopPropagation()
    capture(e)
    const r = board.current.getBoundingClientRect()
    const cx = r.left + it.x * r.width, cy = r.top + it.y * r.height
    gest.current.pointers.set(e.pointerId, boardPoint(e))
    gest.current.mode = { type: 'handle', uid: it.uid, cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy), a0: Math.atan2(e.clientY - cy, e.clientX - cx), s0: it.s, r0: it.r }
    sfx.tick()
  }

  const boardMove = (e) => {
    const g = gest.current
    if (!g.pointers.has(e.pointerId) || !g.mode) return
    g.pointers.set(e.pointerId, boardPoint(e))
    const m = g.mode
    if (m.type === 'move') {
      const p = boardPoint(e)
      patch(m.uid, () => ({ x: Math.min(1.05, Math.max(-0.05, p.x + m.ox)), y: Math.min(1.05, Math.max(-0.05, p.y + m.oy)) }))
    } else if (m.type === 'pinch' && g.pointers.size >= 2) {
      const [a, b] = [...g.pointers.values()]
      const d = Math.hypot(a.cx - b.cx, a.cy - b.cy), ang = Math.atan2(b.cy - a.cy, b.cx - a.cx)
      patch(m.uid, () => ({ s: Math.min(1.2, Math.max(0.1, (m.s0 * d) / m.d0)), r: m.r0 + ((ang - m.a0) * 180) / Math.PI }))
    } else if (m.type === 'handle') {
      const d = Math.hypot(e.clientX - m.cx, e.clientY - m.cy), ang = Math.atan2(e.clientY - m.cy, e.clientX - m.cx)
      patch(m.uid, () => ({ s: Math.min(1.2, Math.max(0.1, (m.s0 * d) / Math.max(10, m.d0))), r: m.r0 + ((ang - m.a0) * 180) / Math.PI }))
    }
  }
  const boardUp = (e) => {
    const g = gest.current
    g.pointers.delete(e.pointerId)
    if (g.pointers.size === 0) {
      if (g.mode?.type === 'move') sfx.drop()
      g.mode = null
    } else if (g.mode?.type === 'pinch') {
      const [rest] = [...g.pointers.values()]
      const it = itemsRef.current.find((x) => x.uid === g.mode.uid)
      g.mode = it ? { type: 'move', uid: it.uid, ox: it.x - rest.x, oy: it.y - rest.y } : null
    }
  }

  const remove = (e, uid) => {
    e.stopPropagation()
    sfx.pop()
    burst(e.clientX, e.clientY, { count: 8, spread: 50, kind: 'dot', size: 12 })
    setItems((l) => l.filter((x) => x.uid !== uid))
    setSel(null)
  }

  // precargar imágenes para la foto final
  const imgs = useRef({})
  useEffect(() => { STICKERS.forEach((s) => loadImage(s.url).then((i) => { imgs.current[s.k] = i })) }, [])

  const save = () => {
    const R = 1024
    const c = document.createElement('canvas')
    c.width = c.height = R
    const g = c.getContext('2d')
    g.drawImage(photo.img, 0, 0, R, R)
    for (const it of items) {
      const im = imgs.current[it.k]
      if (!im) continue
      const w = it.s * R
      g.save()
      g.translate(it.x * R, it.y * R)
      g.rotate((it.r * Math.PI) / 180)
      g.drawImage(im, -w / 2, -w / 2, w, w)
      g.restore()
    }
    sfx.shutter()
    setSel(null)
    try {
      c.toBlob((blob) => {
        if (!blob) return onWin()
        onSave?.(blob).catch?.(() => {})
        onWin(URL.createObjectURL(blob))
      }, 'image/jpeg', 0.92)
    } catch { onWin() }
  }

  return (
    <div ref={ref} className={`absolute inset-0 flex ${land ? 'flex-row' : 'flex-col'} items-center justify-center gap-3 p-2 game-area`}>
      <Toolbar>
        <RoundBtn label="Quitar todo" onClick={() => { setItems([]); setSel(null); sfx.flip() }} silent color="#fb7185" size={50}>
          <Trash2 size={24} strokeWidth={2.6} />
        </RoundBtn>
        <motion.div animate={items.length ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 1.4, repeat: Infinity }}>
          <RoundBtn label="Guardar foto" onClick={save} silent color={items.length ? 'linear-gradient(145deg,#4ade80,#16a34a)' : '#cbd5e1'} size={58}>
            <Check size={32} strokeWidth={3.2} />
          </RoundBtn>
        </motion.div>
      </Toolbar>

      {size.w > 0 && (
        <div
          ref={board}
          className="relative shrink-0 rounded-[20px]"
          style={{ width: S, height: S, boxShadow: '0 0 0 6px #fff, 0 10px 24px rgba(76,29,149,.2)', touchAction: 'none', background: '#fff' }}
          onPointerDown={() => setSel(null)}
          onPointerMove={boardMove}
          onPointerUp={boardUp}
          onPointerCancel={boardUp}
        >
          <div className="absolute inset-0 overflow-hidden rounded-[18px]">
            <img src={photo.url} alt="" className="w-full h-full object-cover" />
          </div>
          <AnimatePresence>
            {items.map((it) => {
              const w = it.s * S
              const on = sel === it.uid
              return (
                <motion.div
                  key={it.uid}
                  className="absolute"
                  style={{ left: it.x * S - w / 2, top: it.y * S - w / 2, width: w, height: w, rotate: it.r, touchAction: 'none' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 14 }}
                  onPointerDown={(e) => stickerDown(e, it)}
                >
                  <img src={byKey[it.k].url} alt="" className="w-full h-full" style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.25))' }} />
                  {on && (
                    <>
                      <div className="absolute -inset-1 rounded-2xl border-[3px] border-dashed border-white pointer-events-none" style={{ boxShadow: '0 0 0 2px rgba(139,92,246,.6)' }} />
                      <button
                        aria-label="Quitar sticker"
                        className="absolute -left-5 -top-5 w-10 h-10 rounded-full bg-rose-500 border-[3px] border-white text-white flex items-center justify-center toy-shadow-sm"
                        onPointerDown={(e) => remove(e, it.uid)}
                      >
                        <X size={20} strokeWidth={3.5} />
                      </button>
                      <button
                        aria-label="Girar y agrandar"
                        className="absolute -right-5 -bottom-5 w-11 h-11 rounded-full bg-violet-500 border-[3px] border-white text-white flex items-center justify-center toy-shadow-sm"
                        style={{ touchAction: 'none' }}
                        onPointerDown={(e) => handleDown(e, it)}
                      >
                        <RotateCw size={22} strokeWidth={3} />
                      </button>
                    </>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      <div
        className="grid p-2 rounded-[26px] bg-white/60 toy-shadow-sm shrink-0"
        style={{ gridTemplateColumns: `repeat(${cols}, ${trayCell}px)`, touchAction: 'none' }}
      >
        {STICKERS.map((s, i) => (
          <motion.button
            key={s.k}
            aria-label="Sticker"
            className="p-1"
            style={{ width: trayCell, height: trayCell, touchAction: 'none' }}
            whileHover={{ scale: 1.12, rotate: i % 2 ? 6 : -6 }}
            whileTap={{ scale: 0.9 }}
            onPointerDown={(e) => trayDown(e, s.k)}
            onPointerMove={trayMove}
            onPointerUp={trayUp}
            onPointerCancel={() => setGhost(null)}
          >
            <img src={s.url} alt="" className="w-full h-full" />
          </motion.button>
        ))}
      </div>

      {ghost && (
        <div className="fixed pointer-events-none z-[75]" style={{ left: ghost.x - S * 0.16, top: ghost.y - S * 0.16, width: S * 0.32, height: S * 0.32 }}>
          <motion.img src={byKey[ghost.k].url} alt="" className="w-full h-full" initial={{ scale: 0.4 }} animate={{ scale: 1, rotate: [0, -6, 6, 0] }} transition={{ rotate: { duration: 0.8, repeat: Infinity } }} style={{ filter: 'drop-shadow(0 8px 6px rgba(0,0,0,.3))' }} />
        </div>
      )}
    </div>
  )
}
