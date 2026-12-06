export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

/** Recorte cuadrado inteligente: centrado, con leve sesgo hacia arriba en fotos verticales (las caras suelen estar arriba). */
export async function fileToSquareBlob(file, size = 1024) {
  let src
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    const url = URL.createObjectURL(file)
    try { src = await loadImage(url) } finally { setTimeout(() => URL.revokeObjectURL(url), 1000) }
  }
  const w = src.width, h = src.height
  const side = Math.min(w, h)
  const sx = (w - side) / 2
  const sy = h > w ? (h - side) * 0.38 : (h - side) / 2
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.imageSmoothingQuality = 'high'
  g.drawImage(src, sx, sy, side, side, 0, 0, size, size)
  if (src.close) src.close()
  return new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.9))
}

/** Convierte cualquier imagen en un canvas cuadrado de 1024 (fuente segura para recortes y análisis). */
export function toCanvas(img, size = 1024) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  c.getContext('2d').drawImage(img, 0, 0, size, size)
  return c
}
