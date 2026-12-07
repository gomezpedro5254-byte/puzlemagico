import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { appById } from './Desktop'
import { sfx } from '../lib/audio'
import { useT } from '../lib/i18n'

/** Ventana de juguete: sale del ícono y tiene una X grande para cerrarla. */
export default function Window({ id, rect, onClose, children }) {
  const t = useT()
  const app = appById(id)
  const vw = window.innerWidth, vh = window.innerHeight
  const from = rect
    ? { x: rect.left + rect.width / 2 - vw / 2, y: rect.top + rect.height / 2 - vh / 2, scale: Math.max(0.08, rect.width / vw), opacity: 0.3, borderRadius: 60 }
    : { scale: 0.9, opacity: 0 }
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden app-bg"
      initial={from}
      animate={{ x: 0, y: 0, scale: 1, opacity: 1, borderRadius: 0 }}
      exit={{ ...from, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
    >
      <div className="dots-bg absolute inset-0 pointer-events-none" />
      <div className="relative shrink-0 h-[52px] flex items-center gap-2 pl-2 pr-[76px] border-b-4 border-white/80" style={{ background: app?.color, marginTop: 'env(safe-area-inset-top)' }}>
        <motion.button
          aria-label="Cerrar"
          whileTap={{ scale: 0.85 }}
          onClick={() => { sfx.slide(); onClose() }}
          className="w-11 h-11 rounded-full bg-rose-500 border-[3px] border-white flex items-center justify-center text-white toy-shadow-sm"
        >
          <X size={26} strokeWidth={3.4} />
        </motion.button>
        {app && <div className="w-9 h-9 rounded-lg border-2 border-white/90 p-0.5" style={{ background: 'rgba(255,255,255,.25)' }}><app.art /></div>}
        <span className="font-bold text-white text-xl truncate" style={{ textShadow: '0 2px 0 rgba(0,0,0,.2)' }}>{t(id)}</span>
      </div>
      <div className="relative flex-1 min-h-0">{children}</div>
    </motion.div>
  )
}
