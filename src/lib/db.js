// Galería local en IndexedDB.
const DB_NAME = 'puzlemagico'
const STORE = 'photos'
const MAX_PHOTOS = 40

let dbPromise
function getDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  return dbPromise
}

async function run(mode, fn) {
  const db = await getDB()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    t.oncomplete = () => resolve(req ? req.result : undefined)
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  })
}

export async function listPhotos() {
  const all = (await run('readonly', (s) => s.getAll())) || []
  return all.sort((a, b) => b.created - a.created)
}

export async function addPhoto(blob) {
  const rec = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), blob, created: Date.now() }
  await run('readwrite', (s) => s.put(rec))
  const all = await listPhotos()
  const extra = all.slice(MAX_PHOTOS)
  if (extra.length) await run('readwrite', (s) => { extra.forEach((p) => s.delete(p.id)); return null })
  return rec
}

export const deletePhoto = (id) => run('readwrite', (s) => s.delete(id))
export const clearPhotos = () => run('readwrite', (s) => s.clear())
