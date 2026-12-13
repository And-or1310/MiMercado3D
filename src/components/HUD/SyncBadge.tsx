import { useState } from 'react'
import type { SyncStatus } from '../../hooks/useCloudSync'

interface Props {
  status?: SyncStatus
  lastSaved?: Date | null
  label?: string
  onSave?: () => void
  onLogout?: () => void
  onLogin?: () => void
}

export default function SyncBadge({ status, lastSaved, label, onSave, onLogout, onLogin }: Props) {
  const [open, setOpen] = useState(false)
  const txt = label ?? (
    status === 'saving' ? '☁️ Guardando…' :
    status === 'offline' ? '📴 Sin conexión (se reintenta)' :
    status === 'conflict' ? '⚠️ Conflicto' :
    '☁️ ' + (lastSaved ? 'Guardado ' + lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Conectado')
  )
  return (
    <div className="mm-badge">
      {open && (
        <div className="mm-badge-menu">
          {onSave && <button onClick={() => { onSave(); setOpen(false) }}>💾 Guardar ahora</button>}
          {onLogout && <button onClick={onLogout}>🚪 Cerrar sesión</button>}
          {onLogin && <button onClick={onLogin}>🔑 Iniciar sesión</button>}
        </div>
      )}
      <button className="mm-pill" onClick={() => setOpen((o) => !o)}>{txt}</button>
    </div>
  )
}
