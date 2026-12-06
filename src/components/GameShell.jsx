import { Suspense, useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { GAMES } from '../games'
import { RoundBtn, ToolbarContext } from './ui'
import Victory from './Victory'

export default function GameShell({ game, photo, photos, onExit, onHome, onSave }) {
  const def = GAMES.find((g) => g.id === game)
  const [round, setRound] = useState(0)
  const [won, setWon] = useState(false)
  const [winUrl, setWinUrl] = useState(null)
  const [toolbarEl, setToolbarEl] = useState(null)
  const winTimer = useRef(null)
  const Comp = def.comp

  const onWin = useCallback((url) => {
    clearTimeout(winTimer.current)
    setWinUrl(typeof url === 'string' ? url : null)
    winTimer.current = setTimeout(() => setWon(true), 900)
  }, [])

  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex items-center gap-2 p-2 pr-[76px] shrink-0 min-h-[72px]" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <RoundBtn label="Volver" onClick={onExit} color="linear-gradient(145deg,#c4b5fd,#8b5cf6)" size={56}>
          <ArrowLeft size={30} strokeWidth={3} />
        </RoundBtn>
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white border-[3px] border-white shrink-0 toy-shadow-sm" style={{ background: def.color }}>
          <def.icon size={24} strokeWidth={2.5} />
        </div>
        <div ref={setToolbarEl} className="flex-1 min-w-0 flex items-center justify-center gap-2 flex-wrap" />
      </div>
      <ToolbarContext.Provider value={toolbarEl}>
        <div className="flex-1 min-h-0 relative game-area">
          <Suspense fallback={<Loading />}>
            <Comp key={round} photo={photo} photos={photos} onWin={onWin} onSave={onSave} />
          </Suspense>
        </div>
      </ToolbarContext.Provider>
      <AnimatePresence>
        {won && (
          <Victory
            photo={winUrl ? { ...photo, url: winUrl } : photo}
            onReplay={() => { setWon(false); setRound((r) => r + 1) }}
            onMenu={onExit}
            onHome={onHome}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function Loading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center text-violet-500">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}>
        <Sparkles size={72} />
      </motion.div>
    </div>
  )
}
