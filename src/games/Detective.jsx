import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Shuffle } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const CS = 0.25 // tamaño del recorte (fracción de la foto)
const COLORS = ['#f43f5e', '#3b82f6', '#22c55e']

/** Elige 3 zonas con muchos detalles (más bordes = más fácil de reconocer), sin superponerse. */
function pickRegions(img) {
  const R = 64, W = Math.round(R * CS)
  let cands = []
  try {
    const c = document.createElement('canvas')
    c.width = c.height = R
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0, R, R)
    const d = g.getImageData(0, 0, R, R).data
    const gray = new Float32Array(R * R)
    for (let i = 0; i < R * R; i++) gray[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11
    const edge = new Float32Array(R * R)
    for (let y = 1; y < R - 1; y++) for (let x = 1; x < R - 1; x++) {
      const i = y * R + x
      edge[i] = Math.abs(gray[i + 1] - gray[i - 1]) + Math.abs(gray[i + R] - gray[i - R])
    }
    for (let y = 2; y <= R - W - 2; y += 2) for (let x = 2; x <= R - W - 2; x += 2) {
      let s = 0
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) s += edge[(y + j) * R + x + k]
      cands.push({ x: x / R, y: y / R, s })
    }
    cands.sort((a, b) => b.s - a.s)
    cands = cands.slice(0, Math.ceil(cands.length * 0.45))
  } catch {
    for (let k = 0; k < 60; k++) cands.push({ x: Math.random() * (1 - CS), y: Math.random() * (1 - CS), s: 0 })
  }
  const chosen = []
  for (let tries = 0; tries < 400 && chosen.length < 3; tries++) {
    const c = cands[Math.floor(Math.random() * cands.length)]
    if (chosen.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > CS * 1.3)) chosen.push(c)
  }
  while (chosen.length < 3) chosen.push({ x: Math.random() * (1 - CS), y: Math.random() * (1 - CS) })
  return chosen.map((c, i) => ({ x: c.x, y: c.y, color: COLORS[i] }))
}

function Board({ photo, onWin }) {
  const [ref, size] = useSize()
  const [regions] = useState(() => pickRegions(photo.img))
  const [found, setFound] = useState([])
  const [focus, setFocus] = useState(0)
  const [misses, setMisses] = useState(0)
  const [ripples, setRipples] = useState([])

  const land = size.w >= size.h
  const S = Math.floor(land ? Math.min(size.h - 24, size.w * 0.7) : Math.min(size.w - 24, size.h * 0.68))
  const B = Math.floor(Math.max(64, Math.min(140, land ? (size.h - 60) / 3.4 : (size.w - 60) / 3.4, land ? size.w - S - 60 : size.h - S - 50)))
  const current = found.includes(focus) ? regions.findIndex((_, i) => !found.includes(i)) : focus

  const tapImage = (e) => {
    if (found.length === 3) return
    const r = e.currentTarget.getBoundingClientRect()
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height
    const m = 0.05
    const hit = regions.findIndex((g, i) => !found.includes(i) && fx >= g.x - m && fx <= g.x + CS + m && fy >= g.y - m && fy <= g.y + CS + m)
    if (hit >= 0) {
      const nf = [...found, hit]
      setFound(nf)
      setMisses(0)
      const next = regions.findIndex((_, i) => !nf.includes(i))
      if (next >= 0) setFocus(next)
      sfx.snap()
      mascot('happy')
      burst(r.left + (regions[hit].x + CS / 2) * r.width, r.top + (regions[hit].y + CS / 2) * r.height, { count: 14, spread: r.width * CS })
      if (nf.length === 3) onWin()
    } else {
      setMisses((x) => x + 1)
      const id = Date.now()
      setRipples((l) => [...l, { id, x: fx, y: fy }])
      setTimeout(() => setRipples((l) => l.filter((q) => q.id !== id)), 700)
      sfx.wrong()
      mascot('think', 900)
    }
  }

  const bubbles = (
    <div className={`flex ${land ? 'flex-col' : 'flex-row'} items-center justify-center gap-4`}>
      {regions.map((g, i) => {
        const done = found.includes(i)
        const active = i === current && !done
        return (
          <motion.button
            key={i}
            aria-label="Detalle"
            onClick={() => { if (!done) { sfx.tap(); setFocus(i) } }}
            className="relative rounded-full shrink-0"
            style={{ width: B, height: B, touchAction: 'manipulation' }}
            initial={{ scale: 0 }}
            animate={{ scale: active ? [1, 1.08, 1] : done ? 0.88 : 0.95, opacity: done ? 0.75 : 1 }}
            transition={active ? { duration: 1.1, repeat: Infinity } : { type: 'spring', stiffness: 300, damping: 15 }}
          >
            <div
              className="absolute inset-0 rounded-full"
              style={{
                backgroundImage: `url("${photo.url}")`,
                backgroundSize: `${100 / CS}%`,
                backgroundPosition: `${(g.x / (1 - CS)) * 100}% ${(g.y / (1 - CS)) * 100}%`,
                border: `${Math.max(5, B * 0.07)}px solid ${g.color}`,
                boxShadow: active ? `0 0 0 5px white, 0 0 24px 8px ${g.color}88` : '0 0 0 4px white, 0 5px 0 rgba(76,29,149,.2)',
              }}
            />
            <div className="absolute rounded-full pointer-events-none" style={{ inset: '8%', background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,.55), transparent 40%)' }} />
            <div className="absolute rounded-full" style={{ width: B * 0.16, height: B * 0.5, background: g.color, right: -B * 0.06, bottom: -B * 0.3, transform: 'rotate(-45deg)', border: '3px solid white' }} />
            {done && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 rounded-full bg-green-500 text-white border-4 border-white flex items-center justify-center" style={{ width: B * 0.36, height: B * 0.36 }}>
                <Check strokeWidth={4} style={{ width: '70%', height: '70%' }} />
              </motion.div>
            )}
          </motion.button>
        )
      })}
    </div>
  )

  return (
    <div ref={ref} className={`absolute inset-0 flex ${land ? 'flex-row' : 'flex-col'} items-center justify-center gap-5 game-area`}>
      {S > 0 && (
        <div
          className="relative rounded-[26px] overflow-hidden border-[6px] border-white toy-shadow shrink-0"
          style={{ width: S + 12, height: S + 12 }}
          onPointerDown={tapImage}
        >
          <img src={photo.url} alt="" className="w-full h-full object-cover" />
          {regions.map((g, i) => found.includes(i) && (
            <motion.div
              key={i}
              className="absolute rounded-full pointer-events-none"
              style={{ left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: `${CS * 100}%`, height: `${CS * 100}%`, border: `6px solid ${g.color}`, boxShadow: '0 0 0 3px white, 0 0 18px 4px rgba(255,255,255,.8)' }}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            />
          ))}
          {misses >= 2 && current >= 0 && !found.includes(current) && (
            <motion.div
              key={'hint' + current}
              className="absolute rounded-full pointer-events-none"
              style={{
                left: `${(regions[current].x - CS * 0.4) * 100}%`, top: `${(regions[current].y - CS * 0.4) * 100}%`,
                width: `${CS * 180}%`, height: `${CS * 180}%`,
                background: `radial-gradient(circle, transparent 35%, ${regions[current].color}55 55%, transparent 72%)`,
              }}
              animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
          )}
          <AnimatePresence>
            {ripples.map((q) => (
              <motion.div
                key={q.id}
                className="absolute rounded-full border-4 border-white pointer-events-none"
                style={{ left: `${q.x * 100}%`, top: `${q.y * 100}%`, width: 50, height: 50, marginLeft: -25, marginTop: -25 }}
                initial={{ scale: 0.3, opacity: 1 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
      {S > 0 && bubbles}
    </div>
  )
}

export default function Detective({ photo, onWin }) {
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <RoundBtn label="Otros detalles" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <Board key={seed} photo={photo} onWin={onWin} />
    </>
  )
}
