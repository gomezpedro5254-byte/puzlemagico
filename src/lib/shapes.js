// Siluetas dibujadas a mano (viewBox 0 0 100 100) para el juego de sombras.
const star = (() => {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 20 : 46
    const t = -Math.PI / 2 + (i * Math.PI) / 5
    d += (i ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (53 + r * Math.sin(t)).toFixed(1)
  }
  return d + 'Z'
})()

const flower = (() => {
  const n = 6, P = (r, a) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`
  let d = ''
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2
    if (!i) d += 'M' + P(20, a0)
    d += `C${P(62, a0 + 0.05)} ${P(62, a1 - 0.05)} ${P(20, a1)}`
  }
  return d + 'Z'
})()

export const SHAPES = [
  { id: 'circle', d: 'M50 6a44 44 0 1 1 0 88a44 44 0 1 1 0-88Z' },
  { id: 'star', d: star },
  { id: 'heart', d: 'M50 90C22 70 4 52 7 31 10 11 35 5 50 25 65 5 90 11 93 31 96 52 78 70 50 90Z' },
  { id: 'triangle', d: 'M50 7Q54 7 56 11L93 82Q95 90 87 90H13Q5 90 7 82L44 11Q46 7 50 7Z' },
  { id: 'cloud', d: 'M24 80C8 80 3 60 17 53 13 34 34 25 45 36 51 17 81 18 81 42 97 42 99 76 80 80Z' },
  { id: 'moon', d: 'M60 6A45 45 0 1 0 94 66 36 36 0 1 1 60 6Z' },
  { id: 'flower', d: flower },
  { id: 'house', d: 'M50 6L94 44H83V92H17V44H6Z' },
  { id: 'fish', d: 'M6 50C24 20 62 18 78 43L95 26V74L78 57C62 82 24 80 6 50Z' },
  { id: 'lightning', d: 'M60 3L16 57H45L36 97 84 39H55Z' },
  { id: 'cat', d: 'M13 34L16 6 40 22Q50 19 60 22L84 6 87 34Q95 48 91 63 83 93 50 93 17 93 9 63 5 48 13 34Z' },
  { id: 'drop', d: 'M50 4C63 28 84 46 84 64A34 34 0 0 1 16 64C16 46 37 28 50 4Z' },
  { id: 'diamond', d: 'M50 5L92 50 50 95 8 50Z' },
]
