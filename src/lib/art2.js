// Seis ilustraciones más, para jugar sin usar fotos.
const OL = '#3d2466'
const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512"><defs>${defs}</defs>${body}</svg>`
const S = (w = 5) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const cloud = (x, y, s, op = 1) =>
  `<g opacity="${op}" fill="#fff"><ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${26 * s}"/><circle cx="${x - 22 * s}" cy="${y - 14 * s}" r="${22 * s}"/><circle cx="${x + 12 * s}" cy="${y - 22 * s}" r="${28 * s}"/><circle cx="${x + 34 * s}" cy="${y - 4 * s}" r="${18 * s}"/></g>`
const eye = (x, y, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${S(3)}/><circle cx="${x + r * 0.2}" cy="${y + r * 0.15}" r="${r * 0.55}" fill="#2b1b4d"/><circle cx="${x + r * 0.4}" cy="${y - r * 0.2}" r="${r * 0.22}" fill="#fff"/>`
const sun = (x, y, r) => {
  let rays = ''
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2
    rays += `<line x1="${(x + (r + 10) * Math.cos(t)).toFixed(1)}" y1="${(y + (r + 10) * Math.sin(t)).toFixed(1)}" x2="${(x + (r + 26) * Math.cos(t)).toFixed(1)}" y2="${(y + (r + 26) * Math.sin(t)).toFixed(1)}" stroke="#ffc93b" stroke-width="7" stroke-linecap="round"/>`
  }
  return `${rays}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe14d" stroke="#f5a623" stroke-width="5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.1}" r="4" fill="${OL}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.1}" r="4" fill="${OL}"/><path d="M${x - r * 0.35} ${y + r * 0.25} Q${x} ${y + r * 0.55} ${x + r * 0.35} ${y + r * 0.25}" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>`
}

function ocean() {
  const defs = `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd4ff"/><stop offset="1" stop-color="#1e5bd6"/></linearGradient>`
  let bubbles = ''
  ;[[90, 120, 10], [110, 80, 6], [100, 40, 8], [400, 160, 9], [420, 120, 5], [300, 60, 7], [250, 200, 5]].forEach(([x, y, r]) => {
    bubbles += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#fff"/>`
  })
  const weed = (x, h, c) => `<path d="M${x} 512 Q${x - 20} ${512 - h * 0.35} ${x} ${512 - h * 0.6} T${x} ${512 - h}" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>`
  const body = `
  <rect width="512" height="512" fill="url(#w)"/>
  <path d="M60 0 L140 0 L60 380Z M220 0 L290 0 L240 400Z M380 0 L450 0 L420 360Z" fill="#fff" opacity=".12"/>
  ${bubbles}
  ${weed(40, 220, '#22c55e')}${weed(70, 160, '#16a34a')}${weed(470, 240, '#22c55e')}${weed(440, 150, '#4ade80')}
  <path d="M0 450 Q130 420 256 445 T512 440 L512 512 L0 512Z" fill="#fde68a" ${S()}/>
  <g transform="translate(150 470)"><path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8Z" fill="#fb7185" ${S(4)}/><circle cx="-4" cy="-4" r="2.5" fill="${OL}"/><circle cx="5" cy="-4" r="2.5" fill="${OL}"/></g>
  <g transform="translate(380 478)"><path d="M-24 10 Q0 -40 24 10Z" fill="#fbcfe8" ${S(4)}/><path d="M0 8 L0 -18 M-10 8 L-6 -14 M10 8 L6 -14" stroke="${OL}" stroke-width="3"/></g>
  <path d="M300 512 Q290 470 320 450 Q330 420 350 440 Q370 420 376 456 Q400 470 390 512Z" fill="#f472b6" ${S()}/>
  <g transform="translate(236 250)">
    <path d="M110 0 L160 -40 L150 0 L160 40Z" fill="#fb923c" ${S()}/>
    <ellipse cx="0" cy="0" rx="120" ry="80" fill="#fb923c" ${S()}/>
    <path d="M-40 -76 Q-30 0 -40 76 L-10 78 Q-2 0 -10 -78Z" fill="#fff" ${S(4)}/>
    <path d="M40 -72 Q52 0 40 72 L64 64 Q74 0 64 -64Z" fill="#fff" ${S(4)}/>
    <path d="M0 -80 Q20 -120 50 -100 L30 -72Z" fill="#f97316" ${S(4)}/>
    ${eye(-78, -14, 16)}
    <path d="M-112 22 Q-96 34 -84 22" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="-90" cy="14" r="7" fill="#fb7185" opacity=".6"/>
  </g>
  <g transform="translate(420 300)">
    <path d="M-30 30 q-10 40 -30 50 M-12 34 q-6 40 -16 56 M8 34 q6 40 16 56 M26 30 q10 40 30 50" stroke="#c084fc" stroke-width="12" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="40" ry="44" fill="#c084fc" ${S()}/>
    ${eye(-14, 0, 8)}${eye(14, 0, 8)}
    <path d="M-8 18 Q0 25 8 18" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(110 320)"><ellipse rx="30" ry="18" fill="#fde047" ${S(4)}/><path d="M26 0 L46 -14 L46 14Z" fill="#fde047" ${S(4)}/><circle cx="-14" cy="-3" r="4" fill="${OL}"/></g>`
  return svg(body, defs)
}

function farm() {
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f7ff"/></linearGradient>`
  let fence = ''
  for (let x = 10; x < 512; x += 46) fence += `<rect x="${x}" y="350" width="14" height="70" rx="4" fill="#fff7ed" ${S(4)}/>`
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  ${sun(80, 80, 38)}
  ${cloud(270, 80, 0.9)}${cloud(430, 120, 0.7)}
  <path d="M0 330 Q140 260 290 310 T512 290 L512 512 L0 512Z" fill="#86efac" ${S()}/>
  <path d="M0 410 Q180 370 340 400 T512 395 L512 512 L0 512Z" fill="#4ade80"/>
  <g transform="translate(300 160)">
    <path d="M0 80 L90 10 L180 80Z" fill="#b91c1c" ${S()}/>
    <rect x="10" y="78" width="160" height="130" fill="#ef4444" ${S()}/>
    <rect x="60" y="120" width="60" height="88" fill="#fff7ed" ${S(4)}/>
    <path d="M60 120 L120 208 M120 120 L60 208" stroke="${OL}" stroke-width="4"/>
    <rect x="76" y="42" width="28" height="28" rx="4" fill="#fde68a" ${S(4)}/>
  </g>
  <rect x="0" y="372" width="512" height="12" fill="#fff7ed" ${S(4)}/>
  ${fence}
  <g transform="translate(150 370)">
    <rect x="-70" y="40" width="20" height="56" rx="8" fill="#fff" ${S(4)}/><rect x="40" y="40" width="20" height="56" rx="8" fill="#fff" ${S(4)}/>
    <ellipse cx="0" cy="20" rx="90" ry="56" fill="#fff" ${S()}/>
    <path d="M-50 -10 Q-30 10 -46 36 Q-70 30 -60 4Z" fill="#2b1b4d"/><circle cx="30" cy="34" r="18" fill="#2b1b4d"/>
    <rect x="-40" y="40" width="20" height="60" rx="8" fill="#fff" ${S(4)}/><rect x="10" y="40" width="20" height="60" rx="8" fill="#fff" ${S(4)}/>
    <path d="M90 10 Q120 0 112 40" stroke="${OL}" stroke-width="5" fill="none"/>
    <g transform="translate(-96 -30)">
      <path d="M-30 -30 l-16 -12 M30 -30 l16 -12" stroke="#fde68a" stroke-width="10" stroke-linecap="round"/>
      <ellipse rx="46" ry="42" fill="#fff" ${S()}/>
      <ellipse cx="0" cy="22" rx="34" ry="22" fill="#fbcfe8" ${S(4)}/>
      <circle cx="-10" cy="22" r="4" fill="${OL}"/><circle cx="10" cy="22" r="4" fill="${OL}"/>
      ${eye(-16, -8, 8)}${eye(16, -8, 8)}
    </g>
  </g>
  <g transform="translate(400 420)">
    <path d="M22 -6 l14 -6 -4 12z" fill="#f97316" ${S(3)}/>
    <ellipse rx="30" ry="26" fill="#fff" ${S(4)}/>
    <path d="M-6 -24 q4 -14 10 -2 q4 -12 10 0" fill="#ef4444" ${S(3)}/>
    <circle cx="10" cy="-6" r="3.5" fill="${OL}"/>
    <path d="M-30 0 q-14 -6 -10 10" fill="#fff" ${S(3)}/>
    <path d="M-6 26 v12 M8 26 v12" stroke="#f97316" stroke-width="4"/>
  </g>
  <g transform="translate(470 300)"><line x1="0" y1="0" x2="0" y2="110" stroke="#16a34a" stroke-width="8"/><g fill="#facc15" ${S(3)}>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="0" cy="-20" rx="8" ry="18" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="14" fill="#92400e" ${S(3)}/></g>`
  return svg(body, defs)
}

function robot() {
  const defs = `<radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#a7f3d0"/><stop offset="1" stop-color="#14b8a6"/></radialGradient>`
  const gear = (x, y, r, c) => {
    let teeth = ''
    for (let i = 0; i < 8; i++) teeth += `<rect x="${-r * 0.18}" y="${-r * 1.25}" width="${r * 0.36}" height="${r * 0.4}" rx="3" transform="rotate(${i * 45})"/>`
    return `<g transform="translate(${x} ${y})" fill="${c}" opacity=".5">${teeth}<circle r="${r}"/><circle r="${r * 0.4}" fill="#a7f3d0"/></g>`
  }
  const body = `
  <rect width="512" height="512" fill="url(#bg)"/>
  ${gear(70, 80, 40, '#0f766e')}${gear(450, 110, 30, '#0f766e')}${gear(440, 430, 46, '#0f766e')}${gear(60, 440, 26, '#0f766e')}
  <ellipse cx="256" cy="476" rx="140" ry="20" fill="#0f766e" opacity=".35"/>
  <line x1="256" y1="70" x2="256" y2="110" stroke="${OL}" stroke-width="6"/>
  <circle cx="256" cy="62" r="14" fill="#f43f5e" ${S()}/>
  <rect x="150" y="104" width="212" height="150" rx="42" fill="#e2e8f0" ${S(6)}/>
  <rect x="176" y="128" width="160" height="102" rx="26" fill="#1e293b" ${S(4)}/>
  <ellipse cx="220" cy="172" rx="16" ry="20" fill="#5eead4"/><ellipse cx="292" cy="172" rx="16" ry="20" fill="#5eead4"/>
  <circle cx="226" cy="166" r="5" fill="#fff"/><circle cx="298" cy="166" r="5" fill="#fff"/>
  <path d="M230 206 Q256 222 282 206" stroke="#5eead4" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="138" cy="178" r="16" fill="#facc15" ${S(5)}/><circle cx="374" cy="178" r="16" fill="#facc15" ${S(5)}/>
  <rect x="226" y="252" width="60" height="22" fill="#94a3b8" ${S(5)}/>
  <path d="M170 300 Q120 330 110 380" stroke="#e2e8f0" stroke-width="26" fill="none" stroke-linecap="round"/>
  <path d="M170 300 Q120 330 110 380" stroke="${OL}" stroke-width="32" fill="none" stroke-linecap="round" opacity="0"/>
  <path d="M342 300 Q400 280 420 230" stroke="#e2e8f0" stroke-width="26" fill="none" stroke-linecap="round"/>
  <circle cx="110" cy="388" r="22" fill="#facc15" ${S(5)}/><circle cx="424" cy="222" r="22" fill="#facc15" ${S(5)}/>
  <rect x="164" y="270" width="184" height="170" rx="36" fill="#38bdf8" ${S(6)}/>
  <path d="M256 330 C236 308 206 322 214 346 C220 364 256 384 256 384 C256 384 292 364 298 346 C306 322 276 308 256 330Z" fill="#f43f5e" ${S(4)}/>
  <circle cx="200" cy="410" r="9" fill="#facc15" ${S(3)}/><circle cx="230" cy="410" r="9" fill="#4ade80" ${S(3)}/><circle cx="284" cy="410" r="9" fill="#f472b6" ${S(3)}/><circle cx="312" cy="410" r="9" fill="#a78bfa" ${S(3)}/>
  <rect x="190" y="436" width="44" height="36" rx="10" fill="#64748b" ${S(5)}/><rect x="278" y="436" width="44" height="36" rx="10" fill="#64748b" ${S(5)}/>
  <path d="M440 300 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill="#fff"/><path d="M80 250 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#fff"/>`
  return svg(body, defs)
}

function train() {
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#fef9c3"/></linearGradient>`
  const wheel = (x, y) => `<circle cx="${x}" cy="${y}" r="22" fill="#475569" ${S()}/><circle cx="${x}" cy="${y}" r="8" fill="#facc15"/>`
  let ties = ''
  for (let x = 0; x < 512; x += 32) ties += `<rect x="${x}" y="432" width="18" height="16" fill="#92400e"/>`
  const wagon = (x, c, roof, animal) => `
    <rect x="${x}" y="300" width="120" height="100" rx="12" fill="${c}" ${S()}/>
    <rect x="${x - 6}" y="288" width="132" height="18" rx="8" fill="${roof}" ${S(4)}/>
    <rect x="${x + 20}" y="318" width="80" height="50" rx="10" fill="#e0f2fe" ${S(4)}/>
    ${animal}
    ${wheel(x + 30, 410)}${wheel(x + 90, 410)}`
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  <path d="M0 300 L90 160 L170 280 L250 140 L360 290 L440 190 L512 260 L512 420 L0 420Z" fill="#c4b5fd" ${S()}/>
  <path d="M250 140 L226 178 L238 172 L250 186 L262 172 L274 178Z M90 160 L74 186 L90 180 L104 186Z" fill="#fff"/>
  ${cloud(380, 70, 0.8)}
  <path d="M0 390 Q256 360 512 390 L512 512 L0 512Z" fill="#86efac" ${S()}/>
  ${ties}
  <rect x="0" y="428" width="512" height="6" fill="#64748b"/><rect x="0" y="444" width="512" height="6" fill="#64748b"/>
  ${wagon(12, '#60a5fa', '#2563eb', `<circle cx="72" cy="350" r="18" fill="#fde68a" ${S(3)}/><circle cx="66" cy="346" r="3" fill="${OL}"/><circle cx="78" cy="346" r="3" fill="${OL}"/><path d="M56 336 l-6 -12 12 6z M88 336 l6 -12 -12 6z" fill="#fde68a" ${S(3)}/>`)}
  ${wagon(150, '#4ade80', '#16a34a', `<circle cx="210" cy="350" r="18" fill="#fff" ${S(3)}/><ellipse cx="210" cy="356" rx="9" ry="6" fill="#fbcfe8"/><circle cx="204" cy="344" r="3" fill="${OL}"/><circle cx="216" cy="344" r="3" fill="${OL}"/>`)}
  <g>
    <rect x="300" y="260" width="140" height="140" rx="14" fill="#ef4444" ${S()}/>
    <rect x="380" y="200" width="80" height="90" rx="10" fill="#f87171" ${S()}/>
    <rect x="370" y="190" width="100" height="18" rx="8" fill="#b91c1c" ${S(4)}/>
    <rect x="396" y="218" width="48" height="40" rx="8" fill="#e0f2fe" ${S(4)}/>
    <rect x="318" y="214" width="32" height="50" rx="6" fill="#475569" ${S(4)}/>
    <rect x="310" y="204" width="48" height="16" rx="6" fill="#334155" ${S(4)}/>
    <path d="M440 330 L480 380 L440 380Z" fill="#facc15" ${S(4)}/>
    <circle cx="330" cy="300" r="10" fill="#fde047" ${S(3)}/>
    ${wheel(330, 410)}${wheel(400, 410)}
    <circle cx="342" cy="318" r="7" fill="#fff"/>
  </g>
  <circle cx="334" cy="180" r="20" fill="#fff" opacity=".95"/><circle cx="310" cy="146" r="26" fill="#fff" opacity=".85"/><circle cx="270" cy="110" r="32" fill="#fff" opacity=".7"/><circle cx="220" cy="80" r="26" fill="#fff" opacity=".55"/>`
  return svg(body, defs)
}

function panda() {
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f99d"/><stop offset="1" stop-color="#86efac"/></linearGradient>`
  const bamboo = (x, h, w = 22) => {
    let segs = ''
    for (let y = 512 - h; y < 512; y += 70) segs += `<rect x="${x}" y="${y}" width="${w}" height="66" rx="6" fill="#4ade80" ${S(4)}/>`
    return segs + `<path d="M${x + w} ${560 - h} q40 -20 60 -6 q-30 14 -60 6z" fill="#22c55e" ${S(3)}/>`
  }
  const butterfly = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cx="-10" cy="-6" rx="12" ry="9" fill="${c}" ${S(3)}/><ellipse cx="10" cy="-6" rx="12" ry="9" fill="${c}" ${S(3)}/><ellipse cx="-8" cy="8" rx="8" ry="6" fill="${c}" ${S(3)}/><ellipse cx="8" cy="8" rx="8" ry="6" fill="${c}" ${S(3)}/><rect x="-2.5" y="-12" width="5" height="26" rx="2.5" fill="${OL}"/></g>`
  const body = `
  <rect width="512" height="512" fill="url(#bg)"/>
  ${bamboo(30, 520)}${bamboo(80, 380, 18)}${bamboo(440, 500)}${bamboo(400, 320, 18)}
  ${butterfly(150, 90, '#f472b6')}${butterfly(360, 140, '#60a5fa')}${butterfly(260, 50, '#facc15')}
  <ellipse cx="256" cy="480" rx="170" ry="28" fill="#4d7c0f" opacity=".3"/>
  <ellipse cx="256" cy="390" rx="120" ry="100" fill="#fff" ${S(6)}/>
  <ellipse cx="190" cy="460" rx="44" ry="30" fill="#1f2937" ${S()}/><ellipse cx="322" cy="460" rx="44" ry="30" fill="#1f2937" ${S()}/>
  <ellipse cx="190" cy="462" rx="18" ry="12" fill="#fbcfe8"/><ellipse cx="322" cy="462" rx="18" ry="12" fill="#fbcfe8"/>
  <path d="M150 330 Q110 360 150 410" stroke="#1f2937" stroke-width="40" fill="none" stroke-linecap="round"/>
  <path d="M360 330 Q330 300 300 270" stroke="#1f2937" stroke-width="40" fill="none" stroke-linecap="round"/>
  <rect x="270" y="150" width="18" height="170" rx="6" fill="#4ade80" ${S(4)}/>
  <path d="M288 170 q34 -16 50 0 q-26 12 -50 0z" fill="#22c55e" ${S(3)}/>
  <circle cx="176" cy="148" r="34" fill="#1f2937" ${S()}/><circle cx="336" cy="148" r="34" fill="#1f2937" ${S()}/>
  <ellipse cx="256" cy="220" rx="104" ry="92" fill="#fff" ${S(6)}/>
  <ellipse cx="214" cy="212" rx="24" ry="30" fill="#1f2937" transform="rotate(-20 214 212)"/>
  <ellipse cx="298" cy="212" rx="24" ry="30" fill="#1f2937" transform="rotate(20 298 212)"/>
  <circle cx="218" cy="210" r="10" fill="#fff"/><circle cx="294" cy="210" r="10" fill="#fff"/><circle cx="220" cy="211" r="6" fill="#1f2937"/><circle cx="296" cy="211" r="6" fill="#1f2937"/>
  <ellipse cx="256" cy="246" rx="12" ry="8" fill="#1f2937"/>
  <path d="M242 262 Q256 274 270 262" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="190" cy="250" r="12" fill="#fbcfe8" opacity=".8"/><circle cx="322" cy="250" r="12" fill="#fbcfe8" opacity=".8"/>
  <circle cx="300" cy="300" r="26" fill="#1f2937" ${S()}/>`
  return svg(body, defs)
}

function beach() {
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#fef3c7"/></linearGradient>`
  const body = `
  <rect width="512" height="512" fill="url(#sky)"/>
  ${sun(430, 80, 40)}
  ${cloud(110, 90, 0.8)}
  <path d="M120 150 q10 -10 20 0 q10 -10 20 0 M300 110 q8 -8 16 0 q8 -8 16 0" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M0 250 L512 250 L512 340 L0 340Z" fill="#0ea5e9"/>
  <path d="M0 262 q32 -12 64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0" stroke="#e0f2fe" stroke-width="6" fill="none"/>
  <path d="M0 298 q32 -12 64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0" stroke="#bae6fd" stroke-width="6" fill="none"/>
  <g transform="translate(400 240)"><path d="M-40 0 L40 0 L28 -14 L-28 -14Z" fill="#fff" ${S(4)}/><path d="M0 -14 L0 -70 M0 -66 L30 -30 L0 -30Z" fill="#f43f5e" ${S(4)}/></g>
  <path d="M0 330 Q256 300 512 330 L512 512 L0 512Z" fill="#fde68a" ${S()}/>
  <circle cx="60" cy="420" r="3" fill="#eab308"/><circle cx="300" cy="470" r="3" fill="#eab308"/><circle cx="460" cy="400" r="3" fill="#eab308"/><circle cx="200" cy="490" r="3" fill="#eab308"/>
  <line x1="120" y1="220" x2="160" y2="450" stroke="#92400e" stroke-width="8" stroke-linecap="round"/>
  <path d="M30 250 Q110 150 220 196 Z" fill="#f43f5e" ${S()}/>
  <path d="M30 250 Q60 210 100 214 Q120 180 160 182 Q190 182 220 196" fill="none" ${S(4)}/>
  <path d="M100 214 Q110 190 130 178 L160 182 Q140 194 132 212Z" fill="#fff"/>
  <g transform="translate(330 420)">
    <rect x="-70" y="-10" width="140" height="56" fill="#fcd34d" ${S()}/>
    <rect x="-50" y="-60" width="40" height="52" fill="#fcd34d" ${S()}/><rect x="10" y="-60" width="40" height="52" fill="#fcd34d" ${S()}/>
    <path d="M-50 -60 v-10 h10 v10 h10 v-10 h10 v10 M10 -60 v-10 h10 v10 h10 v-10 h10 v10" fill="none" ${S(4)}/>
    <path d="M-14 46 v-26 a14 14 0 0 1 28 0 v26" fill="#b45309" ${S(4)}/>
    <line x1="30" y1="-60" x2="30" y2="-100" stroke="${OL}" stroke-width="4"/><path d="M30 -100 l24 8 -24 8z" fill="#3b82f6" ${S(3)}/>
  </g>
  <g transform="translate(200 400)"><path d="M-26 -20 L26 -20 L20 30 L-20 30Z" fill="#3b82f6" ${S(4)}/><path d="M-22 -20 Q0 -56 22 -20" fill="none" ${S(4)}/></g>
  <g transform="translate(90 470)">
    <path d="M-30 -14 q-16 -16 -6 -26 q6 10 14 12 M30 -14 q16 -16 6 -26 q-6 10 -14 12" fill="#ef4444" ${S(4)}/>
    <ellipse rx="30" ry="18" fill="#ef4444" ${S(4)}/>
    <path d="M-10 -16 v-12 M10 -16 v-12" stroke="${OL}" stroke-width="3"/>
    <circle cx="-10" cy="-30" r="5" fill="#fff" ${S(2)}/><circle cx="10" cy="-30" r="5" fill="#fff" ${S(2)}/><circle cx="-10" cy="-30" r="2" fill="${OL}"/><circle cx="10" cy="-30" r="2" fill="${OL}"/>
    <path d="M-8 4 Q0 10 8 4" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(460 480)"><circle r="26" fill="#fff" ${S(4)}/><path d="M-26 0 A26 26 0 0 1 0 -26 L0 0Z" fill="#f43f5e"/><path d="M0 0 L26 0 A26 26 0 0 1 0 26Z" fill="#3b82f6"/><path d="M-26 0 A26 26 0 0 0 0 26 L0 0Z" fill="#facc15"/><circle r="26" fill="none" ${S(4)}/></g>`
  return svg(body, defs)
}

export const MORE_ART = { ocean, farm, robot, train, panda, beach }
