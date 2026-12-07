// Partes y formas pre-hechas para el editor de peces y de comida.
// Todo es SVG dibujado acá (sin imágenes externas). Los que dicen "c" usan el color elegido.

const INK = '#1e1b4b'
const url = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
const wrap = (vb, body) => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`)

/** Aclara un color hex (para panzas, lunares, brillos). */
export function lighten(hex, k = 0.45) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v) => Math.round(v + (255 - v) * k)
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`
}

// ---------- Calcomanías (se apoyan donde toca el dedo) ----------
// w = ancho base en el lienzo (720x480)
export const STAMPS = [
  // ojos
  { id: 'eye', w: 56, svg: () => wrap('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="58" cy="54" r="21" fill="${INK}"/><circle cx="64" cy="45" r="7" fill="#fff"/>`) },
  { id: 'eyeCute', w: 50, svg: () => wrap('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="${INK}"/><circle cx="64" cy="36" r="13" fill="#fff"/><circle cx="38" cy="66" r="7" fill="#fff"/>`) },
  { id: 'eyeLash', w: 62, svg: () => wrap('0 0 100 100', `<path d="M24 32 L14 14 M42 22 L38 4 M60 22 L66 4 M76 32 L88 16" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="58" r="36" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="56" cy="62" r="18" fill="#7c3aed"/><circle cx="56" cy="62" r="9" fill="${INK}"/><circle cx="63" cy="54" r="6" fill="#fff"/>`) },
  { id: 'eyeSleepy', w: 56, svg: () => wrap('0 0 100 70', `<path d="M10 24 Q50 70 90 24" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M22 40 L12 56 M50 50 L50 66 M78 40 L88 56" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`) },
  { id: 'eyeStar', w: 58, svg: () => wrap('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M50 22 L57 42 L78 42 L61 55 L68 76 L50 63 L32 76 L39 55 L22 42 L43 42 Z" fill="#facc15" stroke="#ca8a04" stroke-width="4" stroke-linejoin="round"/>`) },
  { id: 'eyeHeart', w: 56, svg: () => wrap('0 0 100 100', `<path d="M50 86 C10 58 6 30 26 18 C38 11 48 18 50 28 C52 18 62 11 74 18 C94 30 90 58 50 86Z" fill="#ec4899" stroke="#9d174d" stroke-width="6" stroke-linejoin="round"/><circle cx="34" cy="32" r="7" fill="#fff" opacity=".8"/>`) },
  { id: 'glasses', w: 120, svg: () => wrap('0 0 200 80', `<path d="M70 30 Q100 18 130 30" fill="none" stroke="${INK}" stroke-width="8"/><rect x="8" y="12" width="70" height="56" rx="24" fill="${INK}"/><rect x="122" y="12" width="70" height="56" rx="24" fill="${INK}"/><path d="M22 26 L40 26 M136 26 L154 26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>`) },
  // bocas
  { id: 'smile', w: 54, svg: () => wrap('0 0 100 60', `<path d="M10 14 Q50 70 90 14" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`) },
  { id: 'mouthOpen', w: 48, svg: () => wrap('0 0 100 100', `<ellipse cx="50" cy="50" rx="34" ry="40" fill="#7f1d1d" stroke="${INK}" stroke-width="8"/><ellipse cx="50" cy="72" rx="20" ry="12" fill="#f472b6"/>`) },
  { id: 'kiss', w: 52, svg: () => wrap('0 0 100 80', `<path d="M50 30 C40 10 10 14 12 36 C14 58 40 70 50 74 C60 70 86 58 88 36 C90 14 60 10 50 30Z" fill="#f43f5e" stroke="#9f1239" stroke-width="6" stroke-linejoin="round"/><path d="M18 40 Q50 52 82 40" fill="none" stroke="#9f1239" stroke-width="5" stroke-linecap="round"/>`) },
  { id: 'teeth', w: 64, svg: () => wrap('0 0 120 70', `<path d="M8 12 Q60 20 112 12 Q100 66 60 66 Q20 66 8 12Z" fill="#7f1d1d" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M22 16 L30 34 L40 17 L50 36 L60 18 L70 36 L80 17 L90 34 L98 16Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`) },
  { id: 'tongue', w: 56, svg: () => wrap('0 0 100 90', `<path d="M10 20 Q50 50 90 20" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M36 34 Q34 78 52 78 Q70 78 66 34Z" fill="#f472b6" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M51 44 L51 64" stroke="#be185d" stroke-width="4" stroke-linecap="round"/>`) },
  { id: 'cheeks', w: 50, svg: () => wrap('0 0 100 60', `<ellipse cx="50" cy="30" rx="44" ry="24" fill="#f9a8d4" opacity=".85"/>`) },
  // aletas, colas y adornos (con el color elegido)
  { id: 'fin', w: 90, svg: (c) => wrap('0 0 120 90', `<path d="M10 84 C20 30 60 6 112 8 C92 30 84 56 86 84 Z" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M34 80 Q52 40 92 22 M58 82 Q66 52 96 40" fill="none" stroke="${INK}" stroke-width="4" opacity=".4" stroke-linecap="round"/>`) },
  { id: 'tail', w: 100, svg: (c) => wrap('0 0 110 120', `<path d="M104 60 L14 8 Q40 60 14 112 Z" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M90 60 L36 30 M90 60 L36 90 M92 60 L30 60" stroke="${INK}" stroke-width="4" opacity=".35" stroke-linecap="round"/>`) },
  { id: 'spots', w: 80, svg: (c) => wrap('0 0 100 100', `<g fill="${lighten(c, 0.55)}" stroke="${INK}" stroke-width="3"><circle cx="24" cy="30" r="14"/><circle cx="66" cy="22" r="10"/><circle cx="56" cy="62" r="17"/><circle cx="20" cy="76" r="9"/><circle cx="86" cy="70" r="8"/></g>`) },
  { id: 'stripes', w: 70, svg: (c) => wrap('0 0 100 120', `<path d="M20 6 Q36 60 20 114 M54 6 Q70 60 54 114 M88 6 Q100 60 88 114" fill="none" stroke="${lighten(c, 0.6)}" stroke-width="14" stroke-linecap="round"/>`) },
  { id: 'scales', w: 80, svg: (c) => wrap('0 0 100 80', `<g fill="none" stroke="${lighten(c, 0.6)}" stroke-width="5" stroke-linecap="round">${[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => `<path d="M${8 + k * 24 + (r % 2) * 12} ${16 + r * 24} q12 14 24 0"/>`).join('')).join('')}</g>`) },
  { id: 'star', w: 50, svg: () => wrap('0 0 100 100', `<path d="M50 6 L62 38 L96 38 L68 58 L79 92 L50 72 L21 92 L32 58 L4 38 L38 38 Z" fill="#facc15" stroke="#a16207" stroke-width="5" stroke-linejoin="round"/>`) },
  { id: 'heart', w: 46, svg: () => wrap('0 0 100 100', `<path d="M50 88 C8 60 4 30 26 16 C40 8 48 18 50 28 C52 18 60 8 74 16 C96 30 92 60 50 88Z" fill="#f43f5e" stroke="#9f1239" stroke-width="6" stroke-linejoin="round"/>`) },
  { id: 'crown', w: 74, svg: () => wrap('0 0 120 90', `<path d="M10 80 L14 22 L40 50 L60 10 L80 50 L106 22 L110 80 Z" fill="#facc15" stroke="#a16207" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="62" r="9" fill="#ec4899"/><circle cx="32" cy="66" r="6" fill="#22d3ee"/><circle cx="88" cy="66" r="6" fill="#22d3ee"/>`) },
  { id: 'bow', w: 66, svg: () => wrap('0 0 120 80', `<path d="M60 40 L12 8 Q2 40 12 72 Z M60 40 L108 8 Q118 40 108 72 Z" fill="#f472b6" stroke="#9d174d" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="40" r="13" fill="#ec4899" stroke="#9d174d" stroke-width="6"/>`) },
  { id: 'flower', w: 56, svg: () => wrap('0 0 100 100', `<g fill="#fff" stroke="#db2777" stroke-width="4">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="26" rx="15" ry="22" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="14" fill="#facc15" stroke="#a16207" stroke-width="4"/>`) },
  { id: 'bubble', w: 40, svg: () => wrap('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="#e0f2fe" fill-opacity=".5" stroke="#0284c7" stroke-width="6"/><path d="M28 40 Q32 26 46 22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`) },
]

// ---------- Formas de pez (se ponen grandes en el centro, con el color elegido) ----------
const body = (c, d, extra = '') => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${extra}`

export const FISH_SHAPES = [
  { id: 'classic', svg: (c) => wrap('0 0 320 200', body(c, 'M118 60 L150 22 L190 50 Z') + body(c, 'M80 100 L12 46 Q34 100 12 154 Z') + body(c, 'M76 100 C110 30 240 22 300 92 Q308 100 300 108 C240 178 110 170 76 100 Z') + `<path d="M150 132 Q200 150 250 126" fill="none" stroke="${lighten(c)}" stroke-width="14" stroke-linecap="round"/>`) },
  { id: 'round', svg: (c) => wrap('0 0 300 240', body(c, 'M92 120 L14 64 Q40 120 14 176 Z') + body(c, 'M150 46 L176 10 L204 48 Z') + `<circle cx="180" cy="120" r="102" fill="${c}" stroke="${INK}" stroke-width="7"/>` + body(c, 'M168 150 Q150 186 186 186 Z') + `<ellipse cx="190" cy="170" rx="60" ry="24" fill="${lighten(c)}"/>`) },
  { id: 'angel', svg: (c) => wrap('0 0 280 300', body(c, 'M150 70 L120 6 L210 80 Z') + body(c, 'M150 230 L120 294 L210 220 Z') + body(c, 'M64 150 L8 106 Q26 150 8 194 Z') + body(c, 'M60 150 L160 52 Q220 80 266 150 Q220 220 160 248 Z') + `<path d="M130 90 Q146 150 130 210 M170 70 Q186 150 170 230" fill="none" stroke="${lighten(c)}" stroke-width="12" stroke-linecap="round"/>`) },
  { id: 'puffer', svg: (c) => {
    const spikes = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2
      const p = (r, da) => `${(160 + Math.cos(a + da) * r).toFixed(1)} ${(130 + Math.sin(a + da) * r).toFixed(1)}`
      return `M${p(90, -0.12)} L${p(120, 0)} L${p(90, 0.12)}`
    }).join(' ')
    return wrap('0 0 320 260', `<path d="${spikes}" fill="${lighten(c, 0.3)}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + body(c, 'M66 130 L10 92 Q24 130 10 168 Z') + `<circle cx="160" cy="130" r="96" fill="${c}" stroke="${INK}" stroke-width="7"/><ellipse cx="170" cy="176" rx="64" ry="30" fill="${lighten(c)}"/>`)
  } },
  { id: 'shark', svg: (c) => wrap('0 0 360 200', body(c, 'M150 66 L176 8 L214 70 Z') + body(c, 'M66 100 L20 30 Q42 96 22 172 Z') + body(c, 'M60 100 C120 50 260 44 350 96 C300 150 150 156 60 100 Z') + body(c, 'M190 128 L170 176 L232 130 Z') + `<path d="M150 116 Q240 140 330 104" fill="none" stroke="${lighten(c, 0.6)}" stroke-width="14" stroke-linecap="round"/><path d="M262 96 Q268 104 262 112 M276 94 Q282 104 276 114" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`) },
  { id: 'whale', svg: (c) => wrap('0 0 360 220', body(c, 'M70 110 L18 46 Q36 66 56 70 Q30 40 40 22 Q62 60 86 104 Z') + body(c, 'M70 120 C100 40 220 30 300 70 Q352 100 332 150 Q300 198 190 196 C120 194 90 160 70 120 Z') + `<path d="M140 180 Q230 196 320 150" fill="none" stroke="${lighten(c)}" stroke-width="18" stroke-linecap="round"/><path d="M230 36 Q222 10 212 18 M230 36 Q240 8 252 18" stroke="#38bdf8" stroke-width="7" fill="none" stroke-linecap="round"/>`) },
]

// ---------- Formas de comida ----------
export const FOOD_SHAPES = [
  { id: 'cookie', svg: (c) => wrap('0 0 200 200', `<circle cx="100" cy="100" r="88" fill="${c}" stroke="${INK}" stroke-width="7"/><g fill="#422006"><circle cx="70" cy="70" r="12"/><circle cx="126" cy="60" r="10"/><circle cx="120" cy="120" r="13"/><circle cx="66" cy="130" r="9"/><circle cx="96" cy="96" r="7"/></g>`) },
  { id: 'donut', svg: (c) => wrap('0 0 200 200', `<circle cx="100" cy="100" r="88" fill="#fcd34d" stroke="${INK}" stroke-width="7"/><path d="M100 22 C150 20 186 60 178 104 C172 140 140 130 130 150 C110 180 60 170 40 140 C14 100 40 24 100 22Z" fill="${c}"/><circle cx="100" cy="100" r="30" fill="#fff" stroke="${INK}" stroke-width="7"/><g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M60 60 l10 6 M140 56 l-6 10 M150 110 l10 -4 M76 136 l6 -10 M110 46 l8 4"/></g>`) },
  { id: 'apple', svg: (c) => wrap('0 0 200 200', `<path d="M100 50 C60 20 10 50 20 110 C30 170 70 190 100 176 C130 190 170 170 180 110 C190 50 140 20 100 50Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M100 50 Q104 24 118 12" stroke="#78350f" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M106 36 Q140 10 160 32 Q130 52 106 36Z" fill="#22c55e" stroke="${INK}" stroke-width="5"/><ellipse cx="62" cy="90" rx="14" ry="24" fill="#fff" opacity=".5"/>`) },
  { id: 'worm', svg: (c) => wrap('0 0 220 120', `<path d="M24 80 Q60 10 100 70 T180 60" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M24 80 Q60 10 100 70 T180 60" fill="none" stroke="${c}" stroke-width="28" stroke-linecap="round"/><circle cx="186" cy="54" r="6" fill="${INK}"/>`) },
  { id: 'starFood', svg: (c) => wrap('0 0 200 200', `<path d="M100 10 L124 74 L192 76 L138 118 L158 184 L100 146 L42 184 L62 118 L8 76 L76 74 Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`) },
  { id: 'candy', svg: (c) => wrap('0 0 240 140', `<path d="M70 70 L14 26 L24 70 L14 114 Z M170 70 L226 26 L216 70 L226 114 Z" fill="${lighten(c, 0.4)}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="120" cy="70" r="54" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M84 46 Q120 70 100 112 M130 22 Q150 70 128 120" stroke="#fff" stroke-width="10" fill="none" opacity=".7" stroke-linecap="round"/>`) },
]

const cache = new Map()
/** Carga (y guarda en memoria) la imagen de un SVG. */
export function svgImage(src) {
  if (cache.has(src)) return cache.get(src)
  const p = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src })
  cache.set(src, p)
  return p
}
