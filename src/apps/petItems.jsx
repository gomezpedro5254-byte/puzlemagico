// Comidas y ropa para la mascota. Todo en SVG dibujado acá.
const OL = '#3d2466'

// ---------- comidas (viewBox 0 0 60 60) ----------
export const FOODS = [
  { id: 'fish', fav: 'cat', art: (
    <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
      <path d="M14 30 L3 19 Q7 30 3 41 Z" fill="#60a5fa" />
      <ellipse cx="32" cy="30" rx="22" ry="13" fill="#93c5fd" />
      <circle cx="44" cy="27" r="3" fill={OL} stroke="none" />
      <path d="M28 20 Q32 30 28 40" fill="none" stroke="#3b82f6" />
    </g>
  ) },
  { id: 'bone', fav: 'dog', art: (
    <g fill="#fef3c7" stroke={OL} strokeWidth="3">
      <circle cx="13" cy="24" r="7" /><circle cx="13" cy="36" r="7" /><circle cx="47" cy="24" r="7" /><circle cx="47" cy="36" r="7" />
      <rect x="13" y="24" width="34" height="12" stroke="none" />
      <path d="M17 23.5 H43 M17 36.5 H43" />
    </g>
  ) },
  { id: 'apple', art: (
    <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
      <path d="M30 18 C18 10 4 18 8 34 C12 50 24 56 30 52 C36 56 48 50 52 34 C56 18 42 10 30 18Z" fill="#ef4444" />
      <path d="M30 18 Q31 10 36 6" fill="none" stroke="#78350f" />
      <path d="M33 12 Q44 4 50 12 Q40 18 33 12Z" fill="#22c55e" strokeWidth="2.5" />
      <ellipse cx="18" cy="30" rx="4" ry="7" fill="#fff" opacity=".5" stroke="none" />
    </g>
  ) },
  { id: 'cookie', art: (
    <g>
      <circle cx="30" cy="30" r="24" fill="#d97706" stroke={OL} strokeWidth="3" />
      <g fill="#422006"><circle cx="22" cy="22" r="4" /><circle cx="37" cy="20" r="3.5" /><circle cx="36" cy="37" r="4" /><circle cx="21" cy="38" r="3" /></g>
    </g>
  ) },
  { id: 'carrot', art: (
    <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
      <path d="M22 14 Q14 4 18 2 M30 12 Q30 2 34 2 M36 16 Q44 8 46 12" fill="none" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 18 Q30 8 44 18 L32 58 Q30 60 28 58 Z" fill="#fb923c" />
      <path d="M22 26 h6 M30 36 h6 M24 44 h5" stroke="#c2410c" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ) },
  { id: 'milk', art: (
    <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
      <path d="M20 8 h20 v8 l6 10 v28 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-28 l6 -10z" fill="#fff" />
      <path d="M14 30 h32 v12 h-32z" fill="#60a5fa" stroke="none" />
      <path d="M20 8 h20 v6 h-20z" fill="#f472b6" />
    </g>
  ) },
]

// ---------- ropa (coordenadas del dibujo de la mascota: viewBox 0 0 120 120) ----------
export const WEAR = {
  head: [
    { id: 'party', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
        <path d="M44 28 L60 -16 L76 28 Z" fill="#a78bfa" />
        <path d="M50 12 L70 12 M54 0 L66 0 M47 22 L73 22" stroke="#fde047" strokeWidth="4" />
        <circle cx="60" cy="-17" r="6" fill="#f472b6" />
      </g>
    ) },
    { id: 'crown', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
        <path d="M38 28 L36 2 L48 14 L60 -6 L72 14 L84 2 L82 28 Z" fill="#facc15" />
        <circle cx="60" cy="20" r="4.5" fill="#ec4899" /><circle cx="46" cy="22" r="3" fill="#22d3ee" /><circle cx="74" cy="22" r="3" fill="#22d3ee" />
      </g>
    ) },
    { id: 'bow', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round" transform="translate(84 18) rotate(20)">
        <path d="M0 0 L-16 -10 Q-20 0 -16 10 Z M0 0 L16 -10 Q20 0 16 10 Z" fill="#f472b6" />
        <circle cx="0" cy="0" r="5" fill="#ec4899" />
      </g>
    ) },
    { id: 'flowers', art: (
      <g>
        {[[34, 26], [47, 18], [60, 15], [73, 18], [86, 26]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5" rx="3.6" ry="5" fill={['#fda4af', '#fde047', '#c4b5fd', '#fdba74', '#a5f3fc'][i]} transform={`rotate(${a})`} />)}
            <circle r="3" fill="#f59e0b" />
          </g>
        ))}
      </g>
    ) },
    { id: 'beanie', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
        <path d="M26 32 Q28 0 60 -2 Q92 0 94 32 Z" fill="#38bdf8" />
        <path d="M24 26 h72 v10 h-72z" fill="#0ea5e9" />
        <circle cx="60" cy="-6" r="8" fill="#fff" />
      </g>
    ) },
  ],
  eyes: [
    { id: 'sun', art: (
      <g stroke={OL} strokeWidth="2.5">
        <path d="M52 50 Q60 46 68 50" fill="none" />
        <rect x="29" y="43" width="25" height="19" rx="8" fill="#1e1b4b" />
        <rect x="66" y="43" width="25" height="19" rx="8" fill="#1e1b4b" />
        <path d="M34 48 h8 M71 48 h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </g>
    ) },
    { id: 'hearts', art: (
      <g stroke={OL} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M52 50 Q60 46 68 50" fill="none" />
        <path d="M42 64 C28 55 28 44 35 42 C39 41 42 44 42 47 C42 44 45 41 49 42 C56 44 56 55 42 64Z" fill="#f472b6" />
        <path d="M78 64 C64 55 64 44 71 42 C75 41 78 44 78 47 C78 44 81 41 85 42 C92 44 92 55 78 64Z" fill="#f472b6" />
      </g>
    ) },
    { id: 'round', art: (
      <g stroke="#b45309" strokeWidth="3.5" fill="#fff" fillOpacity=".15">
        <path d="M54 52 Q60 48 66 52" fill="none" />
        <circle cx="42" cy="53" r="12" /><circle cx="78" cy="53" r="12" />
      </g>
    ) },
  ],
  neck: [
    { id: 'bowtie', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
        <path d="M60 96 L44 86 L44 106 Z M60 96 L76 86 L76 106 Z" fill="#ef4444" />
        <circle cx="60" cy="96" r="5" fill="#b91c1c" />
      </g>
    ) },
    { id: 'scarf', art: (
      <g stroke={OL} strokeWidth="3" strokeLinejoin="round">
        <path d="M76 92 L82 116 L70 116 L68 96 Z" fill="#22c55e" />
        <path d="M34 88 Q60 102 86 88 L86 98 Q60 112 34 98 Z" fill="#4ade80" />
        <path d="M44 94 v8 M54 97 v8 M64 97 v8 M74 94 v8" stroke="#16a34a" strokeWidth="3" />
      </g>
    ) },
    { id: 'pearls', art: (
      <g fill="#fff" stroke="#a78bfa" strokeWidth="1.5">
        {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.15 + (i / 8) * 0.7); return <circle key={i} cx={60 - Math.cos(a) * 26} cy={86 + Math.sin(a) * 12} r="3.6" /> })}
      </g>
    ) },
  ],
}

/** Icono chiquito para la bandeja de ropa (recorta la zona de la prenda). */
export const WEAR_BOX = { head: '20 -26 80 64', eyes: '24 36 72 34', neck: '28 80 64 40' }
