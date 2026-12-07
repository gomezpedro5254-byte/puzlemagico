import { PetArt } from '../components/Mascot'
import AnalogClock from './Clock'

/** Dibujitos propios para cada app (más lindos que un ícono genérico). */
export function PuzzleArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M14 18h26a8 8 0 1 1 14 0h28v26a8 8 0 1 0 0 14v26H54a8 8 0 1 0-14 0H14V58a8 8 0 1 1 0-14z" fill="#fff" opacity=".95" />
      <path d="M20 24h20v20H20z" fill="#f9a8d4" /><path d="M54 24h22v20H54z" fill="#fde68a" />
      <path d="M20 58h20v20H20z" fill="#a5f3fc" /><path d="M54 58h22v20H54z" fill="#c4b5fd" />
      <circle cx="30" cy="34" r="4" fill="#be185d" /><path d="M58 40l7-10 7 10z" fill="#d97706" />
      <path d="M22 72q8-8 16 0" stroke="#0e7490" strokeWidth="3" fill="none" /><circle cx="65" cy="68" r="5" fill="#6d28d9" />
    </svg>
  )
}

export function FishArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="78" cy="22" r="6" fill="none" stroke="#fff" strokeWidth="3" opacity=".8" />
      <circle cx="86" cy="38" r="3.5" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />
      <path d="M18 50 L4 36 L6 64 Z" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="44" cy="50" rx="30" ry="21" fill="#fdba74" stroke="#7c2d12" strokeWidth="3" />
      <path d="M36 31 q4 19 0 38 M50 30 q4 20 0 40" stroke="#f97316" strokeWidth="5" fill="none" />
      <path d="M40 30 l10 -12 l8 14" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="60" cy="45" r="7" fill="#fff" stroke="#7c2d12" strokeWidth="2" /><circle cx="62" cy="46" r="3.5" fill="#1e1b4b" />
      <path d="M66 58 q4 3 7 0" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M8 86 q10-8 20 0 t20 0 t20 0 t20 0" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" />
    </svg>
  )
}

export function PetTileArt() {
  return (
    <div className="relative w-full h-full">
      <div className="absolute left-0 bottom-0 w-[62%]"><PetArt kind="cat" mood="happy" /></div>
      <div className="absolute right-0 bottom-0 w-[62%]"><PetArt kind="dog" mood="love" /></div>
    </div>
  )
}

export function PipesTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#155e75" strokeWidth="24" fill="none" />
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#22d3ee" strokeWidth="16" fill="none" />
      <path d="M0 30 H40 A20 20 0 0 1 60 50 V70 A20 20 0 0 0 80 90 H100" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" />
      <circle cx="40" cy="30" r="10" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
      <path d="M74 8 L77 16 L86 16 L79 21 L82 29 L74 24 L66 29 L69 21 L62 16 L71 16Z" fill="#fde047" stroke="#a16207" strokeWidth="2" />
    </svg>
  )
}

export function LearnTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <text x="8" y="62" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="54" fill="#fff" stroke="#9d174d" strokeWidth="3">A</text>
      <text x="48" y="54" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="40" fill="#fde047" stroke="#a16207" strokeWidth="3">b</text>
      <text x="56" y="94" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="42" fill="#a5f3fc" stroke="#0e7490" strokeWidth="3">3</text>
      <path d="M14 82 q10 -10 22 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 8" />
    </svg>
  )
}

export function ClockTileArt() {
  return <div className="w-full h-full p-[4%]"><AnalogClock total={10 * 60 + 10} /></div>
}

export function PaintTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M50 8 C20 8 6 30 8 52 C10 78 30 92 50 92 C60 92 62 84 58 78 C54 72 58 66 66 66 L76 66 C88 66 94 58 92 46 C88 22 72 8 50 8Z" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
      <circle cx="30" cy="36" r="8" fill="#ef4444" /><circle cx="50" cy="24" r="8" fill="#facc15" /><circle cx="72" cy="34" r="8" fill="#3b82f6" /><circle cx="26" cy="60" r="8" fill="#22c55e" />
      <path d="M62 96 L86 56" stroke="#a16207" strokeWidth="7" strokeLinecap="round" /><path d="M86 56 L92 44" stroke="#ec4899" strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}

export function MusicTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect x="8" y="50" width="84" height="42" rx="8" fill="#fff" stroke="#7c2d12" strokeWidth="4" />
      {['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'].map((c, i) => <rect key={i} x={13 + i * 13} y="55" width="10" height="32" rx="3" fill={c} />)}
      <path d="M40 44 V12 L74 6 V36" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <ellipse cx="33" cy="44" rx="9" ry="7" fill="#fff" /><ellipse cx="67" cy="38" rx="9" ry="7" fill="#fff" />
    </svg>
  )
}

export function WriteTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect x="6" y="40" width="88" height="52" rx="10" fill="#fff" stroke="#92400e" strokeWidth="4" />
      {[0, 1, 2, 3].map((c) => [0, 1].map((r) => <rect key={c + '' + r} x={14 + c * 19} y={48 + r * 19} width="15" height="15" rx="4" fill={['#ef4444', '#3b82f6', '#22c55e', '#facc15'][(c + r) % 4]} />))}
      <text x="50" y="32" textAnchor="middle" fontSize="30" fontWeight="800" fill="#fff" stroke="#92400e" strokeWidth="1.5">ABC</text>
    </svg>
  )
}

export function StuffTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M8 30 Q8 22 16 22 H40 L48 30 H84 Q92 30 92 38 V82 Q92 90 84 90 H16 Q8 90 8 82Z" fill="#fde68a" stroke="#a16207" strokeWidth="4" />
      <rect x="22" y="14" width="30" height="36" rx="4" fill="#fff" stroke="#db2777" strokeWidth="3" transform="rotate(-10 37 32)" />
      <circle cx="36" cy="30" r="6" fill="#f472b6" transform="rotate(-10 37 32)" />
      <rect x="50" y="12" width="30" height="36" rx="4" fill="#fff" stroke="#0284c7" strokeWidth="3" transform="rotate(8 65 30)" />
      <path d="M56 32 q8 -8 16 0 q-8 8 -16 0z" fill="#38bdf8" transform="rotate(8 65 30)" />
      <path d="M8 46 H92 V82 Q92 90 84 90 H16 Q8 90 8 82Z" fill="#fbbf24" stroke="#a16207" strokeWidth="4" />
      <path d="M40 66 L60 66" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function PathsTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#fff" />
      <path d="M8 36 H60 M36 64 H92 M36 36 V64 M64 64 V92" stroke="#7c3aed" strokeWidth="6" strokeLinecap="round" />
      <path d="M22 22 H76 V50 H22 V78 H50" fill="none" stroke="#f9a8d4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 10" />
      <circle cx="22" cy="22" r="8" fill="#f472b6" /><circle cx="78" cy="80" r="8" fill="#facc15" />
    </svg>
  )
}

export function CalcTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect x="16" y="6" width="68" height="88" rx="12" fill="#fff" stroke="#1e3a8a" strokeWidth="4" />
      <rect x="24" y="14" width="52" height="20" rx="5" fill="#bbf7d0" /><text x="70" y="30" textAnchor="end" fontSize="16" fontWeight="700" fill="#166534">2+3</text>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={r + '' + c} x={24 + c * 18} y={42 + r * 16} width="14" height="12" rx="4" fill={['#f472b6', '#facc15', '#60a5fa'][(r + c) % 3]} />))}
    </svg>
  )
}

export function WallsTileArt() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect x="8" y="14" width="84" height="64" rx="8" fill="#7dd3fc" stroke="#fff" strokeWidth="5" />
      <circle cx="72" cy="32" r="9" fill="#fde047" />
      <path d="M10 70 L36 40 L56 62 L68 50 L90 72 L90 76 L10 76Z" fill="#22c55e" />
      <rect x="40" y="80" width="20" height="10" fill="#fff" /><rect x="28" y="88" width="44" height="6" rx="3" fill="#fff" />
    </svg>
  )
}
