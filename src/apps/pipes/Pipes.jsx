import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Grid3x3, House, Lock, Play, RotateCcw, Star } from 'lucide-react'
import { RoundBtn } from '../../components/ui'
import { DX, DY, LEVEL_COUNT, ends, makeLevel, opp, simulate } from './levels'
import { sfx } from '../../lib/audio'
import { burst, mascot } from '../../lib/fx'
import { useSize } from '../../lib/store'

const KEY = 'pm.pipes'
const loadDone = () => { try { return JSON.parse(localStorage.getItem(KEY))?.done || 0 } catch { return 0 } }

// ---------- dibujo de una pieza (en una caja de 100x100) ----------
const PATH = {
  straight: 'M50 0 L50 100',
  curve: 'M50 0 A50 50 0 0 0 100 50',
  cross: 'M50 0 L50 100 M0 50 L100 50',
}
const COLORS = {
  locked: ['#475569', '#94a3b8'],
  turn: ['#9a3412', '#fb923c'],
  free: ['#155e75', '#22d3ee'],
}

export function PipeArt({ type, rot = 0, kind = 'free', flash }) {
  const [dark, light] = COLORS[kind]
  return (
    <motion.g animate={{ rotate: rot * 90 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
      <rect width="100" height="100" fill="transparent" />
      {ends(type, 0).map((d) => (
        <rect key={d} x="22" y="0" width="56" height="13" rx="4" fill={dark} transform={`rotate(${d * 90} 50 50)`} />
      ))}
      <path d={PATH[type]} stroke={dark} strokeWidth="44" fill="none" />
      <path d={PATH[type]} stroke={flash ? '#f87171' : light} strokeWidth="32" fill="none" />
      <path d={PATH[type]} stroke="#fff" strokeOpacity=".45" strokeWidth="7" fill="none" />
    </motion.g>
  )
}

function Rock() {
  return (
    <g>
      <path d="M18 78 Q12 50 34 38 Q46 20 66 30 Q88 36 84 62 Q86 82 60 84 Q30 88 18 78Z" fill="#a8a29e" stroke="#57534e" strokeWidth="5" />
      <path d="M36 46 Q44 40 54 44" stroke="#e7e5e4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M72 84 Q70 70 78 64 M78 84 Q82 72 90 70" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Launcher() {
  return (
    <g>
      <rect x="40" y="28" width="64" height="44" rx="6" fill="#7c3aed" stroke="#4c1d95" strokeWidth="5" />
      <path d="M8 14 L44 30 L44 70 L8 86 Z" fill="#a78bfa" stroke="#4c1d95" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="20" cy="50" r="6" fill="#fde047" />
    </g>
  )
}

function Goal({ side }) {
  // un caño corto que viene del tablero y termina en la meta (estrella)
  return (
    <g>
      <g transform={`rotate(${opp(side) * 90} 50 50)`}>
        <path d="M50 -4 L50 50" stroke="#4c1d95" strokeWidth="44" />
        <path d="M50 -4 L50 50" stroke="#a78bfa" strokeWidth="32" />
      </g>
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
        <circle cx="50" cy="50" r="40" fill="#fde047" stroke="#a16207" strokeWidth="6" />
        <circle cx="50" cy="50" r="26" fill="#facc15" stroke="#a16207" strokeWidth="4" strokeDasharray="8 6" />
        <path d="M50 30 L55 43 L69 43 L58 51 L62 65 L50 57 L38 65 L42 51 L31 43 L45 43Z" fill="#fff" />
      </motion.g>
    </g>
  )
}

/** Puntos (en coordenadas del tablero) que sigue la bola dentro de una celda. */
function cellPoints(x, y, from, to) {
  const ox = (x + 1) * 100, oy = (y + 1) * 100
  const mid = (d) => [ox + 50 + DX[d] * 50, oy + 50 + DY[d] * 50]
  if (from === opp(to)) return [mid(from), [ox + 50, oy + 50], mid(to)]
  const cx = ox + 50 + (DX[from] + DX[to]) * 50, cy = oy + 50 + (DY[from] + DY[to]) * 50
  const a0 = Math.atan2(mid(from)[1] - cy, mid(from)[0] - cx)
  let a1 = Math.atan2(mid(to)[1] - cy, mid(to)[0] - cx)
  if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI
  if (a0 - a1 > Math.PI) a1 += 2 * Math.PI
  return Array.from({ length: 7 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 6; return [cx + Math.cos(a) * 50, cy + Math.sin(a) * 50] })
}

function Game({ n, onWin, onLevels, onBack }) {
  const level = useMemo(() => makeLevel(n), [n])
  const [grid, setGrid] = useState(() => ({ ...level.grid }))
  const [tray, setTray] = useState(level.tray)
  const [drag, setDrag] = useState(null)
  const [ball, setBall] = useState(null)
  const [running, setRunning] = useState(false)
  const [flash, setFlash] = useState(null)
  const [areaRef, area] = useSize()
  const svgRef = useRef(null)
  const press = useRef(null)
  const VW = (level.W + 2) * 100, VH = (level.H + 2) * 100
  const startXY = [50, (level.start[1] + 1) * 100 + 50]

  useEffect(() => { setGrid({ ...level.grid }); setTray(level.tray); setBall(null) }, [level])

  const toCell = (cx, cy) => {
    const r = svgRef.current.getBoundingClientRect()
    const x = Math.floor(((cx - r.left) / r.width) * (level.W + 2)) - 1
    const y = Math.floor(((cy - r.top) / r.height) * (level.H + 2)) - 1
    return x >= 0 && y >= 0 && x < level.W && y < level.H ? [x, y] : null
  }

  // ----- arrastrar piezas -----
  useEffect(() => {
    if (!drag) return
    const move = (e) => setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY })
    const up = (e) => {
      const d = drag
      setDrag(null)
      const c = toCell(e.clientX, e.clientY)
      const k = c && c[0] + ',' + c[1]
      if (k && k === d.from) { sfx.drop() }
      else if (k && !grid[k]) {
        setGrid((g) => ({ ...g, [k]: { type: d.piece.type, rot: d.piece.rot, placed: true, id: d.piece.id } }))
        if (d.from === 'tray') setTray((t) => t.filter((p) => p.id !== d.piece.id))
        else setGrid((g) => { const n2 = { ...g }; delete n2[d.from]; return n2 })
        sfx.drop()
      } else if (d.from !== 'tray') {
        // fuera del tablero: vuelve a la bandeja
        setGrid((g) => { const n2 = { ...g }; delete n2[d.from]; return n2 })
        setTray((t) => [...t, { id: d.piece.id, type: d.piece.type, rot: d.piece.rot }])
        sfx.slide()
      } else sfx.slide()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.piece?.id])

  const onCellDown = (k, e) => {
    if (running) return
    const t = grid[k]
    if (!t || t.rock || t.locked) { if (t?.locked) { sfx.tick() } return }
    press.current = { k, x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  useEffect(() => {
    const move = (e) => {
      const p = press.current
      if (!p || p.id !== e.pointerId) return
      const t = grid[p.k]
      if (t?.placed && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) {
        press.current = null
        sfx.pick()
        setDrag({ piece: { id: t.id, type: t.type, rot: t.rot }, from: p.k, x: e.clientX, y: e.clientY })
      }
    }
    const up = (e) => {
      const p = press.current
      if (!p || p.id !== e.pointerId) return
      press.current = null
      setGrid((g) => ({ ...g, [p.k]: { ...g[p.k], rot: g[p.k].rot + 1 } }))
      sfx.flip()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [grid])

  // ----- ¡a rodar! -----
  const play = () => {
    if (running) return
    const norm = {}
    for (const [k, t] of Object.entries(grid)) norm[k] = t.rock ? t : { ...t, rot: ((t.rot % 4) + 4) % 4 }
    const res = simulate(level, norm)
    const pts = [startXY, [100, startXY[1]]]
    for (const s of res.steps) pts.push(...cellPoints(s.x, s.y, s.from, s.to))
    if (res.win) {
      const ex = level.exit
      pts.push([(ex.x + 1) * 100 + 50, (ex.y + 1) * 100 + 50])
    } else if (res.fail) {
      const f = res.fail
      const edge = [(f.x + 1) * 100 + 50 + DX[f.side] * 50, (f.y + 1) * 100 + 50 + DY[f.side] * 50]
      pts.push(edge)
    }
    setRunning(true)
    sfx.boing()
    // recorrer los puntos a velocidad constante
    const seg = []
    let total = 0
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l }
    const speed = 320
    const t0 = performance.now()
    let lastCell = -1
    const step = (now) => {
      let dist = ((now - t0) / 1000) * speed
      if (dist >= total) {
        setBall({ x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] })
        finish(res)
        return
      }
      let i = 0
      while (i < seg.length && dist > seg[i]) { dist -= seg[i]; i++ }
      const a = pts[i], b = pts[i + 1] || a
      const k = seg[i] ? dist / seg[i] : 0
      setBall({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k })
      const cellIdx = Math.floor(((now - t0) / 1000) * speed / 100)
      if (cellIdx !== lastCell) { lastCell = cellIdx; sfx.tick() }
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  const finish = (res) => {
    if (res.win) {
      sfx.win()
      mascot('happy', 2500)
      const r = svgRef.current.getBoundingClientRect()
      const ex = level.exit
      burst(r.left + (((ex.x + 1.5) * 100) / VW) * r.width, r.top + (((ex.y + 1.5) * 100) / VH) * r.height, { count: 24, spread: 160 })
      setTimeout(() => { setRunning(false); onWin() }, 900)
    } else {
      sfx.boop()
      mascot('think', 1800)
      if (res.fail && !res.fail.outside) setFlash(res.fail.x + ',' + res.fail.y)
      setTimeout(() => { setFlash(null); setBall(null); setRunning(false) }, 1300)
    }
  }

  const reset = () => { if (running) return; setGrid({ ...level.grid }); setTray(level.tray); sfx.slide() }

  // tamaño del tablero
  const trayH = Math.max(70, Math.min(110, area.h * 0.2))
  const playSize = Math.max(64, Math.min(88, area.h * 0.13))
  const scale = Math.min(area.w / VW, (area.h - trayH - playSize - 24) / VH)
  const cellPx = 100 * Math.max(scale, 0)

  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px]" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={52}><House size={26} strokeWidth={2.6} /></RoundBtn>
        <RoundBtn label="Niveles" onClick={onLevels} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={52}><Grid3x3 size={26} strokeWidth={2.6} /></RoundBtn>
        <div className="px-3 h-12 rounded-full bg-white/70 flex items-center font-bold text-violet-700 text-xl">{n + 1}</div>
        <div className="flex-1" />
        <RoundBtn label="Empezar de nuevo" onClick={reset} color="linear-gradient(145deg,#cbd5e1,#64748b)" size={52}><RotateCcw size={26} strokeWidth={2.6} /></RoundBtn>
      </div>

      <div ref={areaRef} className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-2 pb-2 game-area">
        <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} style={{ width: VW * scale, height: VH * scale }} className="shrink-0 overflow-visible">
          <rect x="88" y="88" width={level.W * 100 + 24} height={level.H * 100 + 24} rx="26" fill="#d6a46a" stroke="#92400e" strokeWidth="8" />
          {Array.from({ length: level.H }, (_, y) => Array.from({ length: level.W }, (_, x) => {
            const k = x + ',' + y
            const t = grid[k]
            const isDragSrc = drag && drag.from === k
            return (
              <g key={k} transform={`translate(${(x + 1) * 100} ${(y + 1) * 100})`} onPointerDown={(e) => onCellDown(k, e)} style={{ cursor: t && !t.rock && !t.locked ? 'pointer' : 'default' }}>
                <rect x="4" y="4" width="92" height="92" rx="14" fill={t ? '#fde7c4' : '#fef3c7'} stroke={t ? 'none' : '#d97706'} strokeWidth="3" strokeDasharray="10 8" />
                {t?.rock && <Rock />}
                {t && !t.rock && !isDragSrc && <PipeArt type={t.type} rot={t.rot} kind={t.locked ? 'locked' : t.turn ? 'turn' : 'free'} flash={flash === k} />}
                {t?.locked && [[12, 12], [88, 12], [12, 88], [88, 88]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r="4.5" fill="#64748b" />)}
                {t?.turn && !running && (
                  <g transform="translate(78 78)"><circle r="13" fill="#fff" stroke="#ea580c" strokeWidth="3" /><path d="M-6 2 A6 6 0 1 1 2 6" stroke="#ea580c" strokeWidth="3" fill="none" /><path d="M2 6 l-1 -6 l5 3z" fill="#ea580c" /></g>
                )}
              </g>
            )
          }))}
          <g transform={`translate(0 ${(level.start[1] + 1) * 100})`}><Launcher /></g>
          <g transform={`translate(${(level.exit.x + 1) * 100} ${(level.exit.y + 1) * 100})`}><Goal side={level.exit.side} /></g>
          {(ball || !running) && (
            <g>
              <circle cx={(ball || { x: startXY[0] }).x} cy={(ball || { y: startXY[1] }).y} r="17" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
              <circle cx={(ball || { x: startXY[0] }).x - 5} cy={(ball || { y: startXY[1] }).y - 6} r="5" fill="#fff" opacity=".7" />
            </g>
          )}
        </svg>

        {/* botón grande para hacer rodar la bola, en el medio */}
        <motion.div className="shrink-0" animate={running ? { scale: 0.9, opacity: 0.5 } : { scale: [1, 1.1, 1], opacity: 1 }} transition={running ? { duration: 0.2 } : { duration: 1.2, repeat: Infinity }}>
          <RoundBtn label="¡A rodar!" onClick={play} color="linear-gradient(145deg,#4ade80,#16a34a)" size={playSize} silent>
            <Play size={playSize * 0.5} strokeWidth={3} fill="#fff" style={{ marginLeft: playSize * 0.06 }} />
          </RoundBtn>
        </motion.div>

        {/* bandeja de piezas */}
        <div className="shrink-0 flex items-center gap-2 bg-white/60 rounded-[24px] px-3 py-2 overflow-x-auto no-scrollbar" style={{ minHeight: trayH, maxWidth: 'calc(100% - 2 * clamp(64px,11vmin,96px))', touchAction: 'pan-x' }}>
          {tray.length === 0 && <span className="text-violet-400 font-bold px-4">✓</span>}
          {tray.map((p) => (
            <div
              key={p.id}
              onPointerDown={(e) => { if (running) return; sfx.pick(); setDrag({ piece: p, from: 'tray', x: e.clientX, y: e.clientY }) }}
              className="shrink-0 rounded-2xl bg-amber-100 border-4 border-white toy-shadow-sm"
              style={{ width: Math.max(56, Math.min(cellPx, trayH - 16)), height: Math.max(56, Math.min(cellPx, trayH - 16)), touchAction: 'none', opacity: drag?.piece.id === p.id ? 0.3 : 1 }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full"><PipeArt type={p.type} rot={p.rot} /></svg>
            </div>
          ))}
        </div>
      </div>

      {drag && (
        <svg viewBox="0 0 100 100" className="fixed pointer-events-none z-[100] drop-shadow-xl" style={{ left: drag.x - cellPx / 2, top: drag.y - cellPx / 2, width: cellPx, height: cellPx }}>
          <PipeArt type={drag.piece.type} rot={drag.piece.rot} />
        </svg>
      )}
    </div>
  )
}

function Levels({ done, onPick, onBack }) {
  return (
    <div className="h-full w-full flex flex-col items-center p-3 gap-3">
      <div className="self-stretch flex items-center gap-2 pr-[76px]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={56}><House size={28} strokeWidth={2.6} /></RoundBtn>
      </div>
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div className="grid grid-cols-5 gap-3" style={{ width: 'min(92vw, 120vh)', maxWidth: 640 }}>
          {Array.from({ length: LEVEL_COUNT }, (_, i) => {
            const open = i <= done
            const solved = i < done
            return (
              <motion.button
                key={i}
                aria-label={'Nivel ' + (i + 1)}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: i * 0.02 }}
                whileTap={open ? { scale: 0.88 } : {}}
                onClick={() => { if (open) { sfx.pick(); onPick(i) } else sfx.boop() }}
                className="relative aspect-square rounded-[22px] border-[5px] border-white toy-shadow-sm flex items-center justify-center font-bold text-white"
                style={{ background: open ? (solved ? 'linear-gradient(145deg,#4ade80,#16a34a)' : 'linear-gradient(145deg,#22d3ee,#0284c7)') : '#cbd5e1', fontSize: 'clamp(20px,4.5vmin,36px)' }}
              >
                {open ? i + 1 : <Lock size={24} />}
                {solved && <Star size={20} fill="#fde047" stroke="#a16207" className="absolute -top-2 -right-2" />}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function Pipes({ onBack }) {
  const [done, setDone] = useState(loadDone)
  const [level, setLevel] = useState(null)
  const [won, setWon] = useState(false)

  const win = () => {
    const nd = Math.max(done, level + 1)
    setDone(nd)
    try { localStorage.setItem(KEY, JSON.stringify({ done: nd })) } catch { /* */ }
    setWon(true)
  }

  return (
    <div className="h-full w-full relative">
      {level == null ? (
        <Levels done={done} onPick={(i) => { setLevel(i); setWon(false) }} onBack={onBack} />
      ) : (
        <Game key={level} n={level} onWin={win} onLevels={() => setLevel(null)} onBack={onBack} />
      )}
      <AnimatePresence>
        {won && (
          <motion.div key="won" className="fixed inset-0 z-[85] bg-violet-900/40 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-[36px] p-6 flex flex-col items-center gap-4 toy-shadow" initial={{ scale: 0.5, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.2 + i * 0.15, type: 'spring' }}>
                    <Star size={i === 1 ? 70 : 54} fill="#facc15" stroke="#a16207" strokeWidth={1.5} />
                  </motion.div>
                ))}
              </div>
              <div className="flex gap-3">
                <RoundBtn label="Niveles" onClick={() => { setWon(false); setLevel(null) }} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={64}><Grid3x3 size={30} strokeWidth={2.6} /></RoundBtn>
                <RoundBtn label="Otra vez" onClick={() => { setWon(false); const l = level; setLevel(null); setTimeout(() => setLevel(l), 0) }} color="linear-gradient(145deg,#fdba74,#f97316)" size={64}><RotateCcw size={30} strokeWidth={2.6} /></RoundBtn>
                {level + 1 < LEVEL_COUNT && (
                  <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                    <RoundBtn label="Siguiente nivel" onClick={() => { setWon(false); setLevel(level + 1) }} color="linear-gradient(145deg,#4ade80,#16a34a)" size={80}><ArrowRight size={40} strokeWidth={3} /></RoundBtn>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
