import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, motionValue } from 'framer-motion'
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'
import { GridGlyph, OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { randInt, useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const STEPS = 6
const OPTIONS = [3, 4].map((r) => ({ value: r, label: String(r), glyph: <GridGlyph c={1} r={r} size={20} color="currentColor" /> }))
const frac = (v) => ((v % 1) + 1) % 1
const isOk = (v) => Math.abs(frac(v + 0.5) - 0.5) < 0.01

function Strip({ i, rows, S, mv, url, ok, onSettle }) {
  const h = S / rows
  const inner = useRef(null)
  const drag = useRef(null)
  useEffect(() => {
    const apply = (v) => { if (inner.current) inner.current.style.transform = `translate3d(${(frac(v) - 1) * S}px,0,0)` }
    apply(mv.get())
    let lastStep = Math.round(mv.get() * STEPS)
    return mv.on('change', (v) => {
      apply(v)
      const st = Math.round(v * STEPS)
      if (st !== lastStep) { lastStep = st; sfx.tick() }
    })
  }, [mv, S])

  const settle = (target) => {
    animate(mv, target, { type: 'spring', stiffness: 380, damping: 22, onComplete: () => onSettle(i) })
  }
  const nudge = (d) => {
    sfx.tap()
    settle(Math.round(mv.get() * STEPS) / STEPS + d / STEPS)
  }

  return (
    <div className="flex items-center gap-2">
      <RoundBtn label="Izquierda" silent onClick={() => nudge(-1)} color="#fb923c" size={Math.min(56, h * 0.8)}>
        <ChevronLeft size={Math.min(32, h * 0.5)} strokeWidth={3} />
      </RoundBtn>
      <motion.div
        className="relative overflow-hidden"
        style={{ width: S, height: h, borderRadius: 14, touchAction: 'none' }}
        animate={{ boxShadow: ok ? '0 0 0 4px #fde047, 0 0 18px 6px rgba(253,224,71,.7)' : '0 0 0 3px #ffffff, 0 4px 0 rgba(76,29,149,.18)' }}
        onPointerDown={(e) => {
          try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* sin captura */ }
          mv.stop()
          drag.current = { x: e.clientX, v: mv.get() }
          sfx.pick()
          mascot('grab', 700)
        }}
        onPointerMove={(e) => { if (drag.current) mv.set(drag.current.v + (e.clientX - drag.current.x) / S) }}
        onPointerUp={() => { if (!drag.current) return; drag.current = null; settle(Math.round(mv.get() * STEPS) / STEPS) }}
        onPointerCancel={() => { if (!drag.current) return; drag.current = null; settle(Math.round(mv.get() * STEPS) / STEPS) }}
      >
        <div
          ref={inner}
          className="absolute top-0 left-0 h-full will-change-transform"
          style={{ width: S * 3, backgroundImage: `url("${url}")`, backgroundSize: `${S}px ${S}px`, backgroundRepeat: 'repeat-x', backgroundPosition: `0px ${-i * h}px` }}
        />
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,.35), transparent 22%, transparent 78%, rgba(60,20,110,.28))' }} />
      </motion.div>
      <RoundBtn label="Derecha" silent onClick={() => nudge(1)} color="#fb923c" size={Math.min(56, h * 0.8)}>
        <ChevronRight size={Math.min(32, h * 0.5)} strokeWidth={3} />
      </RoundBtn>
    </div>
  )
}

function Board({ photo, rows, onWin }) {
  const [ref, size] = useSize()
  const offs = useMemo(() => Array.from({ length: rows }, () => motionValue(randInt(1, STEPS - 1) / STEPS)), [rows])
  const [ok, setOk] = useState(() => Array(rows).fill(false))
  const won = useRef(false)
  const arrow = Math.min(56, size.w * 0.11)
  const S = Math.max(60, Math.floor(Math.min(size.w - 2 * arrow - 40, size.h - 24 - rows * 6)))

  const onSettle = (i) => {
    const now = offs.map((m) => isOk(m.get()))
    setOk((prev) => {
      if (now[i] && !prev[i]) {
        const el = ref.current?.getBoundingClientRect()
        if (el) burst(el.left + el.width / 2, el.top + (el.height / 2) + (i - (rows - 1) / 2) * (S / rows), { count: 10, spread: 90 })
        sfx.good()
        mascot('happy')
      }
      return now
    })
    if (now.every(Boolean) && !won.current) {
      won.current = true
      sfx.snap()
      onWin()
    }
  }

  return (
    <div ref={ref} className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 game-area">
      {size.w > 0 && offs.map((mv, i) => <Strip key={i} i={i} rows={rows} S={S} mv={mv} url={photo.url} ok={ok[i]} onSettle={onSettle} />)}
    </div>
  )
}

export default function Strips({ photo, onWin }) {
  const [rows, setRows] = useSetting('strips.rows', 3)
  const [seed, setSeed] = useState(0)
  return (
    <>
      <Toolbar>
        <OptionPicker options={OPTIONS} value={rows} onChange={setRows} color="#f97316" />
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
        <img src={photo.url} alt="" className="w-12 h-12 rounded-xl border-[3px] border-white toy-shadow-sm" />
      </Toolbar>
      <Board key={rows + '-' + seed} photo={photo} rows={rows} onWin={onWin} />
    </>
  )
}
