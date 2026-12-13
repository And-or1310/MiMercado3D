import type { GameState } from '../../types/game'
import { summary } from '../../services/saveService'

interface Props {
  title: string
  text: string
  cloud: GameState
  local: GameState
  onCloud: () => void
  onLocal: () => void
}

export default function ChoiceModal({ title, text, cloud, local, onCloud, onLocal }: Props) {
  return (
    <div className="mm-screen">
      <div className="mm-card">
        <h2>{title}</h2>
        <p>{text}</p>
        <button className="mm-btn" onClick={onCloud}>☁️ Usar la de la nube<br /><small>{summary(cloud)}</small></button>
        <button className="mm-btn" onClick={onLocal}>💾 Usar la de este dispositivo<br /><small>{summary(local)}</small></button>
        <p style={{ fontSize: 12, opacity: 0.8 }}>La que no elijas se sobrescribirá.</p>
      </div>
    </div>
  )
}
