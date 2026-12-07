import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Power, Star } from 'lucide-react'
import { ParentLock } from '../components/Home'
import ParentGate from '../components/ParentGate'
import ParentPanel from '../components/ParentPanel'
import AnalogClock, { digital, timePhrase } from './Clock'
import { Wallpaper } from './wallpapers'
import { CalcTileArt, ClockTileArt, MusicTileArt, PathsTileArt, StuffTileArt, WriteTileArt, FishArt, LearnTileArt, PaintTileArt, PetTileArt, PipesTileArt, PuzzleArt, WallsTileArt } from './arts'
import { nameStore, wallStore } from './osStore'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'

export const OS_APPS = [
  { id: 'puzzle', art: PuzzleArt, color: 'linear-gradient(145deg,#f472b6,#8b5cf6)' },
  { id: 'pet', art: PetTileArt, color: 'linear-gradient(160deg,#fde68a,#f472b6)' },
  { id: 'music', art: MusicTileArt, color: 'linear-gradient(160deg,#fdba74,#db2777)' },
  { id: 'learn', art: LearnTileArt, color: 'linear-gradient(160deg,#f9a8d4,#a855f7)' },
  { id: 'write', art: WriteTileArt, color: 'linear-gradient(160deg,#fde047,#f97316)' },
  { id: 'clock', art: ClockTileArt, color: 'linear-gradient(160deg,#c4b5fd,#6366f1)' },
  { id: 'paint', art: PaintTileArt, color: 'linear-gradient(160deg,#fdba74,#ef4444)' },
  { id: 'pipes', art: PipesTileArt, color: 'linear-gradient(160deg,#86efac,#0d9488)' },
  { id: 'paths', art: PathsTileArt, color: 'linear-gradient(160deg,#f0abfc,#7c3aed)' },
  { id: 'aquarium', art: FishArt, color: 'linear-gradient(160deg,#38bdf8,#1d4ed8)' },
  { id: 'calc', art: CalcTileArt, color: 'linear-gradient(160deg,#93c5fd,#1e40af)' },
  { id: 'stuff', art: StuffTileArt, color: 'linear-gradient(160deg,#fef08a,#f59e0b)' },
  { id: 'walls', art: WallsTileArt, color: 'linear-gradient(160deg,#a5f3fc,#0891b2)' },
]
export const appById = (id) => OS_APPS.find((a) => a.id === id)

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const iv = setInterval(() => setNow(new Date()), 10000); return () => clearInterval(iv) }, [])
  return now
}

export function AppIcon({ app, size, onOpen, label }) {
  return (
    <motion.button
      aria-label={label}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.88 }}
      onClick={(e) => onOpen(app.id, e.currentTarget.getBoundingClientRect(), e)}
      className="flex flex-col items-center gap-1"
      style={{ width: size }}
    >
      <div className="rounded-[26%] border-[5px] border-white toy-shadow p-[8%] w-full aspect-square" style={{ background: app.color }}>
        <app.art />
      </div>
      <span className="font-bold text-white text-center leading-tight px-2 py-0.5 rounded-full bg-black/25" style={{ fontSize: Math.max(13, Math.min(20, size * 0.15)) }}>{label}</span>
    </motion.button>
  )
}

export default function Desktop({ gallery, onOpen, onShutdown }) {
  const t = useT()
  const wall = useStore(wallStore)
  const name = useStore(nameStore)
  const now = useNow()
  const [start, setStart] = useState(false)
  const [gate, setGate] = useState(false)
  const [parent, setParent] = useState(false)
  const total = (now.getHours() % 12) * 60 + now.getMinutes()

  const open = (id, rect, e) => {
    setStart(false)
    sfx.snap()
    mascot('happy')
    if (e) burst(e.clientX, e.clientY, { count: 8 })
    onOpen(id, rect)
  }
  const sayTime = () => {
    sfx.tick()
    const m = now.getMinutes()
    say(timePhrase(now.getHours(), m, t.lang))
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Wallpaper id={wall} />

      {/* nombre de la compu */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 px-5 py-2 rounded-full bg-white/70 backdrop-blur font-bold text-violet-700 toy-shadow-sm whitespace-nowrap" style={{ fontSize: 'clamp(16px,3.4vmin,28px)', marginTop: 'env(safe-area-inset-top)' }}>
        {name ? t('compuOf', { name }) : t('myCompu')}
      </div>

      {/* íconos */}
      <div className="absolute inset-x-0 top-[64px] bottom-[84px] flex items-center justify-center p-3">
        <div className="grid gap-x-[3vmin] gap-y-[2.5vmin]" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(84px,16vmin,150px), clamp(84px,16vmin,150px)))', justifyContent: 'center', width: '100%', maxWidth: 980 }}>
          {OS_APPS.map((a, i) => (
            <motion.div key={a.id} initial={{ scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.05 * i }} className="flex justify-center">
              <AppIcon app={a} size={Math.round(Math.min(150, Math.max(84, Math.min(window.innerWidth, window.innerHeight) * 0.16)))} label={t(a.id)} onOpen={open} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* barra de tareas */}
      <div className="absolute inset-x-0 bottom-0 h-[76px] flex items-center gap-3 bg-white/55 backdrop-blur border-t-4 border-white/80" style={{ paddingLeft: 'clamp(76px,13vmin,110px)', paddingRight: 'clamp(76px,13vmin,110px)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <motion.button
          aria-label={t('start')}
          whileTap={{ scale: 0.85 }}
          animate={{ rotate: start ? 72 : 0 }}
          onClick={() => { sfx.pop(); setStart(!start) }}
          className="w-[60px] h-[60px] rounded-2xl flex items-center justify-center border-4 border-white toy-shadow-sm"
          style={{ background: 'linear-gradient(145deg,#fde047,#f59e0b)' }}
        >
          <Star size={34} fill="#fff" stroke="#fff" />
        </motion.button>
        <div className="flex-1 flex items-center gap-2 overflow-hidden">
          {OS_APPS.slice(0, 4).map((a) => (
            <motion.button key={a.id} aria-label={t(a.id)} whileTap={{ scale: 0.85 }} onClick={(e) => open(a.id, e.currentTarget.getBoundingClientRect(), e)} className="hidden sm:block w-12 h-12 rounded-xl border-[3px] border-white p-1 shrink-0" style={{ background: a.color }}>
              <a.art />
            </motion.button>
          ))}
        </div>
        <button aria-label={t('clock')} onClick={sayTime} className="flex items-center gap-2 bg-white/80 rounded-2xl pl-1 pr-3 py-1 border-[3px] border-white">
          <div className="w-12 h-12"><AnalogClock total={total} /></div>
          <span className="font-bold text-violet-700 text-xl tabular-nums">{digital(now.getHours(), now.getMinutes())}</span>
        </button>
      </div>

      {/* menú de inicio */}
      <AnimatePresence>
        {start && (
          <>
            <motion.div key="bg" className="absolute inset-0 z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStart(false)} />
            <motion.div
              key="menu"
              className="absolute z-30 bottom-[84px] rounded-[28px] bg-white/90 backdrop-blur border-[5px] border-white toy-shadow p-3 flex flex-col gap-2"
              style={{ left: 'clamp(76px,13vmin,110px)', width: 'min(340px, 80vw)', maxHeight: 'calc(100% - 110px)' }}
              initial={{ y: 40, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="overflow-y-auto no-scrollbar flex flex-col gap-1" style={{ touchAction: 'pan-y' }}>
                {OS_APPS.map((a) => (
                  <button key={a.id} onClick={(e) => open(a.id, e.currentTarget.getBoundingClientRect(), e)} className="flex items-center gap-3 rounded-2xl px-2 py-1.5 hover:bg-violet-100 active:bg-violet-200 text-left">
                    <div className="w-11 h-11 rounded-xl border-[3px] border-white p-1 shrink-0 toy-shadow-sm" style={{ background: a.color }}><a.art /></div>
                    <span className="font-bold text-violet-800 text-lg">{t(a.id)}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => { setStart(false); onShutdown() }} className="flex items-center gap-3 rounded-2xl px-3 py-2 bg-rose-100 text-rose-600 font-bold text-lg">
                <Power size={26} /> {t('shutdown')}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ParentLock onUnlock={() => { sfx.magic(); setGate(true) }} />
      <AnimatePresence>
        {gate && <ParentGate key="gate" onPass={() => { setGate(false); setParent(true) }} onCancel={() => setGate(false)} />}
        {parent && <ParentPanel key="panel" gallery={gallery} onClose={() => setParent(false)} />}
      </AnimatePresence>
    </div>
  )
}
