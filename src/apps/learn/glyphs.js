// Trazos de letras y números (caja de 100x100), en el orden en que se escriben.
// Cada trazo es una lista de puntos; los arcos se arman con arc().

/** Puntos de un arco de elipse. Ángulos en grados: 0 = derecha, 90 = abajo (el eje y va hacia abajo). */
function arc(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 10))
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
}
const S = (...parts) => parts.flatMap((p) => (Array.isArray(p[0]) ? p : [p]))

export const LETTERS = {
  A: [[[50, 10], [20, 90]], [[50, 10], [80, 90]], [[32, 62], [68, 62]]],
  B: [[[26, 10], [26, 90]], S([26, 10], [52, 10], arc(52, 30, 20, 20, -90, 90), [26, 50]), S([26, 50], [56, 50], arc(56, 70, 20, 20, -90, 90), [26, 90])],
  C: [arc(55, 50, 30, 40, -45, -315)],
  D: [[[26, 10], [26, 90]], S([26, 10], [44, 10], arc(44, 50, 32, 40, -90, 90), [26, 90])],
  E: [S([72, 10], [26, 10], [26, 90], [72, 90]), [[26, 50], [62, 50]]],
  F: [S([72, 10], [26, 10], [26, 90]), [[26, 50], [62, 50]]],
  G: [S(arc(55, 50, 30, 40, -45, -330), [80, 52], [60, 52])],
  H: [[[26, 10], [26, 90]], [[74, 10], [74, 90]], [[26, 50], [74, 50]]],
  I: [[[50, 10], [50, 90]]],
  J: [S([66, 10], [66, 66], arc(46, 66, 20, 24, 0, 180))],
  K: [[[28, 10], [28, 90]], [[72, 10], [28, 58]], [[42, 46], [74, 90]]],
  L: [S([28, 10], [28, 90], [72, 90])],
  M: [S([18, 90], [18, 10], [50, 62], [82, 10], [82, 90])],
  N: [S([24, 90], [24, 10], [76, 90], [76, 10])],
  Ñ: [S([24, 92], [24, 26], [76, 92], [76, 26]), S([30, 12], [40, 6], [52, 12], [62, 16], [72, 8])],
  O: [arc(50, 50, 30, 40, -90, -450)],
  P: [[[26, 10], [26, 90]], S([26, 10], [52, 10], arc(52, 30, 20, 20, -90, 90), [26, 50])],
  Q: [arc(50, 50, 30, 40, -90, -450), [[56, 68], [80, 92]]],
  R: [[[26, 10], [26, 90]], S([26, 10], [52, 10], arc(52, 30, 20, 20, -90, 90), [26, 50]), [[44, 50], [74, 90]]],
  S: [S(arc(50, 30, 22, 20, -20, -270), arc(50, 70, 24, 20, -90, 160))],
  T: [[[18, 10], [82, 10]], [[50, 10], [50, 90]]],
  U: [S([24, 10], [24, 62], arc(50, 62, 26, 28, 180, 0), [76, 10])],
  V: [S([18, 10], [50, 90], [82, 10])],
  W: [S([12, 10], [30, 90], [50, 36], [70, 90], [88, 10])],
  X: [[[22, 10], [78, 90]], [[78, 10], [22, 90]]],
  Y: [[[20, 10], [50, 50]], S([80, 10], [50, 50], [50, 90])],
  Z: [S([22, 10], [78, 10], [22, 90], [78, 90])],
}

export const NUMBERS = {
  0: [arc(50, 50, 26, 40, -90, -450)],
  1: [S([34, 26], [52, 10], [52, 90])],
  2: [S(arc(50, 32, 24, 22, -165, 30), [24, 90], [78, 90])],
  3: [S(arc(48, 30, 24, 20, -150, 90), arc(48, 70, 26, 20, -90, 150))],
  4: [S([58, 10], [20, 64], [80, 64]), [[60, 36], [60, 90]]],
  5: [S([32, 10], [30, 44], arc(50, 64, 26, 26, -130, 150)), [[32, 10], [72, 10]]],
  6: [S(arc(72, 58, 44, 48, -100, -180), arc(52, 66, 24, 24, 180, -180))],
  7: [S([22, 10], [78, 10], [40, 90])],
  8: [S(arc(50, 30, 20, 20, -30, -270), arc(50, 70, 24, 20, -90, 270), arc(50, 30, 20, 20, 90, -30))],
  9: [S(arc(50, 32, 24, 22, 0, -360), [74, 32], [70, 90])],
}

const NAMES = {
  es: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
  it: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
}
export const numName = (n, lang = 'es') => NAMES[lang][n]

/** Abecedario de cada idioma (el italiano usa 21 letras). */
export const ALPHABET = {
  es: 'A B C D E F G H I J K L M N Ñ O P Q R S T U V W X Y Z'.split(' '),
  it: 'A B C D E F G H I L M N O P Q R S T U V Z'.split(' '),
  en: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' '),
}
/** Letras que no se usan en el juego "¿con qué empieza?" (difíciles o mudas). */
export const QUIZ_SKIP = { es: 'ÑKWXYQH', it: 'HQ', en: 'XQK' }

// Palabras con dibujito para cada letra (los dibujitos son los emojis del sistema: no usan internet).
const WORDS_ES = {
  A: ['Abeja', '🐝'], B: ['Ballena', '🐋'], C: ['Casa', '🏠'], D: ['Dinosaurio', '🦕'], E: ['Elefante', '🐘'],
  F: ['Flor', '🌸'], G: ['Gato', '🐱'], H: ['Helado', '🍦'], I: ['Isla', '🏝️'], J: ['Jirafa', '🦒'],
  K: ['Koala', '🐨'], L: ['León', '🦁'], M: ['Mono', '🐵'], N: ['Nube', '☁️'], Ñ: ['Ñandú', '🐦'],
  O: ['Oso', '🐻'], P: ['Pato', '🦆'], Q: ['Queso', '🧀'], R: ['Ratón', '🐭'], S: ['Sol', '☀️'],
  T: ['Tortuga', '🐢'], U: ['Uvas', '🍇'], V: ['Vaca', '🐮'], W: ['Wafle', '🧇'], X: ['Xilofón', '🎶'],
  Y: ['Yoyó', '🪀'], Z: ['Zorro', '🦊'],
}
const WORDS_IT = {
  A: ['Ape', '🐝'], B: ['Balena', '🐋'], C: ['Casa', '🏠'], D: ['Delfino', '🐬'], E: ['Elefante', '🐘'],
  F: ['Fiore', '🌸'], G: ['Gatto', '🐱'], H: ['Hamburger', '🍔'], I: ['Isola', '🏝️'], L: ['Leone', '🦁'],
  M: ['Mela', '🍎'], N: ['Nuvola', '☁️'], O: ['Orso', '🐻'], P: ['Pesce', '🐟'], Q: ['Quadro', '🖼️'],
  R: ['Rana', '🐸'], S: ['Sole', '☀️'], T: ['Tartaruga', '🐢'], U: ['Uva', '🍇'], V: ['Vulcano', '🌋'], Z: ['Zebra', '🦓'],
}
const WORDS_EN = {
  A: ['Apple', '🍎'], B: ['Bee', '🐝'], C: ['Cat', '🐱'], D: ['Dog', '🐶'], E: ['Elephant', '🐘'],
  F: ['Fish', '🐟'], G: ['Giraffe', '🦒'], H: ['House', '🏠'], I: ['Ice cream', '🍦'], J: ['Juice', '🧃'],
  K: ['Kite', '🪁'], L: ['Lion', '🦁'], M: ['Monkey', '🐵'], N: ['Nose', '👃'], O: ['Octopus', '🐙'],
  P: ['Pig', '🐷'], Q: ['Queen', '👑'], R: ['Rabbit', '🐰'], S: ['Sun', '☀️'], T: ['Turtle', '🐢'],
  U: ['Umbrella', '☂️'], V: ['Violin', '🎻'], W: ['Whale', '🐋'], X: ['Xylophone', '🎶'], Y: ['Yo-yo', '🪀'], Z: ['Zebra', '🦓'],
}
export const WORDS = { es: WORDS_ES, it: WORDS_IT, en: WORDS_EN }

/** Re-muestrea un trazo a puntos cada "step" unidades, para seguir el dedo. */
export function resample(pts, step = 3.5) {
  const out = [pts[0]]
  let carry = 0
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
    const len = Math.hypot(bx - ax, by - ay)
    let d = step - carry
    while (d <= len) { out.push([ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len]); d += step }
    carry = len - (d - step)
  }
  const last = pts[pts.length - 1]
  if (Math.hypot(out[out.length - 1][0] - last[0], out[out.length - 1][1] - last[1]) > 0.5) out.push(last)
  return out
}

export const toPath = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')
