import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { WALL_IDS, Wallpaper } from './wallpapers'
import { setWall, wallStore } from './osStore'
import { sfx } from '../lib/audio'
import { burst } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'

/** Fondos: elegir el dibujo del escritorio. */
export default function WallsApp() {
  const t = useT()
  const wall = useStore(wallStore)
  return (
    <div className="absolute inset-0 overflow-y-auto no-scrollbar p-4" style={{ background: 'linear-gradient(#ecfeff,#e0f2fe)', touchAction: 'pan-y' }}>
      <div className="grid gap-4 mx-auto" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(260px,42vw),1fr))', maxWidth: 1000 }}>
        {WALL_IDS.map((id, i) => (
          <motion.button
            key={id}
            aria-label={id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.06, type: 'spring' }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => { if (id === wall) return; sfx.magic(); setWall(id); burst(e.clientX, e.clientY, { count: 16 }); say(t('s_wallpaper')) }}
            className={`relative aspect-video rounded-3xl overflow-hidden border-[6px] toy-shadow ${wall === id ? 'border-yellow-300' : 'border-white'}`}
          >
            <Wallpaper id={id} />
            {wall === id && (
              <div className="absolute top-2 right-2 w-11 h-11 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center text-white"><Check size={26} strokeWidth={3.5} /></div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
