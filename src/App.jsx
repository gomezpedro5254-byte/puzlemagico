import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import Home from './components/Home'
import Hub from './components/Hub'
import GameMenu from './components/GameMenu'
import GameShell from './components/GameShell'
import Mascot from './components/Mascot'
import FxLayer from './components/FxLayer'
import RestScreen from './components/RestScreen'
import { addPlay, limitStore, remaining, usageStore } from './lib/playtime'
import { BUILTIN_PHOTOS } from './lib/art'
import { addPhoto, clearPhotos, deletePhoto, listPhotos } from './lib/db'
import { fileToSquareBlob, loadImage, toCanvas } from './lib/image'
import { muteStore, setMuted, sfx } from './lib/audio'
import { useStore } from './lib/store'
import { mascot } from './lib/fx'

const Aquarium = lazy(() => import('./apps/Aquarium'))
const Pet = lazy(() => import('./apps/Pet'))
const Pipes = lazy(() => import('./apps/pipes/Pipes'))
const Learn = lazy(() => import('./apps/learn/Learn'))

/** Cuenta el tiempo de juego (solo con la app visible) y avisa cuando falta poco. */
function usePlaytime() {
  const usage = useStore(usageStore)
  const limit = useStore(limitStore)
  const left = remaining(usage, limit)
  const warned = useRef(false)
  useEffect(() => {
    const iv = setInterval(() => { if (!document.hidden && remaining() > 0) addPlay(5) }, 5000)
    return () => clearInterval(iv)
  }, [])
  useEffect(() => {
    if (left > 0 && left <= 300 && !warned.current) {
      warned.current = true
      mascot('sleep', 4000)
      sfx.yawn()
    }
    if (left > 300) warned.current = false
  }, [left])
  return left <= 0
}

function usePhotos() {
  const [user, setUser] = useState([])
  const urls = useRef(new Map())
  const urlFor = (id, blob) => {
    if (!urls.current.has(id)) urls.current.set(id, URL.createObjectURL(blob))
    return urls.current.get(id)
  }
  useEffect(() => {
    listPhotos()
      .then((list) => setUser(list.map((r) => ({ id: r.id, url: urlFor(r.id, r.blob), builtin: false }))))
      .catch(() => {})
  }, [])
  const add = useCallback(async (file) => {
    const blob = await fileToSquareBlob(file)
    let id
    try { id = (await addPhoto(blob)).id } catch { id = 'tmp' + Date.now() }
    const p = { id, url: urlFor(id, blob), builtin: false }
    setUser((u) => [p, ...u].slice(0, 40))
    return p
  }, [])
  const remove = useCallback(async (id) => {
    await deletePhoto(id).catch(() => {})
    setUser((u) => u.filter((p) => p.id !== id))
  }, [])
  const clear = useCallback(async () => {
    await clearPhotos().catch(() => {})
    setUser([])
  }, [])
  return { photos: [...user, ...BUILTIN_PHOTOS], userPhotos: user, add, remove, clear }
}

export default function App() {
  const gallery = usePhotos()
  const [screen, setScreen] = useState('hub')
  const [photo, setPhoto] = useState(null)
  const [game, setGame] = useState(null)
  const muted = useStore(muteStore)
  const resting = usePlaytime()

  const choosePhoto = useCallback(async (p) => {
    const img = await loadImage(p.url)
    let src = img
    try { src = toCanvas(img) } catch { /* usa la imagen tal cual */ }
    setPhoto({ ...p, img: src })
    setScreen('menu')
    mascot('happy')
  }, [])

  return (
    <div className="app-bg relative h-full w-full overflow-hidden">
      <div className="dots-bg absolute inset-0 pointer-events-none" />
      <AnimatePresence mode="wait">
        {screen === 'hub' && (
          <Page key="hub">
            <Hub gallery={gallery} onOpen={(id) => setScreen(id === 'puzzle' ? 'home' : id)} />
          </Page>
        )}
        {screen === 'aquarium' && (
          <Page key="aquarium">
            <Suspense fallback={null}>
              <Aquarium onBack={() => setScreen('hub')} />
            </Suspense>
          </Page>
        )}
        {screen === 'pet' && (
          <Page key="pet">
            <Suspense fallback={null}>
              <Pet onBack={() => setScreen('hub')} />
            </Suspense>
          </Page>
        )}
        {screen === 'pipes' && (
          <Page key="pipes">
            <Suspense fallback={null}>
              <Pipes onBack={() => setScreen('hub')} />
            </Suspense>
          </Page>
        )}
        {screen === 'learn' && (
          <Page key="learn">
            <Suspense fallback={null}>
              <Learn onBack={() => setScreen('hub')} />
            </Suspense>
          </Page>
        )}
        {screen === 'home' && (
          <Page key="home">
            <Home gallery={gallery} onPick={choosePhoto} onBack={() => setScreen('hub')} />
          </Page>
        )}
        {screen === 'menu' && photo && (
          <Page key="menu">
            <GameMenu photo={photo} onBack={() => setScreen('home')} onPlay={(g) => { setGame(g); setScreen('game') }} />
          </Page>
        )}
        {screen === 'game' && photo && game && (
          <Page key={'game-' + game}>
            <GameShell game={game} photo={photo} photos={gallery.photos} onExit={() => setScreen('menu')} onHome={() => setScreen('home')} onSave={gallery.add} />
          </Page>
        )}
      </AnimatePresence>

      <motion.button
        aria-label={muted ? 'Activar sonido' : 'Silenciar'}
        whileTap={{ scale: 0.85 }}
        onClick={() => { setMuted(!muted); if (muted) setTimeout(() => sfx.tap(), 30) }}
        className="fixed top-2 right-2 z-[95] w-14 h-14 rounded-full flex items-center justify-center border-4 border-white toy-shadow-sm text-white"
        style={{ background: muted ? '#94a3b8' : '#22c55e', marginTop: 'env(safe-area-inset-top)' }}
      >
        {muted ? <VolumeX size={28} strokeWidth={2.6} /> : <Volume2 size={28} strokeWidth={2.6} />}
      </motion.button>
      <Mascot />
      <AnimatePresence>{resting && <RestScreen key="rest" />}</AnimatePresence>
      <FxLayer />
    </div>
  )
}

function Page({ children }) {
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  )
}
