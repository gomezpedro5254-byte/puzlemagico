// Genera los íconos PNG de la PWA sin dependencias (zlib + rasterizado propio).
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  const S = 3
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const [pr, pg, pb, pa] = pixel((x + (sx + 0.5) / S) / size, (y + (sy + 0.5) / S) / size)
        r += pr * pa; g += pg * pa; b += pb * pa; a += pa
      }
      const o = y * (size * 4 + 1) + 1 + x * 4
      raw[o] = a ? r / a : 0; raw[o + 1] = a ? g / a : 0; raw[o + 2] = a ? b / a : 0; raw[o + 3] = (a / (S * S)) * 255
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const star = (() => {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.17 : 0.36, t = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push([0.5 + r * Math.cos(t), 0.53 + r * Math.sin(t)])
  }
  return pts
})()
const inPoly = (x, y, p) => {
  let inside = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
function pixel(full) {
  return (x, y) => {
    const m = full ? 0 : 0.0, rad = 0.22
    // rounded square (full bleed for maskable-safe)
    const dx = Math.max(Math.abs(x - 0.5) - (0.5 - m - rad), 0), dy = Math.max(Math.abs(y - 0.5) - (0.5 - m - rad), 0)
    if (!full && Math.hypot(dx, dy) > rad) return [0, 0, 0, 0]
    const t = (x + y) / 2
    let c = mix([168, 85, 247], [255, 95, 162], t)
    const dot = Math.hypot(x - 0.78, y - 0.22) < 0.05 || Math.hypot(x - 0.22, y - 0.8) < 0.035
    if (dot) c = [255, 255, 255]
    if (inPoly(x, y, star)) c = mix([255, 236, 120], [255, 196, 40], y)
    return [...c, 1]
  }
}
writeFileSync('public/pwa-192.png', png(192, pixel(true)))
writeFileSync('public/pwa-512.png', png(512, pixel(true)))
writeFileSync('public/apple-touch-icon.png', png(180, pixel(true)))
console.log('icons ok')
