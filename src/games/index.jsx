import { lazy } from 'react'
import { Box, FlipHorizontal2, Grid3x3, Layers, Paintbrush, Palette, Puzzle, Rows3, Search, Shapes, Sparkles, Sticker } from 'lucide-react'
import Jigsaw from './Jigsaw'
import Strips from './Strips'
import Sliding from './Sliding'
import Memory from './Memory'
import Scratch from './Scratch'
import Detective from './Detective'
import Paint from './Paint'
import Shadows from './Shadows'
import Bubbles from './Bubbles'
import Mirror from './Mirror'
import Stickers from './Stickers'
import Magic from './Magic'

function BubblesIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={props.strokeWidth || 2} strokeLinecap="round" className={props.className} width={props.size} height={props.size} style={props.style}>
      <circle cx="9" cy="14" r="6.5" /><circle cx="17.5" cy="7" r="3.8" /><circle cx="18.5" cy="17.5" r="2.2" /><path d="M6 11.5a3.5 3.5 0 0 1 3-2" />
    </svg>
  )
}

const Cube3D = lazy(() => import('./Cube3D'))

export const GAMES = [
  { id: 'jigsaw', label: 'Puzle', icon: Puzzle, color: 'linear-gradient(145deg,#fb7185,#ec4899)', comp: Jigsaw },
  { id: 'cube', label: 'Cubo', icon: Box, color: 'linear-gradient(145deg,#a78bfa,#7c3aed)', comp: Cube3D },
  { id: 'strips', label: 'Rodillo', icon: Rows3, color: 'linear-gradient(145deg,#fdba74,#f97316)', comp: Strips },
  { id: 'sliding', label: 'Deslizar', icon: Grid3x3, color: 'linear-gradient(145deg,#5eead4,#0d9488)', comp: Sliding },
  { id: 'memory', label: 'Parejas', icon: Layers, color: 'linear-gradient(145deg,#93c5fd,#2563eb)', comp: Memory },
  { id: 'scratch', label: 'Pincel', icon: Paintbrush, color: 'linear-gradient(145deg,#fde047,#eab308)', comp: Scratch },
  { id: 'paint', label: 'Pintar', icon: Palette, color: 'linear-gradient(145deg,#fca5a5,#ef4444)', comp: Paint },
  { id: 'shadows', label: 'Sombras', icon: Shapes, color: 'linear-gradient(145deg,#a5b4fc,#4f46e5)', comp: Shadows },
  { id: 'bubbles', label: 'Burbujas', icon: BubblesIcon, color: 'linear-gradient(145deg,#67e8f9,#0891b2)', comp: Bubbles },
  { id: 'mirror', label: 'Espejo', icon: FlipHorizontal2, color: 'linear-gradient(145deg,#f9a8d4,#db2777)', comp: Mirror },
  { id: 'stickers', label: 'Stickers', icon: Sticker, color: 'linear-gradient(145deg,#fcd34d,#f97316)', comp: Stickers },
  { id: 'magic', label: 'Magia', icon: Sparkles, color: 'linear-gradient(145deg,#f0abfc,#c026d3)', comp: Magic },
  { id: 'detective', label: 'Lupa', icon: Search, color: 'linear-gradient(145deg,#86efac,#16a34a)', comp: Detective },
]
