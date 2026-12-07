import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Images, Lock, Sparkles } from 'lucide-react'
import ParentPanel from './ParentPanel'
import ParentGate from './ParentGate'
import { sfx } from '../lib/audio'
import { mascot } from '../lib/fx'

const TITLE = 'PuzleMágico'
const TITLE_COLORS = ['#ec4899', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6']

function Title() {
  return (
    <h1 className="flex font-bold leading-none" style={{ fontSize: 'clamp(34px, 8vmin, 72px)' }}>
      {TITLE.split('').map((ch, i) => (
        <motion.span
          key={i}
          style={{ color: TITLE_COLORS[i % TITLE_COLORS.length], WebkitTextStroke: '2px white', textShadow: '0 4px 0 rgba(76,29,149,.25)' }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.09, ease: 'easeInOut' }}
        >
          {ch}
        </motion.span>
      ))}
    </h1>
  )
}

function BigPick({ icon: Icon, color, onFile, capture, label }) {
  const ref = useRef(null)
  return (
    <>
      <motion.button
        aria-label={label}
        whileTap={{ scale: 0.88 }}
        whileHover={{ scale: 1.05 }}
        animate={{ rotate: [0, -2, 2, 0] }}
        transition={{ rotate: { duration: 3, repeat: Infinity } }}
        onClick={() => { sfx.tap(); ref.current?.click() }}
        className="rounded-[36px] flex items-center justify-center text-white border-[6px] border-white toy-shadow"
        style={{ background: color, width: 'clamp(110px, 24vmin, 190px)', height: 'clamp(110px, 24vmin, 190px)' }}
      >
        <Icon strokeWidth={2.4} style={{ width: '55%', height: '55%' }} />
      </motion.button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        {...(capture ? { capture: 'environment' } : {})}
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f) }}
      />
    </>
  )
}

/** Candado discreto: hay que mantenerlo presionado 2 segundos. */
function ParentLock({ onUnlock }) {
  const [holding, setHolding] = useState(false)
  const timer = useRef(null)
  const start = () => {
    setHolding(true)
    timer.current = setTimeout(() => { setHolding(false); onUnlock() }, 2000)
  }
  const stop = () => { clearTimeout(timer.current); setHolding(false) }
  return (
    <button
      aria-label="Ajustes para adultos"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed top-3 left-3 z-[60] w-12 h-12 rounded-full flex items-center justify-center text-violet-400/60 bg-white/30"
      style={{ marginTop: 'env(safe-area-inset-top)', touchAction: 'none' }}
    >
      <Lock size={20} />
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
        <motion.circle
          cx="24" cy="24" r="21" fill="none" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round"
          initial={false}
          animate={{ pathLength: holding ? 1 : 0, opacity: holding ? 1 : 0 }}
          transition={{ pathLength: { duration: holding ? 2 : 0.2, ease: 'linear' } }}
        />
      </svg>
    </button>
  )
}

export default function Home({ gallery, onPick }) {
  const [busy, setBusy] = useState(false)
  const [parent, setParent] = useState(false)
  const [gate, setGate] = useState(false)

  const handleFile = async (file) => {
    setBusy(true)
    mascot('wow', 3000)
    try {
      const p = await gallery.add(file)
      sfx.snap()
      await onPick(p)
    } catch {
      sfx.wrong()
      mascot('think')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="h-full w-full flex flex-col landscape:flex-row items-center gap-4 p-4 pt-16 landscape:pt-4 landscape:pl-6" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="flex flex-col items-center gap-4 landscape:gap-6 landscape:w-[42%] landscape:justify-center landscape:h-full shrink-0">
        <Title />
        <div className="flex gap-4 sm:gap-6">
          <BigPick icon={Camera} color="linear-gradient(145deg,#fb7185,#ec4899)" capture onFile={handleFile} label="Sacar foto" />
          <BigPick icon={Images} color="linear-gradient(145deg,#60a5fa,#8b5cf6)" onFile={handleFile} label="Elegir foto" />
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full landscape:h-full overflow-y-auto no-scrollbar rounded-[32px] bg-white/45 p-3 landscape:mt-14" style={{ touchAction: 'pan-y' }}>
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(96px, 20vmin, 150px), 1fr))' }}>
          {gallery.photos.map((p, i) => (
            <motion.button
              key={p.id}
              layout
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: Math.min(i, 12) * 0.03 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { sfx.pick(); onPick(p) }}
              className="aspect-square rounded-[26px] overflow-hidden border-[5px] border-white toy-shadow-sm bg-white"
            >
              <img src={p.url} alt="" className="w-full h-full object-cover" draggable={false} />
            </motion.button>
          ))}
        </div>
      </div>

      <ParentLock onUnlock={() => { sfx.magic(); setGate(true) }} />

      <AnimatePresence>
        {busy && (
          <motion.div className="fixed inset-0 z-[70] bg-violet-900/30 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ rotate: { duration: 1.2, repeat: Infinity, ease: 'linear' }, scale: { duration: 0.8, repeat: Infinity } }} className="text-yellow-300">
              <Sparkles size={96} strokeWidth={2.2} />
            </motion.div>
          </motion.div>
        )}
        {gate && <ParentGate key="gate" onPass={() => { setGate(false); setParent(true) }} onCancel={() => setGate(false)} />}
        {parent && <ParentPanel key="panel" gallery={gallery} onClose={() => setParent(false)} />}
      </AnimatePresence>
    </div>
  )
}
