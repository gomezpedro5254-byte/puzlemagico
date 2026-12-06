import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, X } from 'lucide-react'

export default function ParentPanel({ gallery, onClose }) {
  const [confirmAll, setConfirmAll] = useState(false)
  const photos = gallery.userPhotos
  return (
    <motion.div className="fixed inset-0 z-[100] bg-slate-900/50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="bg-white rounded-3xl w-full max-w-2xl max-h-full flex flex-col overflow-hidden shadow-2xl text-slate-700"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Ajustes para adultos</h2>
            <p className="text-sm text-slate-500">{photos.length} foto{photos.length === 1 ? '' : 's'} guardada{photos.length === 1 ? '' : 's'} en este dispositivo. Toca una para borrarla.</p>
          </div>
          <button onClick={onClose} className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center" aria-label="Cerrar"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4" style={{ touchAction: 'pan-y' }}>
          {photos.length === 0 ? (
            <p className="text-center text-slate-400 py-10">No hay fotos guardadas. Las 4 ilustraciones incluidas no se pueden borrar.</p>
          ) : (
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))' }}>
              {photos.map((p) => (
                <motion.button layout key={p.id} onClick={() => gallery.remove(p.id)} className="relative aspect-square rounded-2xl overflow-hidden group" aria-label="Borrar foto">
                  <img src={p.url} alt="" className="w-full h-full object-cover" />
                  <span className="absolute inset-0 bg-red-500/0 group-hover:bg-red-500/30 transition-colors" />
                  <span className="absolute top-1.5 right-1.5 w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center shadow"><Trash2 size={18} /></span>
                </motion.button>
              ))}
            </div>
          )}
        </div>
        {photos.length > 0 && (
          <div className="p-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => { if (confirmAll) { gallery.clear(); setConfirmAll(false) } else setConfirmAll(true) }}
              className={`px-5 py-3 rounded-full font-semibold text-white ${confirmAll ? 'bg-red-600' : 'bg-red-400'}`}
            >
              {confirmAll ? '¿Seguro? Toca otra vez para borrar todas' : 'Borrar todas las fotos'}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
