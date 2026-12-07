import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fish, Image as ImageIcon, Music, Play, Square, Trash2, X } from 'lucide-react'
import { playTape, removeTape, tapesStore } from './recordings'
import { sfx } from '../lib/audio'
import { mascot } from '../lib/fx'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'

const EMO = { fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' }
const FISH_KEY = 'pm.fish'
const loadFish = () => { try { return JSON.parse(localStorage.getItem(FISH_KEY)) || [] } catch { return [] } }
const TABS = [
  { id: 'photos', label: 'st_photos', icon: ImageIcon, color: '#ec4899' },
  { id: 'fish', label: 'st_fish', icon: Fish, color: '#0ea5e9' },
  { id: 'songs', label: 'st_songs', icon: Music, color: '#f97316' },
]
const TAPE_COLORS = ['#f472b6', '#60a5fa', '#facc15', '#4ade80', '#a78bfa', '#fb923c']

/** Botón de borrar que pide tocar dos veces. */
function DeleteBtn({ onDelete, size = 56 }) {
  const [sure, setSure] = useState(false)
  useEffect(() => { if (!sure) return; const id = setTimeout(() => setSure(false), 2500); return () => clearTimeout(id) }, [sure])
  return (
    <motion.button
      aria-label="delete"
      whileTap={{ scale: 0.86 }}
      animate={sure ? { scale: [1, 1.15, 1] } : { scale: 1 }}
      transition={sure ? { repeat: Infinity, duration: 0.6 } : {}}
      onClick={(e) => { e.stopPropagation(); if (sure) { sfx.puff(); onDelete() } else { sfx.boing(); setSure(true) } }}
      className="rounded-full border-4 border-white text-white flex items-center justify-center toy-shadow-sm shrink-0"
      style={{ width: size, height: size, background: sure ? '#dc2626' : '#fb7185' }}
    >
      <Trash2 size={size * 0.45} />
    </motion.button>
  )
}

function Empty() {
  const t = useT()
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-6">
      <motion.span style={EMO} className="text-7xl" animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}>📦</motion.span>
      <p className="font-bold text-violet-700 text-xl max-w-sm">{t('st_empty')}</p>
    </div>
  )
}

function Grid({ items, onOpen, bg }) {
  if (!items.length) return <Empty />
  return (
    <div className="h-full overflow-y-auto no-scrollbar p-3" style={{ touchAction: 'pan-y' }}>
      <div className="grid gap-3 mx-auto" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(150px,28vw),1fr))', maxWidth: 1000 }}>
        {items.map((it, i) => (
          <motion.button key={it.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: Math.min(i, 12) * 0.04, type: 'spring' }} whileTap={{ scale: 0.92 }}
            onClick={() => { sfx.pop(); onOpen(it) }}
            className="aspect-square rounded-3xl border-[5px] border-white toy-shadow overflow-hidden p-1" style={{ background: bg }}>
            <img src={it.url} alt="" className="w-full h-full object-contain" draggable={false} />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function Viewer({ item, bg, onClose, onDelete }) {
  return (
    <motion.div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 p-4 bg-black/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.img src={item.url} alt="" draggable={false} onClick={(e) => e.stopPropagation()} initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}
        className="rounded-[28px] border-[6px] border-white toy-shadow object-contain" style={{ background: bg, maxWidth: '100%', maxHeight: 'calc(100% - 90px)', minWidth: 'min(300px,80vw)' }} />
      <div className="flex gap-4" onClick={(e) => e.stopPropagation()}>
        <motion.button aria-label="close" whileTap={{ scale: 0.86 }} onClick={onClose} className="w-14 h-14 rounded-full bg-violet-500 border-4 border-white text-white flex items-center justify-center toy-shadow-sm"><X size={28} strokeWidth={3} /></motion.button>
        <DeleteBtn onDelete={onDelete} />
      </div>
    </motion.div>
  )
}

function Songs() {
  const tapes = useStore(tapesStore)
  const [playing, setPlaying] = useState(null)
  const [lit, setLit] = useState(-1)
  const stopRef = useRef(null)
  useEffect(() => () => stopRef.current?.(), [])
  const stop = () => { stopRef.current?.(); stopRef.current = null; setPlaying(null); setLit(-1) }
  const play = (tp) => {
    stop()
    setPlaying(tp.id)
    stopRef.current = playTape(tp.notes, { onNote: (i) => setLit(i), onEnd: () => { setPlaying(null); setLit(-1); mascot('happy') } })
  }
  if (!tapes.length) return <Empty />
  return (
    <div className="h-full overflow-y-auto no-scrollbar p-3" style={{ touchAction: 'pan-y' }}>
      <div className="grid gap-3 mx-auto" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(280px,90vw),1fr))', maxWidth: 1000 }}>
        {tapes.map((tp, k) => {
          const on = playing === tp.id
          const c = TAPE_COLORS[k % TAPE_COLORS.length]
          return (
            <motion.div key={tp.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: Math.min(k, 10) * 0.05, type: 'spring' }}
              className="rounded-3xl border-[5px] border-white toy-shadow p-3 flex items-center gap-3" style={{ background: `linear-gradient(150deg, ${c}, ${c}bb)` }}>
              {/* casete */}
              <div className="relative flex-1 h-[70px] rounded-2xl bg-white/85 flex items-center justify-center gap-6">
                {[0, 1].map((r) => (
                  <motion.div key={r} className="w-10 h-10 rounded-full border-[6px] flex items-center justify-center" style={{ borderColor: c }} animate={on ? { rotate: 360 } : { rotate: 0 }} transition={on ? { repeat: Infinity, duration: 1.2, ease: 'linear' } : {}}>
                    <div className="w-2 h-4 rounded-full" style={{ background: c }} />
                  </motion.div>
                ))}
                <div className="absolute bottom-1 inset-x-3 flex gap-1 justify-center">
                  {Array.from({ length: 8 }, (_, i) => <span key={i} className="w-2 h-2 rounded-full" style={{ background: on && lit === i ? c : '#e2e8f0' }} />)}
                </div>
              </div>
              <motion.button aria-label="play" whileTap={{ scale: 0.86 }} onClick={() => (on ? stop() : play(tp))} className="w-14 h-14 rounded-full bg-emerald-500 border-4 border-white text-white flex items-center justify-center toy-shadow-sm shrink-0">
                {on ? <Square size={24} fill="#fff" /> : <Play size={28} fill="#fff" />}
              </motion.button>
              <DeleteBtn size={48} onDelete={() => { if (on) stop(); removeTape(tp.id) }} />
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/** Mis cosas: todo lo que creó, junto en un solo lugar. */
export default function StuffApp({ gallery }) {
  const t = useT()
  const [tab, setTab] = useState('photos')
  const [fish, setFish] = useState(loadFish)
  const [open, setOpen] = useState(null)
  const photos = gallery?.userPhotos || []
  const bg = tab === 'fish' ? 'linear-gradient(#7dd3fc,#2563eb)' : '#fff'

  const del = async () => {
    const it = open
    setOpen(null)
    if (tab === 'photos') await gallery.remove(it.id)
    else {
      const left = loadFish().filter((f) => f.id !== it.id)
      try { localStorage.setItem(FISH_KEY, JSON.stringify(left)) } catch { /* */ }
      setFish(left)
    }
  }

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: 'linear-gradient(#fef3c7,#fce7f3)' }}>
      <div className="shrink-0 flex justify-center gap-2 p-2 overflow-x-auto no-scrollbar">
        {TABS.map((m) => (
          <motion.button key={m.id} whileTap={{ scale: 0.9 }} onClick={() => { sfx.pop(); setTab(m.id); setOpen(null) }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold border-4 whitespace-nowrap ${tab === m.id ? 'text-white border-white toy-shadow-sm' : 'bg-white/80 border-transparent'}`}
            style={{ background: tab === m.id ? m.color : undefined, color: tab === m.id ? '#fff' : m.color, fontSize: 'clamp(15px,2.6vmin,22px)' }}>
            <m.icon size={24} strokeWidth={2.8} /> {t(m.label)}
          </motion.button>
        ))}
      </div>
      <div className="relative flex-1 min-h-0">
        {tab === 'photos' && <Grid items={photos} onOpen={setOpen} bg={bg} />}
        {tab === 'fish' && <Grid items={fish} onOpen={setOpen} bg={bg} />}
        {tab === 'songs' && <Songs />}
        <AnimatePresence>{open && <Viewer key={open.id} item={open} bg={bg} onClose={() => setOpen(null)} onDelete={del} />}</AnimatePresence>
      </div>
    </div>
  )
}
