import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, KeyRound, Trash2, X } from 'lucide-react'
import { addBonus, limitStore, pinStore, remaining, resetToday, setLimit, setPin, usageStore } from '../lib/playtime'
import { useStore } from '../lib/store'

const LIMITS = [20, 30, 40, 60, 90, 0]

function TimeSection() {
  const usage = useStore(usageStore)
  const limit = useStore(limitStore)
  const left = remaining(usage, limit)
  return (
    <section className="rounded-2xl bg-violet-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={18} /> Tiempo de juego por día</h3>
      <p className="text-sm text-slate-500 mt-1">
        Hoy jugó {Math.floor(usage.used / 60)} min.{' '}
        {limit ? (left > 0 ? `Le quedan ${Math.ceil(left / 60)} min.` : 'Ya se terminó el tiempo de hoy.') : 'Sin límite.'}
        {' '}Cuando se termina, el gatito y el perrito se van a dormir.
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        {LIMITS.map((m) => (
          <button
            key={m}
            onClick={() => setLimit(m)}
            className={`px-3 py-2 rounded-full text-sm font-semibold border-2 ${limit === m ? 'bg-violet-500 border-violet-500 text-white' : 'bg-white border-violet-200 text-violet-700'}`}
          >
            {m ? `${m} min` : 'Sin límite'}
          </button>
        ))}
      </div>
      {limit > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => addBonus(10)} className="px-3 py-2 rounded-full text-sm font-semibold bg-emerald-500 text-white">+10 min hoy</button>
          <button onClick={() => addBonus(20)} className="px-3 py-2 rounded-full text-sm font-semibold bg-emerald-500 text-white">+20 min hoy</button>
          <button onClick={resetToday} className="px-3 py-2 rounded-full text-sm font-semibold bg-white border-2 border-slate-200">Reiniciar el día</button>
        </div>
      )}
    </section>
  )
}

function PinSection() {
  const pin = useStore(pinStore)
  const [draft, setDraft] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <section className="rounded-2xl bg-amber-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><KeyRound size={18} /> PIN de padres</h3>
      <p className="text-sm text-slate-500 mt-1">
        {pin ? 'Hay un PIN configurado. Se pide para entrar acá y para dar más tiempo.' : 'Sin PIN, se pide resolver una multiplicación. Con un PIN de 4 números es más seguro.'}
      </p>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <input
          value={draft}
          onChange={(e) => { setDraft(e.target.value.replace(/\D/g, '').slice(0, 4)); setMsg('') }}
          inputMode="numeric"
          type="password"
          placeholder="4 números"
          className="w-32 px-3 py-2 rounded-xl border-2 border-amber-200 text-lg tracking-widest select-text"
          style={{ userSelect: 'text' }}
        />
        <button
          disabled={draft.length !== 4}
          onClick={() => { setPin(draft); setDraft(''); setMsg('PIN guardado.') }}
          className="px-4 py-2 rounded-full text-sm font-semibold bg-amber-500 text-white disabled:opacity-40"
        >
          {pin ? 'Cambiar PIN' : 'Guardar PIN'}
        </button>
        {pin && <button onClick={() => { setPin(''); setMsg('PIN quitado.') }} className="px-4 py-2 rounded-full text-sm font-semibold bg-white border-2 border-slate-200">Quitar PIN</button>}
        {msg && <span className="text-sm text-emerald-600 font-semibold">{msg}</span>}
      </div>
    </section>
  )
}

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
          <h2 className="text-xl font-bold text-slate-800">Ajustes para adultos</h2>
          <button onClick={onClose} className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center" aria-label="Cerrar"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" style={{ touchAction: 'pan-y' }}>
          <TimeSection />
          <PinSection />
          <section>
            <h3 className="font-bold text-slate-800">Fotos guardadas</h3>
            <p className="text-sm text-slate-500 mb-3">{photos.length} en este dispositivo. Toca una para borrarla.</p>
            {photos.length === 0 ? (
              <p className="text-center text-slate-400 py-6">No hay fotos guardadas. Las ilustraciones incluidas no se pueden borrar.</p>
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
          </section>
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
