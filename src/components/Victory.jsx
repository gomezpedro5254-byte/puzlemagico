import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { House, LayoutGrid, RotateCcw } from 'lucide-react'
import { RoundBtn } from './ui'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const COLORS = ['#f43f5e', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899']

/** Confeti en canvas: tocar la pantalla lanza más. */
function useConfetti(canvasRef) {
  const parts = useRef([])
  const api = useRef(null)
  useEffect(() => {
    const c = canvasRef.current
    const g = c.getContext('2d')
    let raf
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      c.width = innerWidth * dpr
      c.height = innerHeight * dpr
    }
    resize()
    window.addEventListener('resize', resize)
    const spawn = (x, y, n, up = 1) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * (up ? 1.6 : Math.PI * 2)
        const v = 5 + Math.random() * 9
        parts.current.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
          w: 7 + Math.random() * 8, h: 4 + Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0], life: 1,
          round: Math.random() < 0.3,
        })
      }
      if (parts.current.length > 700) parts.current.splice(0, parts.current.length - 700)
    }
    api.current = spawn
    spawn(innerWidth * 0.15, innerHeight, 70)
    spawn(innerWidth * 0.85, innerHeight, 70)
    setTimeout(() => spawn(innerWidth * 0.5, innerHeight * 0.3, 80, 0), 350)
    const loop = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, innerWidth, innerHeight)
      for (const p of parts.current) {
        p.vy += 0.22
        p.vx *= 0.99
        p.vy *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.r += p.vr
        if (p.y > innerHeight + 30) p.life = 0
        g.save()
        g.translate(p.x, p.y)
        g.rotate(p.r)
        g.fillStyle = p.c
        if (p.round) {
          g.beginPath(); g.arc(0, 0, p.h, 0, 6.28); g.fill()
        } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1)
        g.restore()
      }
      parts.current = parts.current.filter((p) => p.life > 0)
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [canvasRef])
  return api
}

let balloonId = 0
const newBalloon = () => ({
  id: ++balloonId,
  x: 4 + Math.random() * 88,
  c: COLORS[(Math.random() * COLORS.length) | 0],
  d: 7 + Math.random() * 5,
  s: 0.8 + Math.random() * 0.5,
  born: Date.now(),
})

function Balloon({ b, onPop }) {
  return (
    <motion.button
      aria-label="Globo"
      className="absolute bottom-0 pointer-events-auto"
      style={{ left: b.x + '%', width: 70 * b.s, touchAction: 'manipulation' }}
      initial={{ y: '20vh' }}
      animate={{ y: '-120vh', x: [0, 18, -18, 0] }}
      transition={{ y: { duration: b.d, ease: 'linear' }, x: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }}
      onPointerDown={(e) => { e.stopPropagation(); onPop(b.id, e) }}
      exit={{ scale: 1.6, opacity: 0, transition: { duration: 0.12 } }}
    >
      <svg viewBox="0 0 60 100" className="w-full drop-shadow-md">
        <path d="M30 66 Q26 80 32 90 Q36 96 30 100" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
        <ellipse cx="30" cy="32" rx="26" ry="32" fill={b.c} />
        <polygon points="25,64 35,64 30,70" fill={b.c} />
        <ellipse cx="20" cy="20" rx="6" ry="10" fill="#fff" opacity="0.45" transform="rotate(-20 20 20)" />
      </svg>
    </motion.button>
  )
}

export default function Victory({ photo, onReplay, onMenu, onHome }) {
  const canvasRef = useRef(null)
  const spawn = useConfetti(canvasRef)
  const [balloons, setBalloons] = useState(() => Array.from({ length: 7 }, newBalloon))

  useEffect(() => {
    sfx.win()
    mascot('happy', 3000)
    const iv = setInterval(() => setBalloons((l) => (l.length < 12 ? [...l, newBalloon()] : l)), 900)
    const gc = setInterval(() => setBalloons((l) => l.filter((b) => Date.now() - b.born < b.d * 1000)), 1000)
    return () => { clearInterval(iv); clearInterval(gc) }
  }, [])

  const pop = (id, e) => {
    setBalloons((l) => l.filter((b) => b.id !== id))
    if (e) {
      sfx.pop()
      burst(e.clientX, e.clientY, { count: 10, spread: 70, kind: 'dot', size: 14 })
      spawn.current?.(e.clientX, e.clientY, 25, 0)
      mascot('happy')
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[85] flex flex-col items-center justify-center gap-6 overflow-hidden game-area"
      style={{ background: 'radial-gradient(circle at 50% 45%, rgba(255,250,220,.92), rgba(250,232,255,.9) 60%, rgba(221,214,254,.95))' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onPointerDown={(e) => { spawn.current?.(e.clientX, e.clientY, 30, 0); sfx.sparkle() }}
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="spin-slow rounded-full"
          style={{ width: '150vmax', height: '150vmax', background: 'repeating-conic-gradient(rgba(255,214,90,.28) 0 10deg, transparent 10deg 20deg)' }}
        />
      </div>

      <motion.div
        className="relative rounded-[36px] overflow-hidden border-[8px] border-white"
        style={{ width: 'min(62vmin, 440px)', height: 'min(62vmin, 440px)' }}
        initial={{ scale: 0, rotate: -20 }}
        animate={{
          scale: 1,
          rotate: 0,
          boxShadow: ['0 0 30px 8px rgba(255,215,0,.6)', '0 0 70px 22px rgba(255,190,240,.9)', '0 0 30px 8px rgba(255,215,0,.6)'],
        }}
        transition={{ scale: { type: 'spring', stiffness: 200, damping: 12 }, rotate: { type: 'spring', stiffness: 200, damping: 12 }, boxShadow: { duration: 1.8, repeat: Infinity } }}
      >
        <img src={photo.url} alt="" className="w-full h-full object-cover" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,.75) 48%, transparent 62%)' }}
          animate={{ x: ['-120%', '120%'] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8 }}
        />
      </motion.div>

      <div className="absolute inset-0 pointer-events-none">
        {balloons.map((b) => <Balloon key={b.id} b={b} onPop={pop} />)}
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      <motion.div className="relative flex gap-5" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} onPointerDown={(e) => e.stopPropagation()}>
        <RoundBtn label="Inicio" onClick={onHome} color="linear-gradient(145deg,#60a5fa,#8b5cf6)" size={72}>
          <House size={34} strokeWidth={2.6} />
        </RoundBtn>
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
          <RoundBtn label="Otra vez" onClick={onReplay} color="linear-gradient(145deg,#4ade80,#16a34a)" size={92}>
            <RotateCcw size={46} strokeWidth={2.8} />
          </RoundBtn>
        </motion.div>
        <RoundBtn label="Juegos" onClick={onMenu} color="linear-gradient(145deg,#fb7185,#ec4899)" size={72}>
          <LayoutGrid size={34} strokeWidth={2.6} />
        </RoundBtn>
      </motion.div>
    </motion.div>
  )
}
