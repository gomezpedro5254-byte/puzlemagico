import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, RotateCcw, Undo2, Wind } from 'lucide-react'
import { RoundBtn, Toolbar } from '../components/ui'
import { useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const G = 96 // resolución de la grilla de deformación
const OUT = 1024

// ---------- WebGL: dibuja la foto deformada y con colores ----------
const VS = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x*0.5+0.5, 0.5-p.y*0.5); gl_Position = vec4(p,0.,1.); }`
const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D img; uniform sampler2D disp;
uniform float t; uniform float hue; uniform float jelly; uniform float mode;
vec3 hueShift(vec3 c, float h){
  const mat3 toY = mat3(0.299,0.596,0.211, 0.587,-0.274,-0.523, 0.114,-0.322,0.312);
  const mat3 toR = mat3(1.0,1.0,1.0, 0.956,-0.272,-1.106, 0.621,-0.647,1.703);
  vec3 y = toY*c; float a = h*6.2831853; float cs = cos(a), sn = sin(a);
  y.yz = mat2(cs,sn,-sn,cs)*y.yz; return toR*y;
}
void main(){
  vec2 d = texture(disp, v).xy;
  vec2 j = jelly*vec2(sin(v.y*11.0+t*6.0)+0.5*sin(v.y*23.0-t*4.0), cos(v.x*9.0+t*5.0))*0.014;
  vec2 s = clamp(v+d+j, 0.0, 1.0);
  vec3 c = texture(img, s).rgb;
  c = hueShift(c, hue);
  float l = dot(c, vec3(0.299,0.587,0.114));
  if (mode == 1.0) c = clamp(hueShift(c, v.x*0.8 + v.y*0.4 + t*0.25), 0.0, 1.0);
  else if (mode == 2.0) c = 1.0 - c;
  else if (mode == 3.0) c = vec3(l);
  else if (mode == 4.0) { c = floor(c*3.0+0.5)/3.0; c = mix(vec3(dot(c,vec3(0.333))), c, 1.9); }
  else if (mode == 5.0) c = mix(mix(vec3(0.12,0.0,0.45), vec3(1.0,0.12,0.45), smoothstep(0.0,0.5,l)), vec3(1.0,0.95,0.25), smoothstep(0.5,1.0,l));
  else if (mode == 6.0) { float b = step(0.5, fract((s.x+s.y)*40.0)); c = mix(c*0.7, c*1.2, b); c = mix(vec3(l), c, 2.2); }
  o = vec4(clamp(c,0.0,1.0), 1.0);
}`

export function initGL(canvas, img) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) return null
  const sh = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const tex = (unit) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }
  tex(0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  tex(1)
  const U = (n) => gl.getUniformLocation(prog, n)
  gl.uniform1i(U('img'), 0)
  gl.uniform1i(U('disp'), 1)
  return {
    setDisp(D) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, G, G, 0, gl.RG, gl.FLOAT, D) },
    draw(t, hue, jelly, mode) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(U('t'), t); gl.uniform1f(U('hue'), hue); gl.uniform1f(U('jelly'), jelly); gl.uniform1f(U('mode'), mode)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() { gl.deleteProgram(prog); gl.deleteBuffer(buf) },
  }
}

// ---------- deformaciones sobre la grilla ----------
function sample(D, x, y) {
  const gx = Math.min(G - 1.001, Math.max(0, x * G - 0.5)), gy = Math.min(G - 1.001, Math.max(0, y * G - 0.5))
  const i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j
  const at = (a, b, k) => D[(b * G + a) * 2 + k]
  const lerp = (k) => (at(i, j, k) * (1 - fx) + at(i + 1, j, k) * fx) * (1 - fy) + (at(i, j + 1, k) * (1 - fx) + at(i + 1, j + 1, k) * fx) * fy
  return [lerp(0), lerp(1)]
}
/** Aplica un "desde dónde mirar" (q) a cada punto cerca del dedo, componiendo con lo ya deformado. */
export function warp(D, cx, cy, r, source) {
  const src = D.slice()
  const i0 = Math.max(0, Math.floor((cx - r) * G)), i1 = Math.min(G - 1, Math.ceil((cx + r) * G))
  const j0 = Math.max(0, Math.floor((cy - r) * G)), j1 = Math.min(G - 1, Math.ceil((cy + r) * G))
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const px = (i + 0.5) / G, py = (j + 0.5) / G
    const dist = Math.hypot(px - cx, py - cy)
    if (dist >= r) continue
    const f = (1 - dist / r) ** 2
    const [qx, qy] = source(px, py, f)
    const [dx, dy] = sample(src, qx, qy)
    D[(j * G + i) * 2] = Math.max(-0.6, Math.min(0.6, qx + dx - px))
    D[(j * G + i) * 2 + 1] = Math.max(-0.6, Math.min(0.6, qy + dy - py))
  }
}

// ---------- íconos dibujados a mano ----------
const OLC = 'currentColor'
const ICONS = {
  push: (
    <svg viewBox="0 0 40 40" width="30" height="30" fill="none" stroke={OLC} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 26 Q14 14 20 22 T32 18" />
      <path d="M27 13 L33 18 L27 22" />
      <circle cx="9" cy="27" r="3" fill={OLC} />
    </svg>
  ),
  bulge: (
    <svg viewBox="0 0 40 40" width="30" height="30" fill="none" stroke={OLC} strokeWidth="3.2" strokeLinecap="round">
      <circle cx="20" cy="20" r="8" fill={OLC} opacity=".35" />
      <path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M32 32l-4-4M32 8l-4 4M8 32l4-4" />
    </svg>
  ),
  pinch: (
    <svg viewBox="0 0 40 40" width="30" height="30" fill="none" stroke={OLC} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="20" r="4" fill={OLC} />
      <path d="M5 5l8 8M13 7v6H7M35 5l-8 8M27 7v6h6M5 35l8-8M7 27h6v6M35 35l-8-8M33 27h-6v6" />
    </svg>
  ),
  swirl: (
    <svg viewBox="0 0 40 40" width="30" height="30" fill="none" stroke={OLC} strokeWidth="3.2" strokeLinecap="round">
      <path d="M20 20 m0 -2 a2 2 0 1 1 -2 2 a5 5 0 1 1 5 5 a9 9 0 1 1 -9 -9 a13 13 0 1 1 13 13" />
    </svg>
  ),
  smoke: (
    <svg viewBox="0 0 40 40" width="32" height="32">
      <circle cx="13" cy="26" r="7" fill="#f9a8d4" />
      <circle cx="22" cy="21" r="8" fill="#c4b5fd" />
      <circle cx="29" cy="27" r="6" fill="#93c5fd" />
      <circle cx="19" cy="11" r="4.5" fill="#fde68a" />
      <circle cx="28" cy="10" r="2.8" fill="#a7f3d0" />
    </svg>
  ),
}
const TOOLS = [
  { id: 'push', label: 'Estirar' },
  { id: 'bulge', label: 'Inflar' },
  { id: 'pinch', label: 'Achicar' },
  { id: 'swirl', label: 'Remolino' },
  { id: 'smoke', label: 'Humo' },
]
const MODES = [
  { m: 0, label: 'Normal', css: 'none' },
  { m: 1, label: 'Arcoíris', css: 'hue-rotate(120deg) saturate(2.5)' },
  { m: 2, label: 'Negativo', css: 'invert(1)' },
  { m: 3, label: 'Blanco y negro', css: 'grayscale(1)' },
  { m: 4, label: 'Pop', css: 'saturate(3) contrast(1.5)' },
  { m: 5, label: 'Calor', css: 'sepia(1) saturate(6) hue-rotate(-50deg)' },
  { m: 6, label: 'Rayitas', css: 'saturate(2.5) contrast(1.2)' },
]

export default function Magic({ photo, onWin, onSave }) {
  const [ref, size] = useSize()
  const glCanvas = useRef(null)
  const smokeCanvas = useRef(null)
  const [tool, setTool] = useState('push')
  const [mode, setMode] = useState(0)
  const [jelly, setJelly] = useState(false)
  const [noGL, setNoGL] = useState(false)
  const st = useRef({ D: new Float32Array(G * G * 2), dirty: true, hue: 0, hueTarget: 0, jelly: 0, mode: 0, ptrs: new Map(), undo: [], smoke: [], wind: 0 })
  st.current.mode = mode
  st.current.jellyOn = jelly
  st.current.tool = tool

  const land = size.w >= size.h * 1.1
  const S = Math.floor(Math.max(120, land ? Math.min(size.h - 20, size.w - 150) : Math.min(size.w - 20, size.h - 150)))

  useEffect(() => {
    const c = glCanvas.current
    c.width = c.height = OUT
    let gl
    try { gl = initGL(c, photo.img) } catch { gl = null }
    if (!gl) { setNoGL(true); return }
    const sc = smokeCanvas.current
    sc.width = sc.height = 512
    const sg = sc.getContext('2d')
    const s = st.current
    let raf
    const t0 = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const t = (performance.now() - t0) / 1000
      // herramientas que actúan mientras el dedo está apoyado
      for (const p of s.ptrs.values()) {
        if (s.tool === 'bulge') { warp(s.D, p.x, p.y, 0.15, (px, py, f) => [px + (p.x - px) * 0.06 * f, py + (p.y - py) * 0.06 * f]); s.dirty = true; sfx.squish(1) }
        else if (s.tool === 'pinch') { warp(s.D, p.x, p.y, 0.15, (px, py, f) => [px - (p.x - px) * 0.06 * f, py - (p.y - py) * 0.06 * f]); s.dirty = true; sfx.squish(2) }
        else if (s.tool === 'swirl') {
          const a = 0.09
          warp(s.D, p.x, p.y, 0.18, (px, py, f) => {
            const dx = px - p.x, dy = py - p.y, cs = Math.cos(a * f), sn = Math.sin(a * f)
            return [p.x + dx * cs - dy * sn, p.y + dx * sn + dy * cs]
          })
          s.dirty = true
          sfx.squish(3)
        } else if (s.tool === 'smoke') {
          for (let k = 0; k < 2; k++) s.smoke.push({ x: p.x * 512 + (Math.random() - 0.5) * 10, y: p.y * 512, vx: (Math.random() - 0.5) * 0.8, vy: -0.4 - Math.random() * 0.8, r: 10 + Math.random() * 10, life: 1, h: (t * 90 + Math.random() * 40) % 360 })
          sfx.puff()
        }
      }
      if (s.dirty) { gl.setDisp(s.D); s.dirty = false }
      s.hue += (s.hueTarget - s.hue) * 0.12
      s.jelly += ((s.jellyOn ? 1 : 0) - s.jelly) * 0.08
      gl.draw(t, s.hue, s.jelly, s.mode)
      // humo
      s.wind *= 0.96
      sg.clearRect(0, 0, 512, 512)
      if (s.smoke.length > 700) s.smoke.splice(0, s.smoke.length - 700)
      for (const q of s.smoke) {
        q.vx += Math.sin(q.y * 0.03 + t * 2) * 0.03 + s.wind
        q.x += q.vx; q.y += q.vy; q.r *= 1.012; q.life -= 0.006
        const gr = sg.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r)
        gr.addColorStop(0, `hsla(${q.h},90%,75%,${0.38 * q.life})`)
        gr.addColorStop(1, `hsla(${q.h},90%,80%,0)`)
        sg.fillStyle = gr
        sg.beginPath(); sg.arc(q.x, q.y, q.r, 0, Math.PI * 2); sg.fill()
      }
      s.smoke = s.smoke.filter((q) => q.life > 0 && q.x > -80 && q.x < 600)
    }
    loop()
    return () => { cancelAnimationFrame(raf); gl.dispose() }
  }, [photo])

  const uv = (e) => {
    const r = glCanvas.current.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
  }
  const s = st.current
  const pushUndo = () => { s.undo.push(s.D.slice()); if (s.undo.length > 15) s.undo.shift() }

  const onDown = (e) => {
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* nada */ }
    if (tool !== 'smoke' && s.ptrs.size === 0) pushUndo()
    s.ptrs.set(e.pointerId, uv(e))
    mascot(tool === 'smoke' ? 'wow' : 'happy', 900)
  }
  const onMove = (e) => {
    const prev = s.ptrs.get(e.pointerId)
    if (!prev) return
    const p = uv(e)
    if (tool === 'push') {
      const dx = p.x - prev.x, dy = p.y - prev.y
      if (Math.hypot(dx, dy) > 0.0005) {
        warp(s.D, p.x, p.y, 0.14, (px, py, f) => [px - dx * f, py - dy * f])
        s.dirty = true
        sfx.squish(0)
      }
    }
    s.ptrs.set(e.pointerId, p)
  }
  const onUp = (e) => s.ptrs.delete(e.pointerId)

  const undo = () => { const d = s.undo.pop(); if (d) { s.D.set(d); s.dirty = true; sfx.tap() } else sfx.wrong() }
  const reset = () => {
    pushUndo()
    s.D.fill(0); s.dirty = true; s.hueTarget = Math.round(s.hue); s.smoke = []
    setMode(0); setJelly(false)
    sfx.magic()
  }
  const blow = (e) => {
    s.wind = 0.35
    sfx.blow()
    burst(e.clientX, e.clientY, { count: 8, spread: 60, kind: 'dot', size: 12 })
    mascot('wow')
  }
  const save = () => {
    const c = document.createElement('canvas')
    c.width = c.height = OUT
    const g = c.getContext('2d')
    g.drawImage(glCanvas.current, 0, 0, OUT, OUT)
    g.drawImage(smokeCanvas.current, 0, 0, OUT, OUT)
    sfx.shutter()
    c.toBlob((blob) => {
      if (!blob) return onWin()
      onSave?.(blob).catch?.(() => {})
      onWin(URL.createObjectURL(blob))
    }, 'image/jpeg', 0.92)
  }

  const sw = Math.max(40, Math.min(60, S / 8))

  return (
    <>
      <Toolbar>
        <div className="flex items-center gap-1 bg-white/70 rounded-full p-1.5 toy-shadow-sm">
          {TOOLS.map((t) => (
            <motion.button
              key={t.id}
              aria-label={t.label}
              whileTap={{ scale: 0.85 }}
              animate={{ scale: tool === t.id ? 1.12 : 1, y: tool === t.id ? -2 : 0 }}
              onClick={() => { sfx.tap(); setTool(t.id) }}
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: tool === t.id ? '#d946ef' : '#f5d0fe', color: tool === t.id ? '#fff' : '#86198f', border: tool === t.id ? '3px solid #fde047' : '3px solid white' }}
            >
              {ICONS[t.id]}
            </motion.button>
          ))}
        </div>
        {tool === 'smoke' && (
          <RoundBtn label="Soplar" silent onClick={blow} color="linear-gradient(145deg,#7dd3fc,#3b82f6)" size={52}>
            <Wind size={26} strokeWidth={2.6} />
          </RoundBtn>
        )}
        <RoundBtn label="Deshacer" onClick={undo} silent color="#60a5fa" size={48}><Undo2 size={24} strokeWidth={2.8} /></RoundBtn>
        <RoundBtn label="Volver a la foto" onClick={reset} silent color="#fb7185" size={48}><RotateCcw size={22} strokeWidth={2.8} /></RoundBtn>
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <RoundBtn label="Listo" onClick={save} silent color="linear-gradient(145deg,#4ade80,#16a34a)" size={56}><Check size={30} strokeWidth={3.2} /></RoundBtn>
        </motion.div>
      </Toolbar>

      <div ref={ref} className={`absolute inset-0 flex ${land ? 'flex-row' : 'flex-col'} items-center justify-center gap-3 game-area`}>
        <div className="relative shrink-0 rounded-[22px] overflow-hidden" style={{ width: S, height: S, boxShadow: '0 0 0 6px #fff, 0 10px 24px rgba(76,29,149,.2)' }}>
          <canvas
            ref={glCanvas}
            className="absolute inset-0 w-full h-full"
            style={{ touchAction: 'none' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
          <canvas ref={smokeCanvas} className="absolute inset-0 w-full h-full pointer-events-none" />
          {noGL && <img src={photo.url} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        </div>

        <div className={`flex ${land ? 'flex-col' : 'flex-row flex-wrap justify-center'} items-center gap-2 p-2 rounded-[28px] bg-white/60 toy-shadow-sm`}>
          <motion.button
            aria-label="Cambiar colores"
            whileTap={{ scale: 0.8, rotate: 90 }}
            onClick={() => { s.hueTarget += 1 / 6; sfx.magic(); mascot('happy', 900) }}
            className="rounded-full border-[3px] border-white toy-shadow-sm"
            style={{ width: sw, height: sw, background: 'conic-gradient(#ef4444,#f59e0b,#facc15,#22c55e,#06b6d4,#6366f1,#d946ef,#ef4444)' }}
          />
          {MODES.map((m) => (
            <motion.button
              key={m.m}
              aria-label={m.label}
              whileTap={{ scale: 0.85 }}
              animate={{ scale: mode === m.m ? 1.12 : 1 }}
              onClick={() => { setMode(m.m); sfx.tick(); if (m.m) mascot('wow', 700) }}
              className="rounded-2xl overflow-hidden"
              style={{ width: sw, height: sw, border: mode === m.m ? '3px solid #fde047' : '3px solid white', boxShadow: '0 3px 0 rgba(76,29,149,.18)' }}
            >
              <img src={photo.url} alt="" className="w-full h-full object-cover" style={{ filter: m.css }} />
            </motion.button>
          ))}
          <motion.button
            aria-label="Gelatina"
            whileTap={{ scale: 0.85 }}
            animate={jelly ? { scaleX: [1, 1.15, 0.9, 1], scaleY: [1, 0.85, 1.1, 1] } : { scale: 1 }}
            transition={jelly ? { duration: 0.8, repeat: Infinity } : {}}
            onClick={() => { setJelly(!jelly); sfx.boing() }}
            className="rounded-full flex items-center justify-center"
            style={{ width: sw, height: sw, background: jelly ? '#4ade80' : '#bbf7d0', border: '3px solid white' }}
          >
            <svg viewBox="0 0 40 40" width={sw * 0.7} height={sw * 0.7}>
              <path d="M6 30 Q4 14 20 10 Q36 14 34 30 Q20 36 6 30Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
              <ellipse cx="14" cy="17" rx="4" ry="2.5" fill="#fff" opacity=".6" />
              <circle cx="16" cy="23" r="2" fill="#14532d" /><circle cx="25" cy="23" r="2" fill="#14532d" />
            </svg>
          </motion.button>
        </div>
      </div>
    </>
  )
}
