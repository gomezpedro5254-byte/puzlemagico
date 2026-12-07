import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Globe, KeyRound, Mic, Monitor, Trash2, Volume2, X } from 'lucide-react'
import { nameStore, setName } from '../os/osStore'
import { addBonus, limitStore, pinStore, remaining, resetToday, setLimit, setPin, usageStore } from '../lib/playtime'
import { useStore } from '../lib/store'
import { LANGS, setLang, useT } from '../lib/i18n'
import { getVoiceName, say, setTone, setVoiceName, TONES, toneStore, voicesFor, voicesStore } from '../lib/speak'

const LIMITS = [20, 30, 40, 60, 90, 0]

function Flag({ l }) {
  const [a, b, c] = l.flag
  return (
    <span className="inline-flex w-7 h-5 rounded overflow-hidden border border-slate-200" style={{ flexDirection: l.vertical ? 'row' : 'column' }}>
      <span className="flex-1" style={{ background: a }} /><span className="flex-1" style={{ background: b }} /><span className="flex-1" style={{ background: c }} />
    </span>
  )
}

function NameSection() {
  const t = useT()
  const name = useStore(nameStore)
  const [v, setV] = useState(name)
  return (
    <section className="rounded-2xl bg-violet-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Monitor size={18} /> {t('compuName')}</h3>
      <p className="text-sm text-slate-500 mt-1">{t('compuNameHint')}</p>
      <input
        value={v}
        maxLength={16}
        placeholder={t('namePh')}
        onChange={(e) => { setV(e.target.value); setName(e.target.value) }}
        className="mt-3 w-full max-w-xs rounded-xl border-2 border-violet-200 px-3 py-2 text-lg font-semibold text-violet-700 outline-none focus:border-violet-500 bg-white"
      />
      <p className="text-sm text-violet-600 mt-2 font-semibold">{v.trim() ? t('compuOf', { name: v.trim() }) : t('myCompu')}</p>
    </section>
  )
}

function LangSection() {
  const t = useT()
  return (
    <section className="rounded-2xl bg-sky-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Globe size={18} /> {t('language')}</h3>
      <div className="flex flex-wrap gap-2 mt-3">
        {LANGS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLang(l.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border-2 flex items-center gap-2 ${t.lang === l.id ? 'bg-sky-500 border-sky-500 text-white' : 'bg-white border-sky-200 text-sky-700'}`}
          >
            <Flag l={l} /> {l.name}
          </button>
        ))}
      </div>
    </section>
  )
}

function VoiceSection() {
  const t = useT()
  useStore(voicesStore)
  const voices = voicesFor(t.lang)
  const chosen = getVoiceName(t.lang)
  const tone = useStore(toneStore)
  const test = () => say(t('s_voiceTest'), { force: true })
  return (
    <section className="rounded-2xl bg-pink-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Mic size={18} /> {t('voice')}</h3>
      <p className="text-sm text-slate-500 mt-1">{voices.length ? t('voiceHint') : t('noVoice')}</p>
      {voices.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => { setVoiceName(t.lang, ''); setTimeout(test, 50) }} className={`px-3 py-2 rounded-full text-sm font-semibold border-2 ${!chosen ? 'bg-pink-500 border-pink-500 text-white' : 'bg-white border-pink-200 text-pink-700'}`}>
            {t('autoVoice')}
          </button>
          {voices.map((v) => (
            <button key={v.name} onClick={() => { setVoiceName(t.lang, v.name); setTimeout(test, 50) }} className={`px-3 py-2 rounded-full text-sm font-semibold border-2 ${chosen === v.name ? 'bg-pink-500 border-pink-500 text-white' : 'bg-white border-pink-200 text-pink-700'}`}>
              {v.name.replace(/^(Microsoft|Google)\s*/i, '').replace(/\s*[-–(].*$/, '')}
            </button>
          ))}
          <button onClick={test} className="px-3 py-2 rounded-full text-sm font-semibold bg-white border-2 border-slate-200 flex items-center gap-1"><Volume2 size={16} /> {t('tryVoice')}</button>
        </div>
      )}
      {voices.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-sm font-semibold text-slate-600">{t('tone')}:</span>
          {Object.keys(TONES).map((k) => (
            <button key={k} onClick={() => { setTone(k); setTimeout(test, 50) }} className={`px-3 py-2 rounded-full text-sm font-semibold border-2 ${tone === k ? 'bg-violet-500 border-violet-500 text-white' : 'bg-white border-violet-200 text-violet-700'}`}>
              {t('tone_' + k)}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500 mt-3">{t('voiceInstall')}</p>
    </section>
  )
}

function TimeSection() {
  const t = useT()
  const usage = useStore(usageStore)
  const limit = useStore(limitStore)
  const left = remaining(usage, limit)
  return (
    <section className="rounded-2xl bg-violet-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={18} /> {t('playTime')}</h3>
      <p className="text-sm text-slate-500 mt-1">
        {t('playedToday', { m: Math.floor(usage.used / 60) })}{' '}
        {limit ? (left > 0 ? t('leftMin', { m: Math.ceil(left / 60) }) : t('timeOver')) : t('noLimitDot')}
        {' '}{t('sleepNote')}
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        {LIMITS.map((m) => (
          <button
            key={m}
            onClick={() => setLimit(m)}
            className={`px-3 py-2 rounded-full text-sm font-semibold border-2 ${limit === m ? 'bg-violet-500 border-violet-500 text-white' : 'bg-white border-violet-200 text-violet-700'}`}
          >
            {m ? `${m} min` : t('noLimit')}
          </button>
        ))}
      </div>
      {limit > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => addBonus(10)} className="px-3 py-2 rounded-full text-sm font-semibold bg-emerald-500 text-white">{t('plusToday', { m: 10 })}</button>
          <button onClick={() => addBonus(20)} className="px-3 py-2 rounded-full text-sm font-semibold bg-emerald-500 text-white">{t('plusToday', { m: 20 })}</button>
          <button onClick={resetToday} className="px-3 py-2 rounded-full text-sm font-semibold bg-white border-2 border-slate-200">{t('resetDay')}</button>
        </div>
      )}
    </section>
  )
}

function PinSection() {
  const t = useT()
  const pin = useStore(pinStore)
  const [draft, setDraft] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <section className="rounded-2xl bg-amber-50 p-4">
      <h3 className="font-bold text-slate-800 flex items-center gap-2"><KeyRound size={18} /> {t('parentPin')}</h3>
      <p className="text-sm text-slate-500 mt-1">{pin ? t('pinOn') : t('pinOff')}</p>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <input
          value={draft}
          onChange={(e) => { setDraft(e.target.value.replace(/\D/g, '').slice(0, 4)); setMsg('') }}
          inputMode="numeric"
          type="password"
          placeholder={t('pinDigits')}
          className="w-32 px-3 py-2 rounded-xl border-2 border-amber-200 text-lg tracking-widest select-text"
          style={{ userSelect: 'text' }}
        />
        <button
          disabled={draft.length !== 4}
          onClick={() => { setPin(draft); setDraft(''); setMsg(t('pinSaved')) }}
          className="px-4 py-2 rounded-full text-sm font-semibold bg-amber-500 text-white disabled:opacity-40"
        >
          {pin ? t('changePin') : t('savePin')}
        </button>
        {pin && <button onClick={() => { setPin(''); setMsg(t('pinRemoved')) }} className="px-4 py-2 rounded-full text-sm font-semibold bg-white border-2 border-slate-200">{t('removePin')}</button>}
        {msg && <span className="text-sm text-emerald-600 font-semibold">{msg}</span>}
      </div>
    </section>
  )
}

export default function ParentPanel({ gallery, onClose }) {
  const t = useT()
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
          <h2 className="text-xl font-bold text-slate-800">{t('adultSettings')}</h2>
          <button onClick={onClose} className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center" aria-label="X"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" style={{ touchAction: 'pan-y' }}>
          <LangSection />
          <NameSection />
          <VoiceSection />
          <TimeSection />
          <PinSection />
          <section>
            <h3 className="font-bold text-slate-800">{t('savedPhotos')}</h3>
            <p className="text-sm text-slate-500 mb-3">{t('photosCount', { n: photos.length })}</p>
            {photos.length === 0 ? (
              <p className="text-center text-slate-400 py-6">{t('noPhotos')}</p>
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
              {confirmAll ? t('sureDelete') : t('deleteAll')}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
