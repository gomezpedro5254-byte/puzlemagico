import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Delete, Keyboard, Trash2, Volume2 } from 'lucide-react'
import { ALPHABET, WORDS } from '../apps/learn/glyphs'
import { nameStore } from './osStore'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { say } from '../lib/speak'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'

const EMO = { fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' }
const RAINBOW = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899']
const VOWELS = 'AEIOU'
const MAX = 14

/** Quita tildes pero deja la Ñ. */
const plain = (s) => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ')

// Palabras cortas extra que reconoce al escribir libre.
const EXTRA = {
  es: { MAMÁ: '👩', PAPÁ: '👨', SOL: '☀️', LUNA: '🌙', GATO: '🐱', PERRO: '🐶', CASA: '🏠', FLOR: '🌸', AMOR: '❤️', PEZ: '🐟', OSO: '🐻', MAR: '🌊', TREN: '🚂', AUTO: '🚗', PAN: '🍞', LEÓN: '🦁', PATO: '🦆', MONO: '🐵', VACA: '🐮', HOLA: '👋', SAPO: '🐸', RANA: '🐸', NENE: '👶', NENA: '👧', ABUELA: '👵', ABUELO: '👴', TORTA: '🎂', UVA: '🍇', MANZANA: '🍎', ÁRBOL: '🌳', NUBE: '☁️', ESTRELLA: '⭐' },
  it: { MAMMA: '👩', PAPÀ: '👨', SOLE: '☀️', LUNA: '🌙', GATTO: '🐱', CANE: '🐶', CASA: '🏠', FIORE: '🌸', AMORE: '❤️', PESCE: '🐟', ORSO: '🐻', MARE: '🌊', TRENO: '🚂', AUTO: '🚗', PANE: '🍞', LEONE: '🦁', ANATRA: '🦆', CIAO: '👋', RANA: '🐸', NONNA: '👵', NONNO: '👴', TORTA: '🎂', MELA: '🍎', ALBERO: '🌳', STELLA: '⭐' },
  en: { MOM: '👩', DAD: '👨', SUN: '☀️', MOON: '🌙', CAT: '🐱', DOG: '🐶', HOUSE: '🏠', FLOWER: '🌸', LOVE: '❤️', FISH: '🐟', BEAR: '🐻', SEA: '🌊', TRAIN: '🚂', CAR: '🚗', BREAD: '🍞', LION: '🦁', DUCK: '🦆', HI: '👋', FROG: '🐸', BABY: '👶', CAKE: '🎂', APPLE: '🍎', TREE: '🌳', STAR: '⭐', PIG: '🐷', COW: '🐮' },
}

function useWordMap(lang) {
  return useMemo(() => {
    const m = new Map()
    for (const [w, e] of Object.values(WORDS[lang] || {})) if (!w.includes(' ')) m.set(plain(w), e)
    for (const [w, e] of Object.entries(EXTRA[lang] || {})) m.set(plain(w), e)
    return m
  }, [lang])
}

/** Copiar: palabras cortas con dibujito (y su nombre primero, si está puesto). */
function copyList(lang, name) {
  const abc = new Set([...(ALPHABET[lang] || ALPHABET.es), ' '])
  const ok = (w) => [...plain(w)].every((c) => abc.has(c))
  const list = Object.values(WORDS[lang] || {}).filter(([w]) => w.length <= 6 && !w.includes(' ') && !w.includes('-')).map(([w, e]) => ({ w, e }))
  const extra = Object.entries(EXTRA[lang] || {}).filter(([w]) => w.length <= 5).map(([w, e]) => ({ w: w[0] + w.slice(1).toLowerCase(), e }))
  const all = [...list, ...extra].filter((x) => ok(x.w)).sort(() => Math.random() - 0.5)
  const n = name && /^[\p{L} ]+$/u.test(name) && plain(name).replace(/ /g, '').length <= 10 && ok(name) ? [{ w: name, e: '👑', name: true }] : []
  return [...n, ...all]
}

function Keys({ lang, onKey, glow }) {
  const letters = ALPHABET[lang] || ALPHABET.es
  return (
    <div className="grid gap-[1vmin] w-full mx-auto" style={{ gridTemplateColumns: `repeat(${letters.length > 24 ? 9 : 7}, minmax(0,1fr))`, maxWidth: 980 }}>
      {letters.map((L, i) => {
        const g = glow === L
        const v = VOWELS.includes(L)
        return (
          <motion.button
            key={L}
            whileTap={{ scale: 0.85, y: 3 }}
            animate={g ? { scale: [1, 1.12, 1] } : { scale: 1 }}
            transition={g ? { repeat: Infinity, duration: 0.8 } : {}}
            onClick={(e) => onKey(L, e)}
            className="rounded-2xl border-4 font-bold flex items-center justify-center toy-shadow-sm"
            style={{
              background: v ? RAINBOW[i % 8] : '#fff',
              color: v ? '#fff' : RAINBOW[i % 8],
              borderColor: g ? '#fde047' : v ? '#fff' : RAINBOW[i % 8] + '55',
              boxShadow: g ? '0 0 0 5px #fde04799' : undefined,
              fontSize: 'clamp(22px,4.6vmin,44px)',
              height: 'clamp(44px,8.5vmin,80px)',
            }}
          >
            {L}
          </motion.button>
        )
      })}
    </div>
  )
}

function CopyPaper({ target, pos }) {
  return (
    <div className="w-full rounded-[28px] bg-white border-[5px] border-amber-200 toy-shadow-sm px-4 flex items-center justify-center gap-1 flex-wrap" style={{ minHeight: 'clamp(80px,17vmin,150px)' }}>
      {target.map((c, i) => (
        <motion.span key={i} animate={i < pos ? { scale: [1.4, 1], y: [-14, 0] } : { scale: 1 }} className="relative font-bold" style={{ color: i < pos ? RAINBOW[i % 8] : '#e2e8f0', fontSize: 'clamp(40px,10vmin,96px)', lineHeight: 1.1 }}>
          {c === ' ' ? ' ' : c}
          {i === pos && <motion.span className="absolute left-1 right-1 -bottom-1 h-2 rounded-full bg-amber-400" animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 0.9 }} />}
        </motion.span>
      ))}
    </div>
  )
}

function Paper({ chars, emoji }) {
  return (
    <div className="relative w-full rounded-[28px] bg-white border-[5px] border-sky-200 toy-shadow-sm px-4 flex items-center justify-center gap-1 overflow-hidden" style={{ minHeight: 'clamp(80px,17vmin,150px)', backgroundImage: 'repeating-linear-gradient(transparent 0 calc(50% - 2px), #bae6fd calc(50% - 2px) 50%, transparent 50% 100%)' }}>
      <div className="relative flex items-center justify-center gap-1 flex-wrap">
        <AnimatePresence initial={false}>
          {chars.map((c, i) => (
            <motion.span key={i + c} initial={{ scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }} className="font-bold" style={{ color: RAINBOW[i % 8], fontSize: 'clamp(40px,10vmin,96px)', lineHeight: 1.1 }}>
              {c === ' ' ? ' ' : c}
            </motion.span>
          ))}
        </AnimatePresence>
        {<motion.span className="w-1.5 rounded-full bg-violet-400 self-center" style={{ height: 'clamp(40px,9vmin,80px)' }} animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} />}
      </div>
      <AnimatePresence>
        {emoji && (
          <motion.span key={emoji} style={{ ...EMO, fontSize: 'clamp(44px,11vmin,100px)' }} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring' }} className="ml-3">
            {emoji}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

const Btn = ({ onClick, color, children, label }) => (
  <motion.button aria-label={label} whileTap={{ scale: 0.86 }} onClick={onClick} className="w-14 h-14 rounded-full border-4 border-white text-white flex items-center justify-center toy-shadow-sm shrink-0" style={{ background: color }}>
    {children}
  </motion.button>
)

function Free() {
  const t = useT()
  const name = useStore(nameStore)
  const words = useWordMap(t.lang)
  const [chars, setChars] = useState([])
  const text = chars.join('')
  const isName = name && plain(text) === plain(name)
  const emoji = isName ? '👑' : words.get(plain(text)) || null
  useEffect(() => {
    if (!emoji) return
    sfx.good(); mascot('happy')
    const id = setTimeout(() => say(text.toLowerCase()), 250)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emoji, text])
  const key = (L, e) => {
    if (chars.length >= MAX) { sfx.boing(); return }
    sfx.tick(); say(L.toLowerCase())
    setChars((c) => [...c, L])
    burst(e.clientX, e.clientY, { count: 4, spread: 40 })
  }
  return (
    <div className="h-full flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2">
        <Paper chars={chars} emoji={emoji} />
      </div>
      <div className="flex justify-center gap-3">
        <Btn label="speak" color="#0ea5e9" onClick={() => { if (text.trim()) say(text.toLowerCase()); else sfx.boing() }}><Volume2 size={28} /></Btn>
        <Btn label="space" color="#a78bfa" onClick={() => { if (chars.length && chars.at(-1) !== ' ' && chars.length < MAX) { sfx.tick(); setChars((c) => [...c, ' ']) } }}><span className="w-7 h-2 rounded bg-white block" /></Btn>
        <Btn label="back" color="#f59e0b" onClick={() => { sfx.slide(); setChars((c) => c.slice(0, -1)) }}><Delete size={28} /></Btn>
        <Btn label="clear" color="#fb7185" onClick={() => { sfx.puff(); setChars([]) }}><Trash2 size={26} /></Btn>
      </div>
      <div className="flex-1 min-h-0 flex items-end pb-1" style={{ paddingLeft: 'clamp(64px,11vmin,96px)', paddingRight: 'clamp(64px,11vmin,96px)' }}><Keys lang={t.lang} onKey={key} /></div>
    </div>
  )
}

function CopyWord() {
  const t = useT()
  const name = useStore(nameStore)
  const list = useMemo(() => copyList(t.lang, name), [t.lang, name])
  const [idx, setIdx] = useState(0)
  const [pos, setPos] = useState(0)
  const [shake, setShake] = useState(0)
  const item = list[idx % list.length]
  const target = [...item.w.toUpperCase()]
  const need = plain(target[pos] || '')
  const done = pos >= target.length
  useEffect(() => { const id = setTimeout(() => say(item.w.toLowerCase()), 300); return () => clearTimeout(id) }, [item])
  const key = (L, e) => {
    if (done) return
    if (L === need) {
      sfx.tick(); say(L.toLowerCase())
      burst(e.clientX, e.clientY, { count: 5, spread: 40 })
      let next = pos + 1
      while (target[next] === ' ') next++
      setPos(next)
      if (next >= target.length) {
        setTimeout(() => { sfx.win(); mascot('happy'); burst(window.innerWidth / 2, window.innerHeight * 0.3, { count: 30, spread: 200 }); say(item.name ? t('s_yourName', { name: item.w }) : t('s_youWrote', { w: item.w.toLowerCase() })) }, 300)
        setTimeout(() => { setIdx((i) => i + 1); setPos(0) }, 3200)
      }
    } else {
      sfx.boop()
      setShake((s) => s + 1)
    }
  }
  return (
    <div className="h-full flex flex-col gap-3 p-3">
      <div className="flex items-center justify-center gap-3">
        <motion.button key={idx} initial={{ scale: 0 }} animate={{ scale: 1 }} onClick={() => say(item.w.toLowerCase())} className="shrink-0 rounded-3xl bg-white border-4 border-amber-200 toy-shadow-sm flex items-center justify-center" style={{ ...EMO, width: 'clamp(70px,15vmin,130px)', height: 'clamp(70px,15vmin,130px)', fontSize: 'clamp(44px,10vmin,90px)' }}>
          {item.e}
        </motion.button>
        <motion.div className="flex-1 min-w-0" animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : {}} key={'s' + shake}>
          <CopyPaper target={target} pos={pos} />
        </motion.div>
      </div>
      <div className="flex justify-center gap-3">
        <Btn label="speak" color="#0ea5e9" onClick={() => say(item.w.toLowerCase())}><Volume2 size={28} /></Btn>
        <Btn label="next" color="#a78bfa" onClick={() => { sfx.slide(); setIdx((i) => i + 1); setPos(0) }}><span style={EMO} className="text-2xl">⏭️</span></Btn>
      </div>
      <div className="flex-1 min-h-0 flex items-end pb-1" style={{ paddingLeft: 'clamp(64px,11vmin,96px)', paddingRight: 'clamp(64px,11vmin,96px)' }}><Keys lang={t.lang} onKey={key} glow={done ? null : need} /></div>
    </div>
  )
}

/** Escribir: teclado gigante para jugar a escribir y copiar palabras. */
export default function WriteApp() {
  const t = useT()
  const [mode, setMode] = useState('copy')
  const MODES = [
    { id: 'copy', label: 'w_copy', icon: Copy, color: '#f59e0b' },
    { id: 'free', label: 'w_free', icon: Keyboard, color: '#0ea5e9' },
  ]
  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: 'linear-gradient(#fefce8,#e0f2fe)' }}>
      <div className="shrink-0 flex justify-center gap-2 p-2">
        {MODES.map((m) => (
          <motion.button key={m.id} whileTap={{ scale: 0.9 }} onClick={() => { sfx.pop(); setMode(m.id) }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold border-4 whitespace-nowrap ${mode === m.id ? 'text-white border-white toy-shadow-sm' : 'bg-white/80 border-transparent'}`}
            style={{ background: mode === m.id ? m.color : undefined, color: mode === m.id ? '#fff' : m.color, fontSize: 'clamp(15px,2.6vmin,22px)' }}>
            <m.icon size={24} strokeWidth={2.8} /> {t(m.label)}
          </motion.button>
        ))}
      </div>
      <div className="flex-1 min-h-0">{mode === 'copy' ? <CopyWord key={t.lang} /> : <Free key={t.lang} />}</div>
    </div>
  )
}
