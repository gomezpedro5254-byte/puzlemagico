import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import * as THREE from 'three'
import { Shuffle, WandSparkles } from 'lucide-react'
import { OptionPicker, RoundBtn, Toolbar } from '../components/ui'
import { useSetting, useSize } from '../lib/store'
import { sfx } from '../lib/audio'
import { burst, mascot } from '../lib/fx'

const LEVELS = [
  { value: 2, label: '★' },
  { value: 4, label: '★★' },
  { value: 7, label: '★★★' },
]

// Caras: normal, eje u (derecha de la imagen), eje v (arriba de la imagen), color del marco
const FACES = [
  { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], color: '#ff5d73', rot: [0, Math.PI / 2, 0] },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], color: '#ff9f2e', rot: [0, -Math.PI / 2, 0] },
  { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], color: '#ffd93b', rot: [-Math.PI / 2, 0, 0] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], color: '#f4f4ff', rot: [Math.PI / 2, 0, 0] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], color: '#3fc8ff', rot: [0, 0, 0] },
  { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], color: '#6edc5f', rot: [0, Math.PI, 0] },
]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const AXES = ['x', 'y', 'z']

function stickerTexture(img, face, col, row) {
  const S = 256, B = 20, R = 34
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
  rr(4, 4, S - 8, S - 8, R)
  g.fillStyle = face.color
  g.fill()
  g.save()
  rr(B, B, S - 2 * B, S - 2 * B, R - 12)
  g.clip()
  const src = img.width || img.naturalWidth || 1024
  const half = src / 2
  g.drawImage(img, col * half, row * half, half, half, B, B, S - 2 * B, S - 2 * B)
  g.restore()
  g.lineWidth = 4
  g.strokeStyle = 'rgba(255,255,255,0.7)'
  rr(B, B, S - 2 * B, S - 2 * B, R - 12)
  g.stroke()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function roundQuaternion(obj) {
  const m = new THREE.Matrix4().makeRotationFromQuaternion(obj.quaternion)
  const e = m.elements
  for (let i = 0; i < 16; i++) e[i] = Math.round(e[i])
  obj.quaternion.setFromRotationMatrix(m)
  obj.position.set(Math.sign(obj.position.x) * 0.5, Math.sign(obj.position.y) * 0.5, Math.sign(obj.position.z) * 0.5)
}

const inverse = (m) => ({ ...m, dir: -m.dir })
const same = (a, b) => a && b && a.axis === b.axis && a.layer === b.layer && a.dir === b.dir

export default function Cube3D({ photo, onWin }) {
  const [level, setLevel] = useSetting('cube.level', 2)
  const [seed, setSeed] = useState(0)
  const [ref, size] = useSize()
  const mountRef = useRef(null)
  const api = useRef(null)
  const [canHint, setCanHint] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = 'none'
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    const orbit = { theta: 0.7, phi: 1.0, r: 8 }
    scene.add(new THREE.AmbientLight(0xffffff, 2.2))
    const dl = new THREE.DirectionalLight(0xffffff, 1.4)
    dl.position.set(3, 5, 4)
    scene.add(dl)

    const disposables = []
    const coreGeo = new THREE.BoxGeometry(0.98, 0.98, 0.98)
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x2a1a4a, roughness: 0.5 })
    const stickerGeo = new THREE.PlaneGeometry(0.9, 0.9)
    disposables.push(coreGeo, coreMat, stickerGeo)
    const cubies = []
    const pickables = []
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
      const cubie = new THREE.Group()
      cubie.position.set(x, y, z)
      cubie.userData.home = new THREE.Vector3(x, y, z)
      const core = new THREE.Mesh(coreGeo, coreMat)
      core.userData.cubie = cubie
      cubie.add(core)
      pickables.push(core)
      const p = [x, y, z]
      for (const f of FACES) {
        if (dot(p, f.n) <= 0) continue
        const col = dot(p, f.u) > 0 ? 1 : 0
        const row = dot(p, f.v) > 0 ? 0 : 1
        const tex = stickerTexture(photo.img, f, col, row)
        const mat = new THREE.MeshBasicMaterial({ map: tex })
        disposables.push(tex, mat)
        const s = new THREE.Mesh(stickerGeo, mat)
        s.rotation.set(...f.rot)
        s.position.set(f.n[0] * 0.492, f.n[1] * 0.492, f.n[2] * 0.492)
        s.userData.cubie = cubie
        cubie.add(s)
        pickables.push(s)
      }
      scene.add(cubie)
      cubies.push(cubie)
    }
    // sombrita debajo
    const shadowTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128
      const g = c.getContext('2d')
      const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64)
      grd.addColorStop(0, 'rgba(76,29,149,0.35)'); grd.addColorStop(1, 'rgba(76,29,149,0)')
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
      return new THREE.CanvasTexture(c)
    })()
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    const shadowGeo = new THREE.PlaneGeometry(4, 4)
    const shadow = new THREE.Mesh(shadowGeo, shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -1.7
    scene.add(shadow)
    disposables.push(shadowTex, shadowMat, shadowGeo)

    // ---------- movimientos ----------
    const queue = []
    let anim = null
    const history = []
    let interactive = false
    let solvedOnce = false

    const isSolved = () => {
      const q = cubies[0].quaternion
      return cubies.every((c) => {
        if (Math.abs(c.quaternion.dot(q)) < 0.999) return false
        const exp = c.userData.home.clone().applyQuaternion(q)
        return exp.distanceTo(c.position) < 0.01
      })
    }

    const startMove = (m) => {
      const pivot = new THREE.Group()
      scene.add(pivot)
      const ax = AXES[m.axis]
      cubies.filter((c) => Math.sign(c.position[ax]) === m.layer).forEach((c) => pivot.attach(c))
      anim = { m, pivot, t0: performance.now(), dur: m.fast ? 170 : 260, ax }
      if (!m.fast) sfx.slide()
    }
    const finishMove = () => {
      const { pivot, m } = anim
      pivot.rotation[anim.ax] = (m.dir * Math.PI) / 2
      pivot.updateMatrixWorld(true)
      ;[...pivot.children].forEach((c) => { scene.attach(c); roundQuaternion(c) })
      scene.remove(pivot)
      anim = null
      if (m.kind === 'user' || m.kind === 'hint') {
        sfx.tick()
        if (!solvedOnce && isSolved()) {
          solvedOnce = true
          interactive = false
          sfx.snap()
          mascot('happy', 2500)
          const rect = renderer.domElement.getBoundingClientRect()
          burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 18, spread: 160 })
          onWin()
        }
      }
      if (m.kind === 'scramble' && queue.length === 0) interactive = true
      setCanHint(history.length > 0 && !solvedOnce)
    }

    const doMove = (m, kind) => {
      if (kind === 'user') {
        const top = history[history.length - 1]
        if (same(top, inverse(m))) history.pop()
        else history.push(m)
      }
      queue.push({ ...m, kind, fast: kind === 'scramble' })
    }

    // mezclar sin repetir eje dos veces seguidas (evita giros que equivalen a rotar el cubo entero)
    const scramble = () => {
      let lastAxis = -1
      for (let i = 0; i < level; i++) {
        let axis
        do axis = Math.floor(Math.random() * 3)
        while (axis === lastAxis)
        lastAxis = axis
        const m = { axis, layer: Math.random() < 0.5 ? -1 : 1, dir: Math.random() < 0.5 ? -1 : 1 }
        history.push(m)
        queue.push({ ...m, kind: 'scramble', fast: true })
      }
    }
    setTimeout(() => { sfx.magic(); scramble() }, 600)

    api.current = {
      hint: () => {
        if (!interactive || anim || queue.length || !history.length) return false
        const m = history.pop()
        queue.push({ ...inverse(m), kind: 'hint' })
        return true
      },
    }

    // ---------- entrada táctil / mouse ----------
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let drag = null
    const toNdc = (e) => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      return r
    }
    const project = (v, r) => {
      const p = v.clone().project(camera)
      return new THREE.Vector2((p.x + 1) * 0.5 * r.width, (1 - p.y) * 0.5 * r.height)
    }
    const onDown = (e) => {
      try { renderer.domElement.setPointerCapture(e.pointerId) } catch { /* sin captura */ }
      toNdc(e)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(pickables, false)[0]
      if (hit && interactive && !anim && !queue.length) {
        const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
        const k = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]
        const ai = k.indexOf(Math.max(...k))
        const normal = new THREE.Vector3()
        normal.setComponent(ai, Math.sign(n.getComponent(ai)))
        drag = { mode: 'layer', id: e.pointerId, x: e.clientX, y: e.clientY, point: hit.point.clone(), normal, cubie: hit.object.userData.cubie }
        mascot('grab', 800)
      } else {
        drag = { mode: 'orbit', id: e.pointerId, x: e.clientX, y: e.clientY }
      }
    }
    const onMove = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (drag.mode === 'orbit') {
        orbit.theta -= dx * 0.009
        orbit.phi = Math.min(Math.PI - 0.25, Math.max(0.25, orbit.phi - dy * 0.009))
        drag.x = e.clientX
        drag.y = e.clientY
        return
      }
      if (drag.mode !== 'layer' || Math.hypot(dx, dy) < 14) return
      const r = renderer.domElement.getBoundingClientRect()
      const d = new THREE.Vector2(dx, dy).normalize()
      const p0 = project(drag.point, r)
      let best = null
      for (let i = 0; i < 3; i++) {
        if (drag.normal.getComponent(i) !== 0) continue
        const t = new THREE.Vector3().setComponent(i, 1)
        const sd = project(drag.point.clone().add(t.clone().multiplyScalar(0.5)), r).sub(p0)
        if (sd.length() < 1e-3) continue
        sd.normalize()
        const dd = sd.dot(d)
        if (!best || Math.abs(dd) > Math.abs(best.dd)) best = { t, dd }
      }
      drag.mode = 'done'
      if (!best) return
      const axisVec = new THREE.Vector3().crossVectors(drag.normal, best.t)
      const k = [Math.abs(axisVec.x), Math.abs(axisVec.y), Math.abs(axisVec.z)]
      const axis = k.indexOf(Math.max(...k))
      const layer = Math.sign(drag.cubie.position.getComponent(axis))
      const dir = Math.sign(best.dd) * Math.sign(axisVec.getComponent(axis))
      doMove({ axis, layer, dir }, 'user')
    }
    const onUp = (e) => { if (drag && drag.id === e.pointerId) drag = null }
    const el = renderer.domElement
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)

    // ---------- bucle ----------
    let raf
    const ease = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) // salida con rebote leve
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!anim && queue.length) startMove(queue.shift())
      if (anim) {
        const t = Math.min(1, (performance.now() - anim.t0) / anim.dur)
        anim.pivot.rotation[anim.ax] = ((anim.m.dir * Math.PI) / 2) * ease(t)
        if (t >= 1) finishMove()
      }
      if (!drag && interactive) orbit.theta += 0.0015
      const { theta, phi, r } = orbit
      camera.position.set(r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.cos(theta))
      camera.lookAt(0, -0.1, 0)
      renderer.render(scene, camera)
    }
    loop()

    api.current.resize = (w, h) => {
      renderer.setSize(w, h)
      camera.aspect = w / h
      const vfov = THREE.MathUtils.degToRad(camera.fov)
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect)
      orbit.r = 2.35 / Math.sin(Math.min(vfov, hfov) / 2)
      camera.updateProjectionMatrix()
    }

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      mount.removeChild(el)
    }
  }, [photo, level, seed, onWin])

  useEffect(() => {
    if (size.w && size.h) api.current?.resize?.(size.w, size.h)
  }, [size, level, seed])

  const hint = (e) => {
    if (api.current?.hint()) {
      sfx.magic()
      mascot('wow')
      burst(e.clientX, e.clientY, { count: 10, spread: 60 })
    } else sfx.wrong()
  }

  return (
    <>
      <Toolbar>
        <OptionPicker options={LEVELS} value={level} onChange={(v) => setLevel(v)} color="#7c3aed" />
        <motion.div animate={canHint ? { rotate: [0, -12, 12, 0] } : {}} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2 }}>
          <RoundBtn label="Pista mágica" silent onClick={hint} color={canHint ? 'linear-gradient(145deg,#fde047,#f59e0b)' : '#cbd5e1'} size={56}>
            <WandSparkles size={28} strokeWidth={2.5} />
          </RoundBtn>
        </motion.div>
        <RoundBtn label="Mezclar" onClick={() => setSeed((s) => s + 1)} color="#8b5cf6" size={52}>
          <Shuffle size={24} strokeWidth={2.6} />
        </RoundBtn>
      </Toolbar>
      <div ref={ref} className="absolute inset-0 game-area">
        <div ref={mountRef} className="absolute inset-0" key={level + '-' + seed} />
        <img src={photo.url} alt="" className="absolute right-3 bottom-3 w-[clamp(56px,14vmin,110px)] aspect-square rounded-2xl border-4 border-white toy-shadow-sm opacity-90" />
      </div>
    </>
  )
}
