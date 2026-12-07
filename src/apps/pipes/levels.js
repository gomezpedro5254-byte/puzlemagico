// Generador de niveles de tuberías. Cada nivel sale siempre igual (semilla fija).
// Direcciones: 0 = arriba, 1 = derecha, 2 = abajo, 3 = izquierda.

export const DX = [0, 1, 0, -1]
export const DY = [-1, 0, 1, 0]
export const opp = (d) => (d + 2) % 4

/** Bocas que tiene cada pieza (sin girar). */
const BASE = { straight: [0, 2], curve: [0, 1], cross: [0, 1, 2, 3] }
export function ends(type, rot) {
  return BASE[type].map((d) => (d + rot) % 4)
}
/** Por dónde sale la bola si entra por el lado "side". null = no puede entrar. */
export function through(type, rot, side) {
  const e = ends(type, rot)
  if (!e.includes(side)) return null
  if (type === 'cross') return opp(side)
  return e.find((d) => d !== side)
}

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// [ancho, alto, piezas para poner, piezas mal giradas, piezas de más, piedras]
const TABLE = [
  [3, 3, 1, 0, 0, 0], [3, 3, 1, 1, 0, 0], [3, 3, 2, 0, 0, 1], [3, 3, 2, 1, 0, 1],
  [4, 3, 2, 1, 0, 1], [4, 3, 3, 1, 0, 1], [4, 3, 3, 2, 1, 1], [4, 4, 3, 2, 1, 2],
  [4, 4, 4, 2, 1, 2], [4, 4, 4, 3, 1, 2], [5, 4, 4, 3, 1, 2], [5, 4, 5, 3, 1, 3],
  [5, 4, 5, 4, 2, 3], [5, 5, 5, 4, 2, 3], [5, 5, 6, 4, 2, 3], [6, 4, 6, 4, 2, 3],
  [6, 4, 6, 5, 2, 4], [6, 5, 7, 5, 2, 4], [6, 5, 7, 6, 2, 4], [6, 5, 8, 6, 3, 4],
]
export const LEVEL_COUNT = TABLE.length

function findPath(W, H, r, exitSide) {
  const cells = W * H
  const minLen = Math.max(3, Math.ceil(cells * 0.45))
  const maxLen = Math.ceil(cells * 0.8)
  const onExit = (x, y) => (exitSide === 1 ? x === W - 1 : exitSide === 0 ? y === 0 : y === H - 1)
  for (let tries = 0; tries < 4000; tries++) {
    const sy = Math.floor(r() * H)
    const path = [[0, sy]]
    const seen = new Set(['0,' + sy])
    while (path.length < maxLen) {
      const [x, y] = path[path.length - 1]
      if (path.length >= minLen && onExit(x, y) && !(exitSide !== 1 && x === 0)) return path
      const opts = [0, 1, 2, 3].filter((d) => {
        const nx = x + DX[d], ny = y + DY[d]
        return nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(nx + ',' + ny)
      })
      if (!opts.length) break
      const d = opts[Math.floor(r() * opts.length)]
      const nx = x + DX[d], ny = y + DY[d]
      path.push([nx, ny]); seen.add(nx + ',' + ny)
    }
  }
  return null
}

const dirTo = ([ax, ay], [bx, by]) => (bx > ax ? 1 : bx < ax ? 3 : by > ay ? 2 : 0)

export function makeLevel(n) {
  const [W, H, missing, wrong, decoys, rocks] = TABLE[n]
  for (let seed = 1000 + n * 97; ; seed++) {
    const r = rng(seed)
    const exitSide = n < 6 ? 1 : [1, 0, 2][Math.floor(r() * 3)]
    const path = findPath(W, H, r, exitSide)
    if (!path) continue
    const grid = {}
    path.forEach((c, i) => {
      const inD = i === 0 ? 3 : dirTo(c, path[i - 1])
      const outD = i === path.length - 1 ? exitSide : dirTo(c, path[i + 1])
      let type, rot
      if (inD === opp(outD)) { type = 'straight'; rot = inD % 2 }
      else { type = 'curve'; rot = outD === (inD + 1) % 4 ? inD : outD }
      grid[c[0] + ',' + c[1]] = { type, rot, locked: true }
    })
    const solution = JSON.parse(JSON.stringify(grid))
    // piezas que hay que poner (van a la bandeja)
    const keys = path.map((c) => c[0] + ',' + c[1])
    const order = keys.slice().sort(() => r() - 0.5)
    const tray = []
    order.slice(0, missing).forEach((k) => {
      const t = grid[k]
      tray.push({ id: 'p' + tray.length, type: t.type, rot: Math.floor(r() * 4) })
      delete grid[k]
    })
    // piezas en su lugar pero mal giradas (se pueden girar)
    order.slice(missing, missing + wrong).forEach((k) => {
      const t = grid[k]
      const off = t.type === 'straight' ? 1 : 1 + Math.floor(r() * 3)
      grid[k] = { ...t, rot: (t.rot + off) % 4, locked: false, turn: true }
    })
    // piezas de más
    for (let i = 0; i < decoys; i++) {
      const type = ['straight', 'curve', 'cross'][Math.floor(r() * 3)]
      tray.push({ id: 'p' + tray.length, type, rot: Math.floor(r() * 4) })
    }
    tray.sort(() => r() - 0.5)
    // piedras en lugares libres
    const free = []
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!keys.includes(x + ',' + y)) free.push(x + ',' + y)
    free.sort(() => r() - 0.5).slice(0, rocks).forEach((k) => { grid[k] = { rock: true } })
    const last = path[path.length - 1]
    return { W, H, grid, tray, solution, start: path[0], exit: { x: last[0] + DX[exitSide], y: last[1] + DY[exitSide], side: exitSide } }
  }
}

/** Recorre la bola. Devuelve las celdas por las que pasa y si llegó a la meta. */
export function simulate(level, grid) {
  const steps = []
  let [x, y] = level.start
  let moving = 1 // entra desde la izquierda, yendo a la derecha
  for (let guard = 0; guard < 200; guard++) {
    if (x === level.exit.x && y === level.exit.y) return { steps, win: true }
    const inside = x >= 0 && y >= 0 && x < level.W && y < level.H
    if (!inside) return { steps, win: false, fail: { x, y, side: opp(moving), outside: true } }
    const t = grid[x + ',' + y]
    const side = opp(moving)
    const out = t && !t.rock ? through(t.type, t.rot, side) : null
    if (out == null) return { steps, win: false, fail: { x, y, side } }
    steps.push({ x, y, from: side, to: out })
    moving = out
    x += DX[out]; y += DY[out]
  }
  return { steps, win: false, fail: null }
}
