// Stickers dibujados a mano en SVG (viewBox 0 0 100 100), con contorno de caricatura.
const OL = '#3d2466'
const S = `stroke="${OL}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`
const shine = (x, y, rx = 6, ry = 3.5, rot = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".6" transform="rotate(${rot} ${x} ${y})"/>`
const heartPath = (x, y, s) => `M${x} ${y + 14 * s}C${x - 22 * s} ${y - 2 * s} ${x - 12 * s} ${y - 20 * s} ${x} ${y - 7 * s}C${x + 12 * s} ${y - 20 * s} ${x + 22 * s} ${y - 2 * s} ${x} ${y + 14 * s}Z`

const ART = {
  crown: `
    <path d="M14 74 L9 30 L31 50 L50 16 L69 50 L91 30 L86 74Z" fill="#fde047" ${S}/>
    <path d="M20 60 L18 42 L31 56 Z M80 60 L82 42 L69 56Z" fill="#facc15"/>
    <rect x="12" y="70" width="76" height="16" rx="6" fill="#fbbf24" ${S}/>
    <circle cx="9" cy="30" r="6" fill="#f472b6" ${S}/><circle cx="50" cy="16" r="6" fill="#60a5fa" ${S}/><circle cx="91" cy="30" r="6" fill="#f472b6" ${S}/>
    <circle cx="30" cy="78" r="4.5" fill="#3b82f6"/><path d="M50 72 l6 6 -6 6 -6 -6z" fill="#ef4444"/><circle cx="70" cy="78" r="4.5" fill="#22c55e"/>
    ${shine(30, 44, 7, 3)}`,
  partyHat: `
    <path d="M50 10 L80 86 Q50 97 20 86Z" fill="#60a5fa" ${S}/>
    <path d="M42 30 L58 30 M35 48 L65 48 M28 66 L72 66" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>
    <circle cx="44" cy="39" r="3" fill="#f472b6"/><circle cx="58" cy="57" r="3" fill="#f472b6"/><circle cx="40" cy="76" r="3" fill="#fff"/><circle cx="62" cy="78" r="3" fill="#a855f7"/>
    <path d="M20 86 Q50 97 80 86" fill="none" ${S}/>
    <g fill="#f472b6" ${S}><circle cx="50" cy="9" r="8"/></g>
    <path d="M44 4 l-4 -3 M56 4 l4 -3 M50 1 v-4" stroke="#f472b6" stroke-width="3" stroke-linecap="round"/>`,
  sunglasses: `
    <path d="M4 40 Q50 32 96 40" fill="none" ${S}/>
    <path d="M8 40 h36 q2 22 -16 22 q-20 0 -20 -22z" fill="#1e1b4b" ${S}/>
    <path d="M56 40 h36 q0 22 -20 22 q-18 0 -16 -22z" fill="#1e1b4b" ${S}/>
    <path d="M44 42 Q50 37 56 42" fill="none" ${S}/>
    <path d="M14 45 l10 0 M62 45 l10 0" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round"/>
    <path d="M16 52 l5 -5 M64 52 l5 -5" stroke="#f0abfc" stroke-width="3" stroke-linecap="round"/>`,
  heartGlasses: `
    <path d="M4 38 Q50 30 96 38" fill="none" ${S}/>
    <path d="${heartPath(27, 48, 1.15)}" fill="#f472b6" ${S}/>
    <path d="${heartPath(73, 48, 1.15)}" fill="#f472b6" ${S}/>
    <path d="M44 44 Q50 39 56 44" fill="none" ${S}/>
    ${shine(20, 42, 5, 3)}${shine(66, 42, 5, 3)}`,
  mustache: `
    <path d="M50 44 C40 34 22 36 18 50 C14 60 4 58 3 50 C2 66 22 72 34 64 C42 59 47 56 50 54 C53 56 58 59 66 64 C78 72 98 66 97 50 C96 58 86 60 82 50 C78 36 60 34 50 44Z" fill="#92400e" ${S}/>
    <path d="M30 50 Q38 47 44 52 M70 50 Q62 47 56 52" stroke="#b45309" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  clownNose: `
    <circle cx="50" cy="52" r="30" fill="#ef4444" ${S}/>
    ${shine(39, 40, 9, 5)}<circle cx="60" cy="64" r="3" fill="#fff" opacity=".4"/>`,
  bow: `
    <path d="M50 50 C36 30 10 26 10 44 C10 64 36 66 50 50Z" fill="#f472b6" ${S}/>
    <path d="M50 50 C64 30 90 26 90 44 C90 64 64 66 50 50Z" fill="#f472b6" ${S}/>
    <path d="M44 54 L34 82 L44 76 L50 86 L52 56Z M56 54 L66 82 L56 76 L50 86" fill="#ec4899" ${S}/>
    <circle cx="25" cy="43" r="3.5" fill="#fff"/><circle cx="34" cy="52" r="3" fill="#fff"/><circle cx="74" cy="42" r="3.5" fill="#fff"/><circle cx="66" cy="52" r="3" fill="#fff"/>
    <rect x="42" y="42" width="16" height="16" rx="6" fill="#ec4899" ${S}/>`,
  catEars: `
    <path d="M8 78 Q50 46 92 78" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/>
    <path d="M8 78 Q50 46 92 78" fill="none" stroke="#a855f7" stroke-width="6" stroke-linecap="round"/>
    <path d="M14 70 L18 22 L42 56Z" fill="#fb923c" ${S}/><path d="M86 70 L82 22 L58 56Z" fill="#fb923c" ${S}/>
    <path d="M21 60 L23 36 L35 54Z M79 60 L77 36 L65 54Z" fill="#fbcfe8"/>`,
  bunnyEars: `
    <path d="M8 86 Q50 56 92 86" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/>
    <path d="M8 86 Q50 56 92 86" fill="none" stroke="#f472b6" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 74 C14 50 16 6 30 6 C44 6 44 50 38 72Z" fill="#fff" ${S}/>
    <path d="M70 72 C62 50 60 6 74 8 C90 10 86 52 76 74Z" fill="#fff" ${S}/>
    <path d="M31 62 C24 46 24 16 30 16 C36 16 38 44 35 62Z M71 62 C67 46 66 18 73 18 C80 20 79 46 74 62Z" fill="#fbcfe8"/>`,
  star: `
    <path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#fde047" ${S}/>
    <circle cx="41" cy="50" r="4" fill="${OL}"/><circle cx="59" cy="50" r="4" fill="${OL}"/>
    <path d="M43 60 Q50 67 57 60" fill="none" ${S}/>
    <circle cx="34" cy="58" r="4" fill="#fb7185" opacity=".6"/><circle cx="66" cy="58" r="4" fill="#fb7185" opacity=".6"/>`,
  heart: `
    <path d="${heartPath(50, 52, 2.4)}" fill="#ef4444" ${S}/>
    ${shine(30, 34, 8, 4.5)}`,
  rainbow: `
    <path d="M10 72 A40 40 0 0 1 90 72" fill="none" stroke="#ef4444" stroke-width="9"/>
    <path d="M19 72 A31 31 0 0 1 81 72" fill="none" stroke="#fb923c" stroke-width="9"/>
    <path d="M28 72 A22 22 0 0 1 72 72" fill="none" stroke="#facc15" stroke-width="9"/>
    <path d="M37 72 A13 13 0 0 1 63 72" fill="none" stroke="#4ade80" stroke-width="9"/>
    <g fill="#fff" ${S}><path d="M4 80 a9 9 0 0 1 10 -11 a10 10 0 0 1 18 2 a8 8 0 0 1 2 15 h-26 a6 6 0 0 1 -4 -6z"/><path d="M66 80 a9 9 0 0 1 10 -11 a10 10 0 0 1 18 2 a8 8 0 0 1 2 15 h-26 a6 6 0 0 1 -4 -6z"/></g>`,
  flower: `
    <g fill="#f9a8d4" ${S}>
      <circle cx="50" cy="26" r="16"/><circle cx="73" cy="43" r="16"/><circle cx="64" cy="70" r="16"/><circle cx="36" cy="70" r="16"/><circle cx="27" cy="43" r="16"/>
    </g>
    <circle cx="50" cy="50" r="14" fill="#fde047" ${S}/>
    <circle cx="46" cy="47" r="2" fill="${OL}"/><circle cx="54" cy="47" r="2" fill="${OL}"/><path d="M45 54 Q50 58 55 54" fill="none" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`,
  lollipop: `
    <rect x="46" y="58" width="8" height="40" rx="4" fill="#fff" ${S}/>
    <circle cx="50" cy="36" r="30" fill="#f0abfc" ${S}/>
    <path d="M50 36 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16 a20 20 0 1 1 -20 -20" fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round"/>
    ${shine(36, 22, 6, 3.5)}`,
  horn: `
    <path d="M50 4 L66 80 Q50 88 34 80Z" fill="#fde68a" ${S}/>
    <path d="M38 66 L62 56 M41 50 L59 42 M44 34 L56 28 M47 20 L53 17" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
    <g ${S}><circle cx="30" cy="86" r="8" fill="#f9a8d4"/><circle cx="70" cy="86" r="8" fill="#a5f3fc"/><circle cx="50" cy="90" r="8" fill="#c4b5fd"/></g>
    <circle cx="30" cy="86" r="3" fill="#fde047"/><circle cx="70" cy="86" r="3" fill="#fde047"/><circle cx="50" cy="90" r="3" fill="#fde047"/>`,
  butterfly: `
    <path d="M48 46 C30 16 4 18 8 40 C10 54 30 56 48 50Z" fill="#60a5fa" ${S}/>
    <path d="M52 46 C70 16 96 18 92 40 C90 54 70 56 52 50Z" fill="#60a5fa" ${S}/>
    <path d="M48 52 C30 56 14 70 24 82 C34 90 46 72 48 58Z" fill="#f472b6" ${S}/>
    <path d="M52 52 C70 56 86 70 76 82 C66 90 54 72 52 58Z" fill="#f472b6" ${S}/>
    <circle cx="24" cy="36" r="6" fill="#fde047"/><circle cx="76" cy="36" r="6" fill="#fde047"/><circle cx="30" cy="74" r="4" fill="#fff"/><circle cx="70" cy="74" r="4" fill="#fff"/>
    <rect x="45" y="34" width="10" height="46" rx="5" fill="${OL}"/>
    <path d="M48 36 Q42 22 36 18 M52 36 Q58 22 64 18" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="36" cy="18" r="3" fill="${OL}"/><circle cx="64" cy="18" r="3" fill="${OL}"/>`,
}

export const STICKERS = Object.entries(ART).map(([k, body]) => ({
  k,
  url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="256" height="256">${body}</svg>`),
}))
