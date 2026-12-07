import { useRef } from 'react'
import { numName } from '../apps/learn/glyphs'

const NUM_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#22c55e', '#3b82f6']

/** Cómo se dice la hora en cada idioma (reloj de 12 horas). */
export function timePhrase(h, m, lang = 'es') {
  h = ((h % 12) + 12) % 12 || 12
  const next = (h % 12) + 1
  if (lang === 'en') {
    const n = (x) => numName(x, 'en') || String(x)
    if (m === 0) return `${n(h)} o'clock`
    if (m === 30) return `half past ${n(h)}`
    if (m === 15) return `quarter past ${n(h)}`
    if (m === 45) return `quarter to ${n(next)}`
    return `${h}:${String(m).padStart(2, '0')}`
  }
  if (lang === 'it') {
    const base = (x) => (x === 1 ? "È l'una" : `Sono le ${x}`)
    if (m === 0) return `${base(h)} in punto`
    if (m === 30) return `${base(h)} e mezza`
    if (m === 15) return `${base(h)} e un quarto`
    if (m === 45) return `${base(next)} meno un quarto`
    return `${base(h)} e ${m}`
  }
  const base = (x) => (x === 1 ? 'Es la una' : `Son las ${x}`)
  if (m === 0) return `${base(h)} en punto`
  if (m === 30) return `${base(h)} y media`
  if (m === 15) return `${base(h)} y cuarto`
  if (m === 45) return `${base(next)} menos cuarto`
  return `${base(h)} y ${m}`
}
export const digital = (h, m) => `${((h % 12) + 12) % 12 || 12}:${String(m).padStart(2, '0')}`

/**
 * Reloj de agujas. "total" = minutos desde las 12:00 (0..719).
 * Si se pasa onChange, las agujas se pueden arrastrar con el dedo.
 */
export default function AnalogClock({ total, onChange, onRelease, size = '100%', face = '#fff', showMinutes = false }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const h = Math.floor(total / 60), m = total % 60
  const hourA = ((h % 12) + m / 60) * 30
  const minA = m * 6

  const angleOf = (e) => {
    const r = ref.current.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
    return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360
  }
  const diffA = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d }

  const down = (e) => {
    if (!onChange) return
    const a = angleOf(e)
    drag.current = { hand: diffA(a, hourA) < diffA(a, minA) - 8 ? 'hour' : 'min', id: e.pointerId }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ }
    move(e)
  }
  const move = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const a = angleOf(e)
    if (d.hand === 'min') {
      const nm = Math.round(a / 30) * 5 % 60
      let diff = nm - m
      if (diff < -30) diff += 60
      if (diff > 30) diff -= 60
      if (diff) onChange((total + diff + 720) % 720)
    } else {
      const nt = Math.round((a / 360) * 720 / 5) * 5 % 720
      const keepMin = Math.floor(nt / 60) * 60 + m
      if (keepMin !== total) onChange(keepMin)
    }
  }
  const up = (e) => { if (drag.current?.id === e.pointerId) { drag.current = null; onRelease?.() } }

  return (
    <svg ref={ref} viewBox="0 0 200 200" style={{ width: size, height: size, touchAction: 'none' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <circle cx="100" cy="100" r="96" fill="#fde68a" />
      <circle cx="100" cy="100" r="88" fill={face} stroke="#7c3aed" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="100" y1={i % 5 ? 18 : 16} x2="100" y2={i % 5 ? 22 : 26} stroke={i % 5 ? '#cbd5e1' : '#7c3aed'} strokeWidth={i % 5 ? 1.5 : 3} strokeLinecap="round" transform={`rotate(${i * 6} 100 100)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, a = (n * 30 * Math.PI) / 180
        return (
          <g key={n}>
            <text x={100 + Math.sin(a) * 62} y={100 - Math.cos(a) * 62 + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={NUM_COLORS[i]} style={{ fontFamily: 'Fredoka, sans-serif' }}>{n}</text>
            {showMinutes && <text x={100 + Math.sin(a) * 82} y={100 - Math.cos(a) * 82 + 3} textAnchor="middle" fontSize="7" fontWeight="600" fill="#94a3b8">{String((n * 5) % 60).padStart(2, '0')}</text>}
          </g>
        )
      })}
      {/* hora: corta y gorda */}
      <g transform={`rotate(${hourA} 100 100)`}>
        <line x1="100" y1="108" x2="100" y2="56" stroke="#1e1b4b" strokeWidth="10" strokeLinecap="round" />
        <line x1="100" y1="104" x2="100" y2="60" stroke="#ec4899" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* minutos: larga y finita */}
      <g transform={`rotate(${minA} 100 100)`}>
        <line x1="100" y1="112" x2="100" y2="28" stroke="#1e1b4b" strokeWidth="6" strokeLinecap="round" />
        <line x1="100" y1="108" x2="100" y2="32" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="8" fill="#facc15" stroke="#1e1b4b" strokeWidth="3" />
    </svg>
  )
}
