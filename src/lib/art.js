import { MORE_ART } from './art2'

// Ilustraciones incluidas (SVG generado en código, sin archivos externos).

function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512"><defs>${defs}</defs>${body}</svg>`

function starShape(cx, cy, r, fill, rot = 0) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r
    const t = -Math.PI / 2 + rot + (i * Math.PI) / 5
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`)
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke-linejoin="round"/>`
}

const cloud = (x, y, s, fill = '#fff', op = 1) =>
  `<g opacity="${op}" fill="${fill}"><ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${26 * s}"/><circle cx="${x - 22 * s}" cy="${y - 14 * s}" r="${22 * s}"/><circle cx="${x + 12 * s}" cy="${y - 22 * s}" r="${28 * s}"/><circle cx="${x + 34 * s}" cy="${y - 4 * s}" r="${18 * s}"/></g>`

const flower = (x, y, c) =>
  `<g><circle cx="${x - 7}" cy="${y}" r="7" fill="${c}"/><circle cx="${x + 7}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y - 7}" r="7" fill="${c}"/><circle cx="${x}" cy="${y + 7}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="5" fill="#ffe14d"/></g>`

const OL = '#3d2466'

function spaceCat() {
  const r = rng(7)
  let stars = ''
  for (let i = 0; i < 70; i++) stars += `<circle cx="${(r() * 512).toFixed(0)}" cy="${(r() * 512).toFixed(0)}" r="${(0.8 + r() * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`
  const colors = ['#ffe14d', '#7ee8ff', '#ff9ad5']
  for (let i = 0; i < 9; i++) stars += starShape(20 + r() * 470, 20 + r() * 470, 6 + r() * 8, colors[i % 3], r())
  const defs = `
  <radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#6a4be0"/><stop offset="0.55" stop-color="#2c1b84"/><stop offset="1" stop-color="#120a3d"/></radialGradient>
  <linearGradient id="pl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3e0"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient>
  <linearGradient id="pl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8affc1"/><stop offset="1" stop-color="#20b486"/></linearGradient>
  <radialGradient id="glass" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#d8f6ff" stop-opacity="0.5"/><stop offset="1" stop-color="#7fd3ff" stop-opacity="0.12"/></radialGradient>
  <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff6b3d"/></linearGradient>`
  const body = `
  <rect width="512" height="512" fill="url(#bg)"/>
  <ellipse cx="160" cy="140" rx="150" ry="60" fill="#ff7bd5" opacity="0.12" transform="rotate(-20 160 140)"/>
  <ellipse cx="380" cy="380" rx="170" ry="60" fill="#5ee3ff" opacity="0.10" transform="rotate(-25 380 380)"/>
  ${stars}
  <g transform="translate(420 100)">
    <ellipse rx="92" ry="22" fill="none" stroke="#ffd84d" stroke-width="10" transform="rotate(-18)"/>
    <circle r="55" fill="url(#pl)" stroke="${OL}" stroke-width="4"/>
    <path d="M-50 -10 Q0 10 52 -14" stroke="#ff7fc0" stroke-width="9" fill="none" opacity="0.7"/>
    <path d="M-45 22 Q0 38 46 18" stroke="#ffd1ea" stroke-width="7" fill="none" opacity="0.7"/>
    <path d="M-88 10 A92 22 -18 0 0 88 -10" fill="none" stroke="#ffd84d" stroke-width="10" transform="rotate(-18)" opacity="0"/>
  </g>
  <g transform="translate(78 430)">
    <circle r="44" fill="#ffe9a8" stroke="${OL}" stroke-width="4"/>
    <circle cx="-14" cy="-10" r="9" fill="#f3cf75"/><circle cx="16" cy="8" r="12" fill="#f3cf75"/><circle cx="-6" cy="22" r="6" fill="#f3cf75"/>
  </g>
  <circle cx="455" cy="440" r="26" fill="url(#pl2)" stroke="${OL}" stroke-width="4"/>
  <g transform="translate(92 120) rotate(35)">
    <path d="M0 -50 Q22 -20 18 30 L-18 30 Q-22 -20 0 -50Z" fill="#f4f6ff" stroke="${OL}" stroke-width="4"/>
    <circle cy="-8" r="10" fill="#7ee8ff" stroke="${OL}" stroke-width="3"/>
    <path d="M-18 14 L-32 38 L-16 32Z M18 14 L32 38 L16 32Z" fill="#ff5d73" stroke="${OL}" stroke-width="3"/>
    <path d="M-12 32 Q0 70 12 32Z" fill="url(#fl)"/>
  </g>
  <path d="M330 420 Q400 380 380 320 Q372 296 392 290" stroke="#ff9f43" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="M352 404 l10 14 M372 380 l14 8 M382 350 l14 2" stroke="#e67e22" stroke-width="7" stroke-linecap="round"/>
  <rect x="168" y="318" width="176" height="160" rx="66" fill="#f4f6ff" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="168" cy="382" rx="30" ry="46" fill="#f4f6ff" stroke="${OL}" stroke-width="5" transform="rotate(25 168 382)"/>
  <ellipse cx="344" cy="382" rx="30" ry="46" fill="#f4f6ff" stroke="${OL}" stroke-width="5" transform="rotate(-25 344 382)"/>
  <circle cx="150" cy="418" r="18" fill="#ff9f43" stroke="${OL}" stroke-width="4"/>
  <circle cx="362" cy="418" r="18" fill="#ff9f43" stroke="${OL}" stroke-width="4"/>
  <rect x="210" y="372" width="92" height="56" rx="14" fill="#c9d4ff" stroke="${OL}" stroke-width="4"/>
  <circle cx="232" cy="400" r="9" fill="#ff5d73"/><circle cx="256" cy="400" r="9" fill="#ffe14d"/><circle cx="280" cy="400" r="9" fill="#4dd2ff"/>
  <rect x="190" y="318" width="132" height="22" rx="11" fill="#b9c2e8" stroke="${OL}" stroke-width="4"/>
  <polygon points="198,226 206,160 248,204" fill="#ff9f43" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="314,226 306,160 264,204" fill="#ff9f43" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="208,210 212,178 234,202" fill="#ffb3c8"/><polygon points="304,210 300,178 278,202" fill="#ffb3c8"/>
  <circle cx="256" cy="262" r="74" fill="#ff9f43" stroke="${OL}" stroke-width="5"/>
  <path d="M256 190 L256 214 M236 194 L240 214 M276 194 L272 214" stroke="#e0701c" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="256" cy="296" rx="40" ry="28" fill="#ffe2bf"/>
  <g class="eyes">
    <ellipse cx="226" cy="252" rx="18" ry="22" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <ellipse cx="286" cy="252" rx="18" ry="22" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <circle cx="229" cy="256" r="12" fill="#2b1b4d"/><circle cx="289" cy="256" r="12" fill="#2b1b4d"/>
    <circle cx="233" cy="250" r="5" fill="#fff"/><circle cx="293" cy="250" r="5" fill="#fff"/>
  </g>
  <circle cx="204" cy="290" r="11" fill="#ff7fa8" opacity="0.6"/><circle cx="308" cy="290" r="11" fill="#ff7fa8" opacity="0.6"/>
  <path d="M248 280 L264 280 L256 290Z" fill="#ff6b9a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M256 290 Q256 302 244 302 M256 290 Q256 302 268 302" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M188 280 L150 272 M188 292 L148 296 M324 280 L362 272 M324 292 L364 296" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="256" cy="252" r="112" fill="url(#glass)" stroke="#e9f8ff" stroke-width="9"/>
  <circle cx="256" cy="252" r="112" fill="none" stroke="${OL}" stroke-width="4"/>
  <path d="M176 210 A90 90 0 0 1 238 158" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.75"/>
  <circle cx="180" cy="236" r="6" fill="#fff" opacity="0.8"/>
  <rect x="246" y="128" width="20" height="16" rx="5" fill="#b9c2e8" stroke="${OL}" stroke-width="3"/>
  <line x1="256" y1="128" x2="256" y2="102" stroke="${OL}" stroke-width="4"/>
  <circle cx="256" cy="98" r="9" fill="#ff5d73" stroke="${OL}" stroke-width="3"/>`
  return svg(body, defs)
}

function dino() {
  const defs = `
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd0ff"/><stop offset="1" stop-color="#d9f7ff"/></linearGradient>
  <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0694a"/><stop offset="1" stop-color="#6b3f2a"/></linearGradient>
  <linearGradient id="dino" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe39a"/><stop offset="1" stop-color="#2fb874"/></linearGradient>`
  let rays = ''
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2
    rays += `<line x1="${(430 + 52 * Math.cos(t)).toFixed(1)}" y1="${(82 + 52 * Math.sin(t)).toFixed(1)}" x2="${(430 + 70 * Math.cos(t)).toFixed(1)}" y2="${(82 + 70 * Math.sin(t)).toFixed(1)}" stroke="#ffc93b" stroke-width="8" stroke-linecap="round"/>`
  }
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  ${rays}
  <circle cx="430" cy="82" r="40" fill="#ffe14d" stroke="#f5a623" stroke-width="5"/>
  <circle cx="418" cy="76" r="5" fill="${OL}"/><circle cx="442" cy="76" r="5" fill="${OL}"/>
  <path d="M416 92 Q430 104 444 92" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${cloud(110, 80, 1)}${cloud(290, 120, 0.7)}
  <g>
    <circle cx="140" cy="140" r="20" fill="#d9d4e6" opacity="0.9"/><circle cx="160" cy="118" r="26" fill="#e8e4f0" opacity="0.9"/><circle cx="130" cy="104" r="18" fill="#efeaf6" opacity="0.9"/>
    <polygon points="40,330 120,170 175,170 260,330" fill="url(#vol)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M120 170 Q132 198 146 180 Q158 206 175 170Z" fill="#ff6b3d" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M138 186 Q130 230 144 250 Q150 222 154 196" fill="#ff9f43"/>
  </g>
  <path d="M0 330 Q120 270 260 320 T512 300 L512 512 L0 512Z" fill="#8be36b" stroke="${OL}" stroke-width="5"/>
  <path d="M0 400 Q150 350 300 390 T512 380 L512 512 L0 512Z" fill="#62cc4f"/>
  <g transform="translate(450 300)">
    <path d="M0 160 Q-6 80 6 0" stroke="#a0694a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M6 0 Q-40 -20 -62 10 Q-30 -6 6 0 Q30 -40 70 -24 Q34 -14 6 0 Q-20 -50 -2 -70 Q8 -36 6 0 Q50 0 62 34 Q30 10 6 0Z" fill="#3fbf62" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="0" cy="8" r="7" fill="#8b5a2b"/><circle cx="12" cy="6" r="7" fill="#8b5a2b"/>
  </g>
  <path d="M120 360 Q40 350 20 300 Q60 330 130 330Z" fill="url(#dino)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <g fill="#ffb347" stroke="${OL}" stroke-width="4" stroke-linejoin="round">
    <polygon points="150,300 168,262 186,296"/><polygon points="186,284 208,240 228,280"/><polygon points="228,276 250,232 270,276"/><polygon points="268,282 288,246 304,290"/>
  </g>
  <rect x="150" y="370" width="34" height="76" rx="14" fill="#2fb874" stroke="${OL}" stroke-width="5"/>
  <rect x="290" y="370" width="34" height="76" rx="14" fill="#2fb874" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="236" cy="342" rx="120" ry="70" fill="url(#dino)" stroke="${OL}" stroke-width="5"/>
  <rect x="190" y="380" width="34" height="76" rx="14" fill="url(#dino)" stroke="${OL}" stroke-width="5"/>
  <rect x="254" y="380" width="34" height="76" rx="14" fill="url(#dino)" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="236" cy="372" rx="70" ry="30" fill="#c9f7a9" opacity="0.8"/>
  <circle cx="190" cy="320" r="12" fill="#2a9e63"/><circle cx="240" cy="306" r="15" fill="#2a9e63"/><circle cx="290" cy="324" r="10" fill="#2a9e63"/><circle cx="215" cy="342" r="8" fill="#2a9e63"/>
  <path d="M320 318 Q352 270 340 210 Q336 180 360 170 L392 176 Q376 220 372 260 Q368 310 340 350Z" fill="url(#dino)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="380" cy="168" rx="46" ry="34" fill="url(#dino)" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="388" cy="160" rx="13" ry="15" fill="#fff" stroke="${OL}" stroke-width="3"/>
  <circle cx="391" cy="162" r="8" fill="#2b1b4d"/><circle cx="394" cy="158" r="3" fill="#fff"/>
  <path d="M396 186 Q410 196 422 182" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="368" cy="182" r="7" fill="#ff7fa8" opacity="0.6"/>
  <circle cx="416" cy="164" r="3" fill="${OL}"/>
  <ellipse cx="80" cy="460" rx="26" ry="32" fill="#fff6e0" stroke="${OL}" stroke-width="4"/>
  <circle cx="72" cy="450" r="5" fill="#7ee8ff"/><circle cx="90" cy="466" r="6" fill="#ff9ad5"/><circle cx="76" cy="476" r="4" fill="#ffd84d"/>
  ${flower(150, 480, '#ff7fc0')}${flower(350, 488, '#ffffff')}${flower(420, 470, '#b08cff')}${flower(250, 470, '#ffd84d')}
  <path d="M30 495 l6 -14 l6 14 M480 500 l6 -14 l6 14" stroke="#2fa046" stroke-width="4" fill="none"/>`
  return svg(body, defs)
}

function castle() {
  const defs = `
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b89cff"/><stop offset="0.6" stop-color="#ffb6d9"/><stop offset="1" stop-color="#ffe0b8"/></linearGradient>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8ff"/><stop offset="1" stop-color="#e7d6ff"/></linearGradient>`
  const rainbow = ['#ff5d73', '#ffa53a', '#ffe14d', '#7ee26b', '#4dd2ff', '#a06bff']
    .map((c, i) => `<circle cx="256" cy="360" r="${230 - i * 16}" fill="none" stroke="${c}" stroke-width="16" opacity="0.85"/>`)
    .join('')
  const tower = (x, y, w, h, roof) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#wall)" stroke="${OL}" stroke-width="5"/>
    <polygon points="${x - 10},${y} ${x + w / 2},${y - w * 1.15} ${x + w + 10},${y}" fill="${roof}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <line x1="${x + w / 2}" y1="${y - w * 1.15}" x2="${x + w / 2}" y2="${y - w * 1.15 - 34}" stroke="${OL}" stroke-width="4"/>
    <path d="M${x + w / 2} ${y - w * 1.15 - 34} l30 9 l-30 9Z" fill="#ffe14d" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${x + w / 2 - 12} ${y + 50} v-12 a12 12 0 0 1 24 0 v12Z" fill="#4a3a9a" stroke="${OL}" stroke-width="3"/>
    <path d="M${x + w / 2 - 8} ${y + 50} v-9 a8 8 0 0 1 16 0 v9Z" fill="#ffd84d"/>`
  let bricks = ''
  const r = rng(3)
  for (let i = 0; i < 14; i++) bricks += `<rect x="${(150 + r() * 200).toFixed(0)}" y="${(280 + r() * 120).toFixed(0)}" width="22" height="10" rx="3" fill="#d9c4ff"/>`
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  ${rainbow}
  ${starShape(60, 60, 14, '#fff6a8')}${starShape(460, 50, 10, '#fff6a8')}${starShape(420, 150, 8, '#ffffff')}${starShape(90, 170, 9, '#ffffff')}
  ${cloud(80, 250, 0.9)}${cloud(430, 240, 1)}
  <ellipse cx="256" cy="520" rx="380" ry="130" fill="#7ee26b" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="256" cy="540" rx="300" ry="100" fill="#5fcf55"/>
  ${tower(100, 230, 70, 200, '#ff5fa2')}
  ${tower(342, 230, 70, 200, '#ff5fa2')}
  <rect x="150" y="270" width="212" height="160" fill="url(#wall)" stroke="${OL}" stroke-width="5"/>
  ${bricks}
  <path d="M150 270 v-22 h24 v22 h22 v-22 h24 v22 h22 v-22 h24 v22 h22 v-22 h24 v22 h22 v-22 h24 v22" fill="url(#wall)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  ${tower(216, 150, 80, 150, '#8a5cf6')}
  <path d="M222 430 v-64 a34 34 0 0 1 68 0 v64Z" fill="#a0694a" stroke="${OL}" stroke-width="5"/>
  <line x1="256" y1="334" x2="256" y2="430" stroke="${OL}" stroke-width="3"/>
  <circle cx="246" cy="392" r="4" fill="#ffe14d"/><circle cx="266" cy="392" r="4" fill="#ffe14d"/>
  <path d="M172 330 v-14 a12 12 0 0 1 24 0 v14Z M316 330 v-14 a12 12 0 0 1 24 0 v14Z" fill="#4a3a9a" stroke="${OL}" stroke-width="3"/>
  <path d="M225 430 Q256 470 200 512 L312 512 Q256 470 287 430Z" fill="#ffe6a8" stroke="${OL}" stroke-width="4"/>
  <g transform="translate(60 440)"><rect x="-6" y="0" width="12" height="40" fill="#a0694a"/><circle cy="-6" r="30" fill="#3fbf62" stroke="${OL}" stroke-width="4"/><circle cx="-10" cy="-12" r="5" fill="#ff5d73"/><circle cx="10" cy="0" r="5" fill="#ff5d73"/></g>
  <g transform="translate(455 450)"><rect x="-6" y="0" width="12" height="40" fill="#a0694a"/><circle cy="-6" r="28" fill="#3fbf62" stroke="${OL}" stroke-width="4"/><circle cx="8" cy="-14" r="5" fill="#ffa53a"/></g>
  ${flower(150, 470, '#ff7fc0')}${flower(370, 480, '#ffffff')}${flower(400, 500, '#ffd84d')}${flower(120, 500, '#b08cff')}`
  return svg(body, defs)
}

function unicorn() {
  const defs = `
  <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe2ff"/><stop offset="1" stop-color="#ffd2f3"/></linearGradient>
  <linearGradient id="horn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset="1" stop-color="#ffbf2e"/></linearGradient>`
  const mc = ['#ff7fc0', '#b08cff', '#4dd2ff', '#7ee26b', '#ffd84d', '#ff9f43']
  const rainbow = ['#ff5d73', '#ffa53a', '#ffe14d', '#7ee26b', '#4dd2ff', '#a06bff']
    .map((c, i) => `<path d="M-20 ${300 + i * 14} Q200 ${60 + i * 14} 540 ${200 + i * 14}" fill="none" stroke="${c}" stroke-width="15" opacity="0.8"/>`)
    .join('')
  let mane = ''
  const manePts = [[330, 150], [318, 176], [312, 204], [304, 232], [298, 260], [292, 288], [300, 312]]
  manePts.forEach(([x, y], i) => { mane += `<circle cx="${x}" cy="${y}" r="${24 - i}" fill="${mc[i % mc.length]}" stroke="${OL}" stroke-width="4"/>` })
  let tail = ''
  const tailPts = [[134, 300], [112, 318], [98, 342], [92, 370], [98, 398]]
  tailPts.forEach(([x, y], i) => { tail += `<circle cx="${x}" cy="${y}" r="${22 - i}" fill="${mc[(i + 2) % mc.length]}" stroke="${OL}" stroke-width="4"/>` })
  let sparkles = ''
  const r = rng(11)
  for (let i = 0; i < 10; i++) sparkles += starShape(20 + r() * 470, 20 + r() * 200, 5 + r() * 9, ['#ffffff', '#fff6a8', '#ffc2ea'][i % 3], r())
  const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-10 -6 -22 4 0 20 C22 4 10 -6 0 6Z" fill="${c}" stroke="${OL}" stroke-width="2.5"/>`
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  ${rainbow}
  ${sparkles}
  ${heart(70, 90, 1.4, '#ff7fa8')}${heart(450, 270, 1.1, '#ff9ad5')}${heart(460, 110, 0.9, '#b08cff')}
  ${tail}
  <rect x="160" y="350" width="28" height="90" rx="13" fill="#f6efff" stroke="${OL}" stroke-width="5"/>
  <rect x="286" y="350" width="28" height="90" rx="13" fill="#f6efff" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="236" cy="332" rx="112" ry="64" fill="#ffffff" stroke="${OL}" stroke-width="5"/>
  <rect x="196" y="360" width="28" height="94" rx="13" fill="#ffffff" stroke="${OL}" stroke-width="5"/>
  <rect x="252" y="360" width="28" height="94" rx="13" fill="#ffffff" stroke="${OL}" stroke-width="5"/>
  <rect x="196" y="438" width="28" height="18" rx="6" fill="#c9a0ff" stroke="${OL}" stroke-width="4"/>
  <rect x="252" y="438" width="28" height="18" rx="6" fill="#c9a0ff" stroke="${OL}" stroke-width="4"/>
  <circle cx="196" cy="318" r="10" fill="#ffd6f0"/><circle cx="270" cy="300" r="7" fill="#d6ecff"/>
  <path d="M296 300 Q318 236 336 196 L392 214 Q370 270 344 340Z" fill="#ffffff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="372" cy="196" rx="58" ry="44" fill="#ffffff" stroke="${OL}" stroke-width="5" transform="rotate(18 372 196)"/>
  <ellipse cx="414" cy="222" rx="32" ry="26" fill="#fff0fb" stroke="${OL}" stroke-width="5"/>
  <circle cx="424" cy="218" r="4" fill="${OL}"/>
  <path d="M398 236 Q412 246 428 238" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M352 186 Q366 198 380 186" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M356 190 l-6 6 M366 194 l-1 8 M376 190 l5 6" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="388" cy="210" r="9" fill="#ff9ad5" opacity="0.7"/>
  <polygon points="336,152 346,112 362,150" fill="#ffffff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="342,148 347,128 354,148" fill="#ffc2ea"/>
  <polygon points="368,152 398,80 386,160" fill="url(#horn)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M372 140 L388 128 M378 122 L392 112 M384 104 L395 96" stroke="#e5a01a" stroke-width="4" stroke-linecap="round"/>
  ${mane}
  ${cloud(110, 490, 1.6)}${cloud(330, 500, 1.8)}${cloud(470, 480, 1.1)}
  ${flower(60, 470, '#ff7fc0')}${flower(450, 460, '#b08cff')}`
  return svg(body, defs)
}

const toUrl = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)

export const BUILTIN_PHOTOS = [
  { id: 'b-cat', url: toUrl(spaceCat()), builtin: true },
  { id: 'b-dino', url: toUrl(dino()), builtin: true },
  { id: 'b-castle', url: toUrl(castle()), builtin: true },
  { id: 'b-unicorn', url: toUrl(unicorn()), builtin: true },
  ...Object.entries(MORE_ART).map(([k, fn]) => ({ id: 'b-' + k, url: toUrl(fn()), builtin: true })),
]
