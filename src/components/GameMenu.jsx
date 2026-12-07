import { motion } from 'framer-motion'
import { Images } from 'lucide-react'
import { GAMES } from '../games'
import { RoundBtn } from './ui'
import { sfx } from '../lib/audio'
import { useSize } from '../lib/store'
import { mascot } from '../lib/fx'
import { useT } from '../lib/i18n'

const WIGGLES = [
  { rotate: [0, -10, 10, 0] },
  { rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] },
  { x: [0, -6, 6, 0] },
  { scale: [1, 1.15, 1] },
  { rotateY: [0, 180, 360] },
  { rotate: [0, -20, 0], y: [0, -4, 0] },
  { scale: [1, 1.2, 1], rotate: [0, 10, 0] },
]

export default function GameMenu({ photo, onBack, onPlay }) {
  const t = useT()
  const [gridRef, size] = useSize()
  const gap = 12
  let best = { c: 4, t: 0 }
  for (let c = 2; c <= 6; c++) {
    const r = Math.ceil(GAMES.length / c)
    const t = Math.min((size.w - gap * (c - 1)) / c, (size.h - gap * (r - 1)) / r)
    if (t > best.t) best = { c, t }
  }
  const tile = Math.floor(Math.min(best.t, 190))
  return (
    <div className="h-full w-full flex flex-col landscape:flex-row items-center gap-4 p-4 pt-3 landscape:pl-4" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="flex landscape:flex-col items-center gap-4 shrink-0 self-stretch landscape:self-center landscape:w-[30%] landscape:max-w-[280px]">
        <RoundBtn label="Elegir otra foto" onClick={onBack} color="linear-gradient(145deg,#60a5fa,#8b5cf6)" size={64}>
          <Images size={30} strokeWidth={2.5} />
        </RoundBtn>
        <motion.div
          className="relative rounded-[28px] overflow-hidden border-[6px] border-white toy-shadow bg-white aspect-square shrink-0"
          style={{ width: 'clamp(90px, 26vmin, 230px)' }}
          initial={{ scale: 0.6, rotate: -8 }}
          animate={{ scale: 1, rotate: [-3, 3, -3] }}
          transition={{ scale: { type: 'spring', stiffness: 260, damping: 14 }, rotate: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
        >
          <img src={photo.url} alt="" className="w-full h-full object-cover" />
        </motion.div>
      </div>

      <div ref={gridRef} className="flex-1 min-h-0 w-full h-full flex items-center justify-center">
        <div className="grid" style={{ gap, gridTemplateColumns: `repeat(${best.c}, ${tile}px)` }}>
          {GAMES.map((g, i) => {
            const Icon = g.icon
            return (
              <motion.button
                key={g.id}
                aria-label={t('g_' + g.id)}
                initial={{ scale: 0, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 16, delay: i * 0.035 }}
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.05, rotate: i % 2 ? 2 : -2 }}
                onClick={() => { sfx.pick(); mascot('wow'); onPlay(g.id) }}
                className="flex flex-col items-center justify-center rounded-[28%] border-[5px] border-white toy-shadow text-white p-2"
                style={{ background: g.color, width: tile, height: tile }}
              >
                <motion.div className="w-[52%] h-[52%] flex items-center justify-center" animate={WIGGLES[i % WIGGLES.length]} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.8 + (i % 3) * 0.4, ease: 'easeInOut' }}>
                  <Icon strokeWidth={2.4} className="w-full h-full drop-shadow" />
                </motion.div>
                <span className="font-bold leading-none mt-1" style={{ fontSize: Math.max(12, Math.min(22, tile * 0.14)), textShadow: '0 2px 0 rgba(0,0,0,.15)' }}>{t('g_' + g.id)}</span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
