import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cookie, House, Plus, Trash2 } from 'lucide-react'
import { RoundBtn } from '../components/ui'
import DrawFish from './DrawFish'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'
import { rand, useSize } from '../lib/store'

const KEY = 'pm.fish'
const MAX_FISH = 14
const FOOD_KEY = 'pm.foods'
const MAX_FOODS = 6
const loadFoods = () => { try { return JSON.parse(localStorage.getItem(FOOD_KEY)) || [] } catch { return [] } }

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}
function saveAll(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* lleno: no se guarda */ }
}

/** Peces de muestra, dibujados "a mano" para que la pecera nunca esté vacía. */
function starterFish(kind) {
  const c = document.createElement('canvas')
  c.width = 200; c.height = 130
  const g = c.getContext('2d')
  g.lineJoin = g.lineCap = 'round'
  g.lineWidth = 6
  const pal = [
    ['#fb923c', '#fed7aa', '#7c2d12'],
    ['#38bdf8', '#fde047', '#0c4a6e'],
    ['#f472b6', '#fbcfe8', '#831843'],
  ][kind]
  g.strokeStyle = pal[2]
  // cola
  g.fillStyle = pal[0]
  g.beginPath(); g.moveTo(58, 65); g.lineTo(10, 25); g.quadraticCurveTo(25, 65, 10, 105); g.closePath(); g.fill(); g.stroke()
  // cuerpo
  g.beginPath()
  if (kind === 1) g.arc(118, 65, 52, 0, Math.PI * 2)
  else g.ellipse(115, 65, 70, 42, 0, 0, Math.PI * 2)
  g.fill(); g.stroke()
  // rayas / lunares
  g.fillStyle = pal[1]
  if (kind === 0) { g.lineWidth = 12; g.strokeStyle = pal[1]; [95, 125].forEach((x) => { g.beginPath(); g.moveTo(x, 28); g.quadraticCurveTo(x + 10, 65, x, 102); g.stroke() }) }
  else [[100, 40, 9], [90, 85, 7], [125, 95, 8], [140, 35, 6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() })
  // ojo y boca
  g.lineWidth = 4; g.strokeStyle = pal[2]
  g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 52, 13, 0, 7); g.fill(); g.stroke()
  g.fillStyle = '#1e1b4b'; g.beginPath(); g.arc(154, 54, 6, 0, 7); g.fill()
  g.beginPath(); g.arc(170, 76, 8, 0.3, 2.2); g.stroke()
  return c
}

function loadImg(url) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url })
}

export default function Aquarium({ onBack }) {
  const [wrapRef, size] = useSize()
  const canvasRef = useRef(null)
  const world = useRef({ fish: [], food: [], bubbles: [], grab: null, t: 0 })
  const [drawing, setDrawing] = useState(null) // 'fish' | 'food' | null
  const [foods, setFoods] = useState(loadFoods)
  const [foodSel, setFoodSel] = useState(() => loadFoods()[0]?.id || 'flakes')
  const foodImgs = useRef(new Map())
  const foodSelRef = useRef(foodSel)
  foodSelRef.current = foodSel
  useEffect(() => {
    for (const fd of foods) if (!foodImgs.current.has(fd.id)) loadImg(fd.url).then((img) => img && foodImgs.current.set(fd.id, img))
  }, [foods])
  const [dragging, setDragging] = useState(false)
  const trashRef = useRef(null)
  const sizeRef = useRef(size)
  sizeRef.current = size

  const makeFish = (img, opts = {}) => {
    const { w: W, h: H } = sizeRef.current
    const base = Math.max(70, Math.min(W, H) * (opts.starter ? 0.17 : 0.22)) * rand(0.85, 1.1)
    const k = base / Math.max(img.width, img.height)
    return {
      id: opts.id || 'f' + Math.random().toString(36).slice(2),
      saved: !opts.starter,
      img,
      w: img.width * k,
      h: img.height * k,
      x: opts.x ?? rand(0.15, 0.85) * (W || 600),
      y: opts.y ?? rand(0.2, 0.7) * (H || 400),
      vx: rand(-40, 40), vy: 0,
      tx: 0, ty: 0, next: 0,
      face: 1, phase: rand(0, 6),
      speed: rand(35, 70),
      trick: null, happy: 0, born: opts.born ? 1 : 0,
    }
  }

  // Cargar los peces guardados (o los de muestra)
  const loaded = useRef(false)
  useEffect(() => {
    if (!size.w || loaded.current) return
    loaded.current = true

    ;(async () => {
      const saved = loadSaved()
      const imgs = (await Promise.all(saved.map((s) => loadImg(s.url).then((img) => img && { ...s, img })))).filter(Boolean)
      const w = world.current
      w.fish = imgs.map((s) => makeFish(s.img, { id: s.id }))
      if (w.fish.length < 3) for (let k = 0; k < 3 - w.fish.length; k++) w.fish.unshift(makeFish(starterFish(k), { starter: true }))
    })()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w])

  // Bucle de animación
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv || !size.w) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = size.w * dpr; cv.height = size.h * dpr
    const g = cv.getContext('2d')
    const W = size.w, H = size.h
    const sandY = H * 0.86
    const weeds = Array.from({ length: Math.max(4, Math.round(W / 160)) }, (_, i) => ({
      x: (i + 0.3 + Math.random() * 0.4) * (W / Math.max(4, Math.round(W / 160))),
      h: rand(0.18, 0.4) * H,
      c: ['#22c55e', '#16a34a', '#4ade80', '#15803d'][i % 4],
      p: rand(0, 6),
    }))
    const rocks = Array.from({ length: 5 }, () => ({ x: rand(0, W), r: rand(12, 30), c: ['#a8a29e', '#f9a8d4', '#fcd34d', '#c4b5fd'][Math.floor(rand(0, 4))] }))
    let raf, last = performance.now()

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const w = world.current
      w.t += dt
      const t = w.t

      // ---- fondo
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const bg = g.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#7dd3fc'); bg.addColorStop(0.5, '#38bdf8'); bg.addColorStop(1, '#1d4ed8')
      g.fillStyle = bg; g.fillRect(0, 0, W, H)
      // rayos de luz
      g.save(); g.globalAlpha = 0.12; g.fillStyle = '#fff'
      for (let i = 0; i < 4; i++) {
        const x = W * (0.15 + i * 0.25) + Math.sin(t * 0.3 + i) * 30
        g.beginPath(); g.moveTo(x - 20, 0); g.lineTo(x + 40, 0); g.lineTo(x + 140, sandY); g.lineTo(x + 40, sandY); g.fill()
      }
      g.restore()
      // algas
      for (const s of weeds) {
        g.strokeStyle = s.c; g.lineWidth = 12; g.lineCap = 'round'
        g.beginPath(); g.moveTo(s.x, sandY + 10)
        const sway = Math.sin(t * 1.2 + s.p) * 18
        g.bezierCurveTo(s.x + sway * 0.3 - 18, sandY - s.h * 0.35, s.x + sway + 18, sandY - s.h * 0.7, s.x + sway * 1.4, sandY - s.h)
        g.stroke()
      }
      // arena
      g.fillStyle = '#fde68a'
      g.beginPath(); g.moveTo(0, H)
      for (let x = 0; x <= W; x += 20) g.lineTo(x, sandY + Math.sin(x * 0.02) * 6)
      g.lineTo(W, H); g.fill()
      for (const r of rocks) { g.fillStyle = r.c; g.beginPath(); g.ellipse(r.x, sandY + 14, r.r, r.r * 0.6, 0, 0, 7); g.fill() }

      // ---- burbujas del fondo
      if (Math.random() < dt * 2.5) w.bubbles.push({ x: weeds[Math.floor(Math.random() * weeds.length)].x, y: sandY, r: rand(3, 9), p: rand(0, 6) })
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2
      w.bubbles = w.bubbles.filter((b) => {
        b.y -= dt * (40 + b.r * 6); b.p += dt * 3
        g.beginPath(); g.arc(b.x + Math.sin(b.p) * 6, b.y, b.r, 0, 7); g.stroke()
        return b.y > -20
      })

      // ---- comida
      w.food = w.food.filter((f) => {
        if (f.y < sandY) { f.y += dt * (f.img ? 32 : 45); f.x += Math.sin(t * 3 + f.p) * dt * 20 } else f.life -= dt
        if (f.img) {
          const k = f.size / Math.max(f.img.width, f.img.height)
          g.save(); g.translate(f.x, Math.min(f.y, sandY - f.size * 0.3)); g.rotate(Math.sin(t * 2 + f.p) * 0.25)
          g.drawImage(f.img, (-f.img.width * k) / 2, (-f.img.height * k) / 2, f.img.width * k, f.img.height * k)
          g.restore()
        } else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, Math.min(f.y, sandY), 4, 0, 7); g.fill() }
        return f.life > 0 && !f.eaten
      })

      // ---- peces
      for (const f of w.fish) {
        if (f.leaving) {
          f.x += f.face * 300 * dt; f.y -= 40 * dt
        } else if (w.grab?.fish === f) {
          f.phase += dt * 14
        } else {
          // elegir a dónde ir: la comida más cercana o un lugar al azar
          let food = null, best = 1e9
          for (const fd of w.food) { const d = Math.hypot(fd.x - f.x, fd.y - f.y); if (d < best && !fd.eaten) { best = d; food = fd } }
          if (food) { f.tx = food.x; f.ty = Math.min(food.y, sandY - 10) }
          else if (t > f.next || Math.hypot(f.tx - f.x, f.ty - f.y) < 20) {
            f.tx = rand(f.w * 0.6, W - f.w * 0.6); f.ty = rand(H * 0.12 + f.h / 2, sandY - f.h * 0.6); f.next = t + rand(3, 7)
          }
          const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1
          const sp = (food ? 2.2 : 1) * f.speed
          const k = Math.min(1, dt * (food ? 3 : 1.2))
          f.vx += ((dx / d) * sp - f.vx) * k
          f.vy += ((dy / d) * sp * 0.6 - f.vy) * k
          f.x += f.vx * dt; f.y += f.vy * dt
          f.phase += dt * (4 + Math.hypot(f.vx, f.vy) / 12)
          if (food) {
            const mx = f.x + f.face * f.w * 0.4
            if (Math.hypot(food.x - mx, food.y - f.y) < f.h * 0.5 + 6) {
              food.eaten = true; f.happy = 1
              sfx.bubble(Math.floor(rand(4, 14)))
              if (food.img) {
                f.trick = { type: 'big', t0: t }
                const r = cv.getBoundingClientRect()
                burst(r.left + food.x, r.top + food.y, { count: 6, kind: 'heart', spread: 60, size: 18 })
                setTimeout(() => sfx.giggle(), 150)
              }
            }
          }
        }
        if (Math.abs(f.vx) > 6) f.face += ((Math.sign(f.vx) || 1) - f.face) * Math.min(1, dt * 5)
        f.happy = Math.max(0, f.happy - dt * 1.5)
        f.born = Math.max(0, f.born - dt * 0.8)
        drawFish(g, f, t)
      }
      w.fish = w.fish.filter((f) => !f.leaving || (f.x > -f.w * 2 && f.x < W + f.w * 2))

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [size.w, size.h])

  // ---- toques
  const pt = (e) => { const r = canvasRef.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const hit = (p) => {
    const fish = world.current.fish
    for (let i = fish.length - 1; i >= 0; i--) {
      const f = fish[i]
      if (!f.leaving && Math.abs(p.x - f.x) < f.w * 0.55 && Math.abs(p.y - f.y) < f.h * 0.6) return f
    }
    return null
  }

  const onDown = (e) => {
    const p = pt(e)
    const f = hit(p)
    const w = world.current
    if (f) {
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* puntero sintético */ }
      w.grab = { fish: f, id: e.pointerId, sx: p.x, sy: p.y, ox: f.x - p.x, oy: f.y - p.y, t: performance.now(), moved: false, lx: p.x }
      // pasa adelante
      w.fish = [...w.fish.filter((x) => x !== f), f]
      sfx.pick()
    } else {
      const { h: H } = sizeRef.current
      if (p.y > H * 0.86) return
      const img = foodImgs.current.get(foodSelRef.current)
      if (img) {
        const sz = Math.max(36, Math.min(W0(), H) * 0.09)
        w.food.push({ x: p.x, y: p.y, p: rand(0, 6), img, size: sz, life: 8 })
      } else {
        const cols = ['#f97316', '#facc15', '#ef4444', '#a3e635']
        for (let i = 0; i < 3; i++) w.food.push({ x: p.x + rand(-14, 14), y: p.y + rand(-8, 8), p: rand(0, 6), c: cols[i % 4], life: 6 })
      }
      if (w.food.length > 40) w.food.splice(0, w.food.length - 40)
      sfx.drop()
    }
  }
  const onMove = (e) => {
    const gr = world.current.grab
    if (!gr || gr.id !== e.pointerId) return
    const p = pt(e)
    if (!gr.moved && Math.hypot(p.x - gr.sx, p.y - gr.sy) > 12) { gr.moved = true; setDragging(true) }
    if (!gr.moved) return
    const f = gr.fish
    const { w: W, h: H } = sizeRef.current
    f.vx = (p.x - gr.lx) * 30; gr.lx = p.x
    f.x = Math.max(0, Math.min(W, p.x + gr.ox)); f.y = Math.max(f.h * 0.3, Math.min(H * 0.9, p.y + gr.oy))
    f.next = 0
  }
  const onUp = (e) => {
    const w = world.current
    const gr = w.grab
    if (!gr || gr.id !== e.pointerId) return
    w.grab = null
    setDragging(false)
    const f = gr.fish
    if (!gr.moved) {
      f.trick = { type: ['spin', 'jump', 'wiggle', 'big'][Math.floor(Math.random() * 4)], t0: w.t }
      sfx.bloop()
      burst(e.clientX, e.clientY - 20, { count: 6, spread: 70, kind: Math.random() < 0.5 ? 'heart' : 'star', size: 20 })
      return
    }
    // ¿lo soltó en el tacho?
    const tr = trashRef.current?.getBoundingClientRect()
    if (tr && e.clientX > tr.left - 20 && e.clientX < tr.right + 20 && e.clientY > tr.top - 20 && e.clientY < tr.bottom + 20) {
      f.leaving = true
      f.face = e.clientX < window.innerWidth / 2 ? -1 : 1
      f.vx = f.face * 300
      sfx.puff()
      burst(e.clientX, e.clientY, { count: 10, kind: 'dot' })
      if (f.saved) saveAll(loadSaved().filter((s) => s.id !== f.id))
    } else {
      sfx.drop()
    }
  }

  const W0 = () => sizeRef.current.w
  const addFood = (url) => {
    setDrawing(null)
    const id = 'c' + Date.now()
    const list = [{ id, url }, ...loadFoods()].slice(0, MAX_FOODS)
    try { localStorage.setItem(FOOD_KEY, JSON.stringify(list)) } catch { /* lleno */ }
    setFoods(list)
    setFoodSel(id)
    sfx.magic()
    mascot('happy', 2000)
  }

  const addFish = async (url) => {
    setDrawing(null)
    const img = await loadImg(url)
    if (!img) return
    const w = world.current
    const id = 'f' + Date.now()
    const { w: W } = sizeRef.current
    const f = makeFish(img, { id, x: W / 2, y: -60, born: true })
    f.tx = W / 2; f.ty = sizeRef.current.h * 0.45; f.next = w.t + 2; f.vy = 120
    // si hay demasiados, el más viejo se va nadando; los de muestra se van cuando ya hay 3 dibujados
    const saved = [{ id, url }, ...loadSaved()]
    const starters = w.fish.filter((x) => !x.saved && !x.leaving)
    if (starters.length > Math.max(0, 3 - saved.length)) { const s0 = starters[0]; s0.leaving = true; s0.vx = s0.face * 300 }
    while (saved.length > MAX_FISH) {
      const old = saved.pop()
      const of = w.fish.find((x) => x.id === old.id)
      if (of) of.leaving = true
    }
    saveAll(saved)
    w.fish.push(f)
    sfx.magic()
    mascot('love', 2500)
    setTimeout(() => sfx.bubble(10), 400)
  }

  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px]" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Volver al inicio" onClick={onBack} color="linear-gradient(145deg,#fcd34d,#f59e0b)" size={56}>
          <House size={28} strokeWidth={2.6} />
        </RoundBtn>
        <div className="flex-1" />
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <RoundBtn label="Dibujar un pez" onClick={() => setDrawing('fish')} color="linear-gradient(145deg,#f472b6,#db2777)" size={64}>
            <Plus size={36} strokeWidth={3} />
          </RoundBtn>
        </motion.div>
        <div className="flex-1" />
      </div>
      <div ref={wrapRef} className="relative flex-1 min-h-0 mx-2 mb-2 rounded-[28px] overflow-hidden border-[6px] border-white toy-shadow game-area">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        <div className="absolute top-2 left-2 flex gap-1.5 bg-white/55 rounded-full p-1.5 max-w-[calc(100%-1rem)] overflow-x-auto no-scrollbar">
          {[{ id: 'flakes' }, ...foods].map((fd) => (
            <motion.button
              key={fd.id}
              aria-label="Comida"
              whileTap={{ scale: 0.85 }}
              animate={{ scale: foodSel === fd.id ? 1.1 : 1 }}
              onClick={() => { setFoodSel(fd.id); sfx.tick() }}
              className="shrink-0 w-12 h-12 rounded-full bg-white flex items-center justify-center border-[3px] p-1"
              style={{ borderColor: foodSel === fd.id ? '#facc15' : '#fff' }}
            >
              {fd.url ? <img src={fd.url} alt="" className="max-w-full max-h-full" draggable={false} /> : (
                <svg viewBox="0 0 40 40" width="30" height="30"><circle cx="12" cy="14" r="5" fill="#f97316" /><circle cx="26" cy="12" r="5" fill="#facc15" /><circle cx="18" cy="27" r="5" fill="#ef4444" /><circle cx="30" cy="28" r="4" fill="#a3e635" /></svg>
              )}
            </motion.button>
          ))}
          <motion.button
            aria-label="Dibujar comida"
            whileTap={{ scale: 0.85 }}
            onClick={() => { sfx.tap(); setDrawing('food') }}
            className="relative shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white border-[3px] border-white"
            style={{ background: 'linear-gradient(145deg,#fdba74,#ea580c)' }}
          >
            <Cookie size={24} strokeWidth={2.4} />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-pink-500 border-2 border-white flex items-center justify-center"><Plus size={12} strokeWidth={4} /></span>
          </motion.button>
        </div>
        <AnimatePresence>
          {dragging && (
            <motion.div
              ref={trashRef}
              className="absolute top-3 left-1/2 -ml-8 w-16 h-16 rounded-full bg-white/80 border-4 border-white text-rose-500 flex items-center justify-center pointer-events-none"
              initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }}
            >
              <Trash2 size={30} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {drawing && <DrawFish key={'draw-' + drawing} mode={drawing} onCancel={() => setDrawing(null)} onDone={drawing === 'food' ? addFood : addFish} />}
      </AnimatePresence>
    </div>
  )
}

/** Dibuja el pez en franjas verticales con una onda: así parece que nada moviendo la cola. */
function drawFish(g, f, t) {
  const img = f.img
  let rot = Math.max(-0.4, Math.min(0.4, f.vy / 140)) * Math.sign(f.face || 1)
  let dy = Math.sin(t * 2 + f.phase * 0.2) * 3
  let s = 1 + f.happy * 0.18 + f.born * 0.3
  let amp = 0.07
  if (f.trick) {
    const k = (t - f.trick.t0) / 0.8
    if (k >= 1) f.trick = null
    else if (f.trick.type === 'spin') rot += k * Math.PI * 2
    else if (f.trick.type === 'jump') dy -= Math.sin(k * Math.PI) * f.h * 1.2
    else if (f.trick.type === 'wiggle') { amp = 0.2; f.phase += 0.5 }
    else s *= 1 + Math.sin(k * Math.PI) * 0.4
  }
  const N = 12
  const sw = img.width / N
  g.save()
  g.translate(f.x, f.y + dy)
  g.rotate(rot)
  g.scale(f.face * s, s)
  if (f.born > 0) { g.shadowColor = '#fde047'; g.shadowBlur = 30 * f.born }
  for (let i = 0; i < N; i++) {
    const tail = Math.pow(1 - i / N, 1.6)
    const oy = Math.sin(f.phase - i * 0.55) * f.h * amp * (0.25 + tail)
    g.drawImage(img, i * sw, 0, sw + 1, img.height, -f.w / 2 + (i * f.w) / N, -f.h / 2 + oy, f.w / N + 0.8, f.h)
  }
  g.restore()
}
