import { useEffect, useRef, useState } from 'react'
import {
  AJUSTES_POR_DEFECTO, TAMANOS_UI, guardarAjustes, leerAjustes, pedirAccion, resumenGuardado,
  type Ajustes,
} from '../../services/ajustes'

interface Props {
  onContinue: () => void
  onLogout?: () => void
  onLogin?: () => void
  cuenta?: string
}

/** Menú de inicio (después de iniciar sesión): Continuar, Ajustes y cuenta. Se maneja con ratón o teclado (↑ ↓ Enter). */
export default function MainMenu({ onContinue, onLogout, onLogin, cuenta }: Props) {
  const [vista, setVista] = useState<'inicio' | 'ajustes'>('inicio')
  const [aj, setAj] = useState<Ajustes>(leerAjustes)
  const raiz = useRef<HTMLDivElement>(null)
  const resumen = resumenGuardado()

  // Foco en el primer botón de cada vista para poder usar el teclado de inmediato
  useEffect(() => {
    raiz.current?.querySelector<HTMLElement>('[data-nav]')?.focus()
  }, [vista])

  function cambiar(p: Partial<Ajustes>) {
    const n = { ...aj, ...p }
    setAj(n)
    guardarAjustes(n)
  }

  function teclas(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && vista === 'ajustes') { setVista('inicio'); e.preventDefault(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const l = Array.from(raiz.current?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])
    if (!l.length) return
    const i = l.indexOf(document.activeElement as HTMLElement)
    const d = e.key === 'ArrowDown' ? 1 : -1
    l[(i + d + l.length) % l.length].focus()
    e.preventDefault()
  }

  function reiniciar() {
    if (!confirm('¿Reiniciar todo? Perderás tu progreso y empezarás desde cero.')) return
    pedirAccion('reiniciar')
    onContinue()
  }

  function verPrologo() {
    pedirAccion('prologo')
    onContinue()
  }

  return (
    <div className="mm-screen mm-inicio" ref={raiz} onKeyDown={teclas}>
      <div className="mm-flota" aria-hidden>
        {['🛒', '🥖', '🥤', '🍎', '📦', '🧃', '🍪', '🪙'].map((e, i) => <span key={i} style={{ ['--i' as string]: i }}>{e}</span>)}
      </div>

      {vista === 'inicio' ? (
        <div className="mm-menu">
          <div className="mm-logo">🏪</div>
          <h1 className="mm-titulo">Mi Mercadito 3D</h1>
          <button className="mm-big on" data-nav onClick={onContinue}>
            ▶ Continuar partida
            <small>{resumen ?? 'Empezar una partida nueva'}</small>
          </button>
          <button className="mm-big" data-nav onClick={() => setVista('ajustes')}>⚙️ Ajustes</button>
          {onLogout && <button className="mm-big" data-nav onClick={onLogout}>🚪 Cerrar sesión</button>}
          {onLogin && <button className="mm-big" data-nav onClick={onLogin}>🔑 Iniciar sesión</button>}
          <p className="mm-pie">{cuenta ? '☁️ ' + cuenta : 'Jugando en este dispositivo'} · ↑ ↓ para moverte, Enter para elegir</p>
        </div>
      ) : (
        <div className="mm-menu mm-ajustes">
          <h2 className="mm-titulo">⚙️ Ajustes</h2>

          <label className="mm-fila">
            <span>Sensibilidad de la cámara <b>{aj.sens.toFixed(1)}×</b></span>
            <input data-nav type="range" min={0.3} max={3} step={0.1} value={aj.sens}
              onChange={(e) => cambiar({ sens: Number(e.target.value) })} />
          </label>

          <div className="mm-fila">
            <span>Mover la cámara con</span>
            <div className="mm-seg">
              <button data-nav className={aj.camara === 'mouse' ? 'on' : ''} onClick={() => cambiar({ camara: 'mouse' })}>🖱️ Ratón</button>
              <button data-nav className={aj.camara === 'flechas' ? 'on' : ''} onClick={() => cambiar({ camara: 'flechas' })}>⬅️➡️ Flechas</button>
            </div>
            <small>{aj.camara === 'mouse' ? 'Ratón: mirar · WASD o flechas: caminar.' : 'Flechas: mirar · WASD: caminar.'}</small>
          </div>

          <div className="mm-fila">
            <span>Tamaño de la interfaz</span>
            <div className="mm-seg">
              {TAMANOS_UI.map((t, i) => (
                <button key={t} data-nav className={aj.ui === i ? 'on' : ''} onClick={() => cambiar({ ui: i })}>{t}</button>
              ))}
            </div>
          </div>

          <div className="mm-fila mm-acciones">
            <button data-nav className="mm-big" onClick={verPrologo}>🎬 Ver el prólogo</button>
            <button data-nav className="mm-big mm-peligro" onClick={reiniciar}>🔄 Reiniciar partida</button>
            <button data-nav className="mm-big" onClick={() => cambiar({ ...AJUSTES_POR_DEFECTO })}>↩️ Valores por defecto</button>
          </div>

          <button className="mm-big on" data-nav onClick={() => setVista('inicio')}>← Volver</button>
        </div>
      )}
    </div>
  )
}
