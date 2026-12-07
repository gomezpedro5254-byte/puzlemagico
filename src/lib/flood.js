/** Relleno con balde: si la pintura "se escapa" hasta el borde, no rellena (no hay figura cerrada). */
export function floodFill(ctx, x, y, hex, CW, CH, { leak = true } = {}) {
  const img = ctx.getImageData(0, 0, CW, CH)
  const d = img.data
  const i0 = (y * CW + x) * 4
  const t = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]]
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]
  if (Math.abs(t[0] - c[0]) + Math.abs(t[1] - c[1]) + Math.abs(t[2] - c[2]) < 10 && t[3] > 250) return 'same'
  const same = (p) => {
    const a = d[p + 3]
    if (t[3] < 40) return a < 90
    return a > 40 && Math.abs(d[p] - t[0]) + Math.abs(d[p + 1] - t[1]) + Math.abs(d[p + 2] - t[2]) < 90
  }
  const seen = new Uint8Array(CW * CH)
  const stack = [x, y]
  const fill = []
  while (stack.length) {
    const py = stack.pop(), px = stack.pop()
    const k = py * CW + px
    if (seen[k]) continue
    seen[k] = 1
    if (!same(k * 4)) continue
    if (leak && (px === 0 || py === 0 || px === CW - 1 || py === CH - 1)) return 'leak'
    fill.push(k)
    if (px < CW - 1) stack.push(px + 1, py)
    if (px > 0) stack.push(px - 1, py)
    if (py < CH - 1) stack.push(px, py + 1)
    if (py > 0) stack.push(px, py - 1)
  }
  const done = new Uint8Array(CW * CH)
  for (const k of fill) { const p = k * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; done[k] = 1 }
  // engorda el borde 2 píxeles: tapa el borde semitransparente del trazo para que no quede una línea clara
  let edge = fill
  for (let pass = 0; pass < 2; pass++) {
    const next = []
    for (const k of edge) {
      const kx = k % CW
      for (const nk of [kx < CW - 1 ? k + 1 : -1, kx > 0 ? k - 1 : -1, k + CW, k - CW]) {
        if (nk < 0 || nk >= CW * CH || done[nk]) continue
        const p = nk * 4
        if (d[p + 3] >= 250 && t[3] >= 250) {
          // pixel suavizado entre el color tapado y el trazo: se corre hacia el color nuevo
          const diff = Math.abs(d[p] - t[0]) + Math.abs(d[p + 1] - t[1]) + Math.abs(d[p + 2] - t[2])
          const w = 1 - diff / 420
          if (w > 0) {
            for (let j = 0; j < 3; j++) d[p + j] = Math.max(0, Math.min(255, Math.round(d[p + j] + (c[j] - t[j]) * w)))
            done[nk] = 1; next.push(nk)
          }
        } else if (d[p + 3] < 250) {
          const a = d[p + 3] / 255
          d[p] = Math.round(d[p] * a + c[0] * (1 - a)); d[p + 1] = Math.round(d[p + 1] * a + c[1] * (1 - a)); d[p + 2] = Math.round(d[p + 2] * a + c[2] * (1 - a)); d[p + 3] = 255
          done[nk] = 1; next.push(nk)
        }
      }
    }
    edge = next
  }
  ctx.putImageData(img, 0, 0)
  return 'ok'
}
