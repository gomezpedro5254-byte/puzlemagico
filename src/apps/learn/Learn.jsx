import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, House, Volume2 } from 'lucide-react'
import { RoundBtn } from '../../components/ui'
import { ALPHABET, LETTERS, NUMBERS, QUIZ_SKIP, WORDS, numName, resample, toPath } from './glyphs'
import { useT } from '../../lib/i18n'
import { sfx } from '../../lib/audio'
import { burst, mascot } from '../../lib/fx'
import { say } from '../../lib/speak'
import { shuffle } from '../../lib/store'

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
const KEY = 'pm.learn'
const loadDone = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const saveDone = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* */ } }
const RAINBOW = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6']
const COUNT_THINGS = ['🍎', '🐟', '⭐', '🐞', '🎈', '🍓', '🐥', '🌸', '🚗', '🍪']

// ======================= TRAZAR =======================
function Trace({ set }) {
  const t = useT()
  const lang = t.lang
  const table = set === 'letters' ? LETTERS : NUMBERS
  const keys = set === 'letters' ? ALPHABET[lang] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
  const W = WORDS[lang]
  const [done, setDone] = useState(loadDone)
  const [idx, setIdx] = useState(() => Math.max(0, keys.findIndex((k) => !loadDone()[set + k])))
  const key = keys[idx]
  const strokes = useMemo(() => table[key].map((s) => resample(s)), [table, key])
  const [si, setSi] = useState(0)
  const [prog, setProg] = useState(0)
  const [finished, setFinished] = useState(false)
  const svgRef = useRef(null)
  const stripRef = useRef(null)
  const touching = useRef(false)

  useEffect(() => {
    setSi(0); setProg(0); setFinished(false)
    const tm = setTimeout(() => say(set === 'letters' ? key : numName(+key, lang)), 300)
    stripRef.current?.children[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    return () => clearTimeout(tm)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const toSvg = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 120 - 10, ((e.clientY - r.top) / r.height) * 120 - 10]
  }

  const track = (e) => {
    if (finished || !touching.current) return
    const p = toSvg(e)
    const pts = strokes[si]
    const tol = 12
    let best = prog
    for (let j = prog; j < Math.min(pts.length, prog + 7); j++) {
      if (Math.hypot(pts[j][0] - p[0], pts[j][1] - p[1]) < tol) best = j
    }
    if (prog === 0 && best === 0 && Math.hypot(pts[0][0] - p[0], pts[0][1] - p[1]) < 14) best = 1
    if (best > prog) {
      setProg(best)
      sfx.sparkle()
      if (best >= pts.length - 1) {
        // trazo terminado
        sfx.good()
        const r = svgRef.current.getBoundingClientRect()
        const end = pts[pts.length - 1]
        burst(r.left + ((end[0] + 10) / 120) * r.width, r.top + ((end[1] + 10) / 120) * r.height, { count: 8, size: 18 })
        if (si + 1 < strokes.length) { setSi(si + 1); setProg(0) }
        else complete()
      }
    }
  }

  const complete = () => {
    setFinished(true)
    setProg(0)
    sfx.win()
    mascot('happy', 2500)
    const nd = { ...done, [set + key]: true }
    setDone(nd); saveDone(nd)
    const r = svgRef.current.getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, { count: 24, spread: 180 })
    if (set === 'letters') {
      const [w] = W[key]
      setTimeout(() => say(t('s_letterWord', { L: key, w })), 250)
    } else {
      const n = +key
      setTimeout(() => say(n === 0 ? t('s_zero') : Array.from({ length: n }, (_, i) => numName(i + 1, lang)).join(', ')), 250)
    }
  }

  const go = (d) => { sfx.tap(); setIdx((i) => (i + d + keys.length) % keys.length) }
  const cur = strokes[si]
  const hintPts = cur.filter((_, i) => i % 3 === 0).concat([cur[cur.length - 1]])
  const thing = useMemo(() => COUNT_THINGS[Math.floor(Math.random() * COUNT_THINGS.length)], [key])

  return (
    <div className="h-full w-full flex flex-col">
      {/* tira de letras */}
      <div ref={stripRef} className="shrink-0 flex gap-1.5 overflow-x-auto no-scrollbar px-3 py-1" style={{ touchAction: 'pan-x' }}>
        {keys.map((k, i) => (
          <button key={k} onClick={() => { sfx.tick(); setIdx(i) }} className="shrink-0 w-11 h-11 rounded-xl font-bold text-xl border-[3px]" style={{ background: i === idx ? '#8b5cf6' : done[set + k] ? '#bbf7d0' : '#fff', color: i === idx ? '#fff' : '#6d28d9', borderColor: i === idx ? '#fde047' : '#fff' }}>
            {k}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center gap-3 px-2 pb-2">
        <RoundBtn label="Anterior" onClick={() => go(-1)} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={56}><ArrowLeft size={28} strokeWidth={3} /></RoundBtn>
        <div className="relative h-full aspect-square max-w-[calc(100%-140px)] flex items-center justify-center">
          <motion.svg
            ref={svgRef}
            viewBox="-10 -10 120 120"
            className="w-full h-full max-h-full rounded-[32px] bg-white/80 border-[6px] border-white toy-shadow game-area"
            onPointerDown={(e) => { touching.current = true; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ } track(e) }}
            onPointerMove={track}
            onPointerUp={() => { touching.current = false }}
            onPointerCancel={() => { touching.current = false }}
            animate={finished ? { scale: [1, 1.06, 1], rotate: [0, -3, 3, 0] } : {}}
            transition={{ duration: 0.6 }}
          >
            {/* renglones */}
            <path d="M-10 10 H110 M-10 90 H110" stroke="#c4b5fd" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M-10 50 H110" stroke="#e9d5ff" strokeWidth="1" strokeDasharray="3 3" />
            {/* guía */}
            {strokes.map((s, i) => <path key={'g' + i} d={toPath(s)} stroke="#ede9fe" strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            {!finished && <path d={toPath(cur)} stroke="#c4b5fd" strokeWidth="2.5" fill="none" strokeDasharray="1 5" strokeLinecap="round" />}
            {/* trazos hechos */}
            {strokes.map((s, i) => (finished || i < si) && <path key={'d' + i} d={toPath(s)} stroke={RAINBOW[i % RAINBOW.length]} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            {!finished && prog > 0 && <path d={toPath(cur.slice(0, prog + 1))} stroke={RAINBOW[si % RAINBOW.length]} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {/* punto de partida + ayuda */}
            {!finished && prog === 0 && (
              <>
                <motion.circle r="5" fill="#f472b6" opacity=".8" animate={{ cx: hintPts.map((p) => p[0]), cy: hintPts.map((p) => p[1]), opacity: [0, 0.9, 0.9, 0] }} transition={{ duration: 0.12 * hintPts.length, repeat: Infinity, repeatDelay: 1.2, ease: 'linear' }} />
                <motion.circle cx={cur[0][0]} cy={cur[0][1]} r="8" fill="#22c55e" stroke="#fff" strokeWidth="2.5" animate={{ r: [7, 9.5, 7] }} transition={{ duration: 1, repeat: Infinity }} />
                <text x={cur[0][0]} y={cur[0][1] + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" pointerEvents="none">{si + 1}</text>
              </>
            )}
            {!finished && prog > 0 && <circle cx={cur[prog][0]} cy={cur[prog][1]} r="7" fill="#fff" stroke={RAINBOW[si % RAINBOW.length]} strokeWidth="3" />}
          </motion.svg>

          {/* premio */}
          <AnimatePresence>
            {finished && (
              <motion.button
                key="prize"
                onClick={() => (set === 'letters' ? say(t('s_letterWord', { L: key, w: W[key][0] })) : say(numName(+key, lang)))}
                className="absolute -bottom-2 left-1/2 bg-white rounded-[28px] border-[5px] border-yellow-300 toy-shadow px-4 py-2 flex items-center gap-3"
                style={{ x: '-50%' }}
                initial={{ scale: 0, y: 40 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 }}
              >
                {set === 'letters' ? (
                  <>
                    <span style={{ fontFamily: EMOJI_FONT, fontSize: 'clamp(36px,8vmin,64px)' }}>{W[key][1]}</span>
                    <span className="font-bold text-slate-700" style={{ fontSize: 'clamp(22px,5vmin,40px)' }}>
                      <span className="text-pink-500">{W[key][0][0]}</span>{W[key][0].slice(1)}
                    </span>
                  </>
                ) : (
                  <span className="flex flex-wrap justify-center max-w-[60vw]" style={{ fontFamily: EMOJI_FONT, fontSize: 'clamp(24px,5vmin,40px)' }}>
                    {+key === 0 ? <span className="text-slate-400 font-bold">0</span> : Array.from({ length: +key }, (_, i) => (
                      <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.25 }}>{thing}</motion.span>
                    ))}
                  </span>
                )}
                <Volume2 className="text-violet-400" size={22} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <motion.div animate={finished ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 1, repeat: Infinity }}>
          <RoundBtn label="Siguiente" onClick={() => go(1)} color={finished ? 'linear-gradient(145deg,#4ade80,#16a34a)' : 'linear-gradient(145deg,#c4b5fd,#8b5cf6)'} size={56}><ArrowRight size={28} strokeWidth={3} /></RoundBtn>
        </motion.div>
      </div>
    </div>
  )
}

// ======================= CONTAR =======================
function Count() {
  const t = useT()
  const [level, setLevel] = useState(4)
  const [round, setRound] = useState(0)
  const data = useMemo(() => {
    const n = 1 + Math.floor(Math.random() * level)
    const thing = COUNT_THINGS[Math.floor(Math.random() * COUNT_THINGS.length)]
    const slots = shuffle(Array.from({ length: 15 }, (_, i) => i)).slice(0, n)
    const items = slots.map((s) => ({ s, dx: Math.random() * 30 - 15, dy: Math.random() * 30 - 15, rot: Math.random() * 30 - 15 }))
    const opts = new Set([n])
    while (opts.size < 3) { const o = Math.max(1, Math.min(10, n + Math.floor(Math.random() * 5) - 2)); opts.add(o) }
    return { n, thing, items, opts: shuffle([...opts]) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])
  const [counted, setCounted] = useState([])
  const [wrong, setWrong] = useState([])
  const [ok, setOk] = useState(false)

  useEffect(() => { setCounted([]); setWrong([]); setOk(false); const t = setTimeout(() => say(t('s_howMany')), 400); return () => clearTimeout(t) }, [round])

  const tapItem = (i, e) => {
    if (counted.includes(i)) return
    const c = counted.length + 1
    setCounted([...counted, i])
    say(numName(c, t.lang), { rate: 1.1 })
    sfx.bubble(c * 2)
    burst(e.clientX, e.clientY, { count: 4, size: 14 })
  }
  const choose = (o, e) => {
    if (ok) return
    if (o === data.n) {
      setOk(true)
      sfx.win()
      mascot('happy', 2000)
      burst(e.clientX, e.clientY, { count: 20, spread: 140 })
      say(t('s_yesNum', { n: numName(o, t.lang) }))
      setTimeout(() => { setLevel((l) => Math.min(10, l + 1)); setRound((r) => r + 1) }, 2200)
    } else {
      setWrong([...wrong, o])
      sfx.boop()
      say(t('s_countAgain'))
      setCounted([])
    }
  }
  const all = counted.length === data.n

  return (
    <div className="h-full w-full flex flex-col items-center p-3 gap-3">
      <div className="flex-1 min-h-0 w-full max-w-3xl rounded-[32px] bg-white/70 border-[6px] border-white toy-shadow grid grid-cols-5 grid-rows-3 p-2 game-area">
        {Array.from({ length: 15 }, (_, s) => {
          const i = data.items.findIndex((it) => it.s === s)
          if (i < 0) return <div key={s} />
          const it = data.items[i]
          const k = counted.indexOf(i)
          return (
            <motion.button
              key={round + '-' + s}
              onPointerDown={(e) => tapItem(i, e)}
              className="relative flex items-center justify-center"
              style={{ fontFamily: EMOJI_FONT, fontSize: 'clamp(34px,9vmin,80px)', x: `${it.dx}%`, rotate: it.rot }}
              initial={{ scale: 0 }}
              animate={{ scale: k >= 0 ? [1.3, 1] : 1, y: k >= 0 ? 0 : [0, -4, 0] }}
              transition={{ scale: { type: 'spring', delay: k >= 0 ? 0 : i * 0.06 }, y: { duration: 1.6 + (i % 3) * 0.3, repeat: Infinity } }}
            >
              {data.thing}
              {k >= 0 && <span className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-violet-500 text-white text-lg font-bold flex items-center justify-center border-[3px] border-white" style={{ fontFamily: 'Fredoka, sans-serif' }}>{k + 1}</span>}
            </motion.button>
          )
        })}
      </div>
      <div className="shrink-0 flex gap-4" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {data.opts.map((o) => (
          <motion.button
            key={round + '-' + o}
            onClick={(e) => choose(o, e)}
            animate={wrong.includes(o) ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.35 } : ok && o === data.n ? { scale: [1, 1.25, 1.1] } : all ? { scale: [1, 1.08, 1] } : {}}
            transition={all && !ok ? { duration: 1, repeat: Infinity } : { duration: 0.4 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-[26px] border-[5px] border-white toy-shadow-sm font-bold text-white"
            style={{ width: 'clamp(70px,14vmin,110px)', height: 'clamp(70px,14vmin,110px)', fontSize: 'clamp(34px,8vmin,60px)', background: ok && o === data.n ? 'linear-gradient(145deg,#4ade80,#16a34a)' : 'linear-gradient(145deg,#60a5fa,#7c3aed)' }}
          >
            {o}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ======================= ¿CON QUÉ LETRA EMPIEZA? =======================
function FirstLetter() {
  const t = useT()
  const [round, setRound] = useState(0)
  const data = useMemo(() => {
    const QUIZ = Object.keys(WORDS[t.lang]).filter((k) => !QUIZ_SKIP[t.lang].includes(k))
    const L = QUIZ[Math.floor(Math.random() * QUIZ.length)]
    const opts = new Set([L])
    while (opts.size < 3) opts.add(QUIZ[Math.floor(Math.random() * QUIZ.length)])
    return { L, word: WORDS[t.lang][L][0], emoji: WORDS[t.lang][L][1], opts: shuffle([...opts]) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, t.lang])
  const [wrong, setWrong] = useState([])
  const [ok, setOk] = useState(false)
  const ask = () => say(t('s_whichLetter', { w: data.word }))
  useEffect(() => { setWrong([]); setOk(false); const t = setTimeout(ask, 400); return () => clearTimeout(t) /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [round])

  const choose = (o, e) => {
    if (ok) return
    if (o === data.L) {
      setOk(true); sfx.win(); mascot('happy', 2000)
      burst(e.clientX, e.clientY, { count: 20, spread: 140 })
      say(t('s_yesLetter', { w: data.word, L: data.L }))
      setTimeout(() => setRound((r) => r + 1), 2600)
    } else {
      setWrong([...wrong, o]); sfx.boop()
      say(t('s_noLetter', { L: o, w: data.word }))
    }
  }

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-3 gap-[4vmin]">
      <motion.button
        key={round}
        onClick={ask}
        className="rounded-[36px] bg-white/80 border-[6px] border-white toy-shadow px-8 py-4 flex flex-col items-center"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 14 }}
      >
        <motion.span style={{ fontFamily: EMOJI_FONT, fontSize: 'clamp(70px,20vmin,170px)', lineHeight: 1.1 }} animate={{ y: [0, -8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>{data.emoji}</motion.span>
        <span className="font-bold text-slate-700 flex items-center gap-1" style={{ fontSize: 'clamp(26px,6vmin,48px)' }}>
          <span className={`inline-block min-w-[1.1em] text-center rounded-xl ${ok ? 'text-pink-500' : 'text-violet-300 border-b-4 border-violet-300'}`}>{ok ? data.word[0] : '?'}</span>
          {data.word.slice(1)}
          <Volume2 className="text-violet-400 ml-2" size={26} />
        </span>
      </motion.button>
      <div className="flex gap-4">
        {data.opts.map((o) => (
          <motion.button
            key={round + o}
            onClick={(e) => choose(o, e)}
            animate={wrong.includes(o) ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.35 } : ok && o === data.L ? { scale: [1, 1.25, 1.1] } : { scale: 1 }}
            whileTap={{ scale: 0.9 }}
            className="rounded-[26px] border-[5px] border-white toy-shadow-sm font-bold text-white"
            style={{ width: 'clamp(76px,15vmin,120px)', height: 'clamp(76px,15vmin,120px)', fontSize: 'clamp(40px,9vmin,70px)', background: ok && o === data.L ? 'linear-gradient(145deg,#4ade80,#16a34a)' : 'linear-gradient(145deg,#f472b6,#a855f7)' }}
          >
            {o}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ======================= MENÚ =======================
const ACTS = [
  { id: 'letters', label: 'l_letters', color: 'linear-gradient(145deg,#f472b6,#db2777)', art: <span className="font-bold text-white" style={{ fontSize: '4.2em' }}>A</span> },
  { id: 'numbers', label: 'l_numbers', color: 'linear-gradient(145deg,#60a5fa,#2563eb)', art: <span className="font-bold text-white" style={{ fontSize: '3.6em' }}>123</span> },
  { id: 'count', label: 'l_count', color: 'linear-gradient(145deg,#4ade80,#16a34a)', art: <span style={{ fontFamily: EMOJI_FONT, fontSize: '2.6em', lineHeight: 1 }}>🍎🍎<br />🍎</span> },
  { id: 'first', label: 'l_first', color: 'linear-gradient(145deg,#fbbf24,#ea580c)', art: <span style={{ fontSize: '2.6em' }}><span style={{ fontFamily: EMOJI_FONT }}>🐱</span><span className="font-bold text-white"> G</span></span> },
]

export default function Learn({ onBack }) {
  const t = useT()
  const [act, setAct] = useState(null)
  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px]" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={52}><House size={26} strokeWidth={2.6} /></RoundBtn>
        {act && <RoundBtn label="Volver" onClick={() => setAct(null)} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={52}><ArrowLeft size={26} strokeWidth={3} /></RoundBtn>}
      </div>
      <div className="flex-1 min-h-0 relative">
        {!act && (
          <div className="h-full w-full flex flex-wrap items-center justify-center content-center p-4" style={{ gap: 'clamp(14px,3vmin,32px)' }}>
            {ACTS.map((a, i) => (
              <motion.button
                key={a.id}
                aria-label={t(a.label)}
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [-2, 2, -2] }}
                transition={{ scale: { type: 'spring', delay: i * 0.08 }, rotate: { duration: 3 + i * 0.5, repeat: Infinity } }}
                whileTap={{ scale: 0.9 }}
                onClick={() => { sfx.snap(); setAct(a.id) }}
                className="flex flex-col items-center gap-1"
              >
                <div className="rounded-[34px] border-[6px] border-white toy-shadow flex items-center justify-center text-center" style={{ background: a.color, width: 'clamp(120px,26vmin,220px)', height: 'clamp(120px,26vmin,220px)', fontSize: 'clamp(14px,3vmin,24px)' }}>{a.art}</div>
                <span className="font-bold text-violet-700" style={{ fontSize: 'clamp(16px,3vmin,24px)' }}>{t(a.label)}</span>
              </motion.button>
            ))}
          </div>
        )}
        {act === 'letters' && <Trace key={'l' + t.lang} set="letters" />}
        {act === 'numbers' && <Trace key={'n' + t.lang} set="numbers" />}
        {act === 'count' && <Count />}
        {act === 'first' && <FirstLetter />}
      </div>
    </div>
  )
}
