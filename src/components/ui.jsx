import { createContext, useContext } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { sfx } from '../lib/audio'

export function RoundBtn({ onClick, children, color = '#8b5cf6', active = false, size = 56, className = '', label, silent, ...rest }) {
  return (
    <motion.button
      aria-label={label}
      whileTap={{ scale: 0.86 }}
      whileHover={{ scale: 1.06 }}
      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      onClick={(e) => { if (!silent) sfx.tap(); onClick?.(e) }}
      className={`relative shrink-0 rounded-full flex items-center justify-center text-white toy-shadow-sm border-4 ${active ? 'border-yellow-300' : 'border-white'} ${className}`}
      style={{ width: size, height: size, background: color }}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

/** Miniatura de grilla (c x r) para representar la cantidad de piezas sin texto. */
export function GridGlyph({ c, r, size = 26, color = '#fff' }) {
  const g = 1.5
  const max = Math.max(c, r)
  const cell = (size - g * (max - 1)) / max
  const w = c * cell + (c - 1) * g, h = r * cell + (r - 1) * g
  const rects = []
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++)
    rects.push(<rect key={x + '-' + y} x={x * (cell + g)} y={y * (cell + g)} width={cell} height={cell} rx={Math.min(3, cell / 3)} fill={color} />)
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{rects}</svg>
}

/** Selector de opciones grande con número + dibujito. */
export function OptionPicker({ options, value, onChange, color = '#ec4899' }) {
  return (
    <div className="flex items-center gap-1.5 bg-white/70 rounded-full p-1.5 toy-shadow-sm overflow-x-auto no-scrollbar max-w-full">
      {options.map((o) => {
        const on = o.value === value
        return (
          <motion.button
            key={o.value}
            whileTap={{ scale: 0.85 }}
            animate={{ scale: on ? 1.08 : 1 }}
            onClick={() => { sfx.tap(); onChange(o.value) }}
            className="shrink-0 h-12 min-w-12 px-2 rounded-full flex items-center gap-1.5 justify-center font-bold text-lg"
            style={{ background: on ? color : 'transparent', color: on ? '#fff' : color, border: on ? '3px solid #fde047' : '3px solid transparent' }}
          >
            {o.glyph}
            <span>{o.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

export const ToolbarContext = createContext(null)
/** Los juegos dibujan sus controles en la barra superior con este portal. */
export function Toolbar({ children }) {
  const el = useContext(ToolbarContext)
  return el ? createPortal(children, el) : null
}
