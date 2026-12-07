import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Power, Star } from 'lucide-react'
import { PetArt } from '../components/Mascot'
import { sfx } from '../lib/audio'
import { useT } from '../lib/i18n'

/** Arranque: la compu se prende, los animalitos se despiertan. Tocar para saltear. */
export function Boot({ onDone }) {
  const t = useT()
  useEffect(() => {
    const a = setTimeout(() => sfx.magic(), 300)
    const b = setTimeout(() => sfx.snap(), 1900)
    const c = setTimeout(onDone, 2500)
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <motion.div className="fixed inset-0 z-[150] flex flex-col items-center justify-center gap-6" style={{ background: 'radial-gradient(circle at 50% 40%,#6d28d9,#1e1b4b)' }} onClick={onDone} initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.5 }}>
      <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }} className="relative">
        <div className="rounded-[30px] border-[8px] border-white bg-gradient-to-br from-sky-300 to-violet-400 flex items-center justify-center" style={{ width: 'clamp(140px,30vmin,240px)', height: 'clamp(100px,22vmin,170px)' }}>
          <Star size={64} fill="#fde047" stroke="#a16207" strokeWidth={1.5} />
        </div>
        <div className="mx-auto w-1/4 h-4 bg-white" /><div className="mx-auto w-1/2 h-3 rounded-full bg-white" />
        <motion.div className="absolute -left-[22%] bottom-0 w-[38%]" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}><PetArt kind="cat" mood="happy" /></motion.div>
        <motion.div className="absolute -right-[22%] bottom-0 w-[38%]" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}><PetArt kind="dog" mood="happy" wag /></motion.div>
      </motion.div>
      <motion.h1 className="font-bold text-white" style={{ fontSize: 'clamp(26px,6vmin,52px)' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>{t('world')}</motion.h1>
      <div className="flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.3, type: 'spring' }}>
            <Star size={30} fill="#fde047" stroke="#fde047" />
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

/** Apagado: la pantalla se cierra como una tele vieja; un botón grande la vuelve a prender. */
export function PowerOff({ onOn }) {
  useEffect(() => { sfx.slide(); setTimeout(() => sfx.yawn(), 200) }, [])
  return (
    <motion.div className="fixed inset-0 z-[150] bg-black flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="absolute bg-white" initial={{ width: '100%', height: '100%', opacity: 0.9 }} animate={{ width: ['100%', '100%', '0%'], height: ['100%', '2px', '2px'], opacity: [0.9, 1, 0] }} transition={{ duration: 0.7, times: [0, 0.5, 1] }} />
      <motion.button
        aria-label="Prender"
        onClick={() => { sfx.magic(); onOn() }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [1, 1.08, 1], opacity: 1 }}
        transition={{ delay: 0.9, scale: { duration: 1.6, repeat: Infinity }, opacity: { delay: 0.9 } }}
        className="rounded-full flex items-center justify-center text-emerald-300 border-[6px] border-emerald-300"
        style={{ width: 'clamp(110px,24vmin,180px)', height: 'clamp(110px,24vmin,180px)', boxShadow: '0 0 40px #34d39988, inset 0 0 30px #34d39955' }}
      >
        <Power size={64} strokeWidth={2.6} />
      </motion.button>
    </motion.div>
  )
}
