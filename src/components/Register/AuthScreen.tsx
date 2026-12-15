import { useState } from 'react'
import { supabase } from '../../services/supabase'

function explain(msg: string): string {
  const m = msg.toLowerCase()
  if (m.includes('invalid login')) return 'Correo o contraseña incorrectos.'
  if (m.includes('already registered')) return 'Ese correo ya tiene cuenta. Inicia sesión.'
  if (m.includes('password')) return 'La contraseña debe tener al menos 6 caracteres.'
  if (m.includes('email')) return 'Revisa el correo (formato o confirmación pendiente).'
  if (m.includes('fetch') || m.includes('network')) return 'Sin conexión. Inténtalo de nuevo.'
  return msg
}

export default function AuthScreen({ onGuest }: { onGuest: () => void }) {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')

  async function submit() {
    if (!supabase || busy) return
    setBusy(true); setErr(''); setInfo('')
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: pass })
        if (error) throw error
        if (!data.session) setInfo('¡Cuenta creada! Revisa tu correo para confirmarla y luego inicia sesión.')
      }
    } catch (e) {
      setErr(explain((e as Error).message ?? String(e)))
    } finally { setBusy(false) }
  }

  return (
    <div className="mm-screen">
      <div className="mm-card">
        <div style={{ fontSize: 44 }}>🏪</div>
        <h1>Mi Mercadito 3D</h1>
        <p>{mode === 'in' ? 'Inicia sesión para guardar tu partida en la nube' : 'Crea tu cuenta para jugar desde cualquier dispositivo'}</p>
        <input type="email" placeholder="correo@ejemplo.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Contraseña (mín. 6)" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        {err && <div className="mm-msg bad">{err}</div>}
        {info && <div className="mm-msg ok">{info}</div>}
        <button className="mm-btn on" disabled={busy || !email || pass.length < 6} onClick={submit}>
          {busy ? 'Un momento…' : mode === 'in' ? 'Entrar' : 'Crear cuenta'}
        </button>
        <button className="mm-link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); setInfo('') }}>
          {mode === 'in' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
        <button className="mm-link" onClick={onGuest}>Jugar sin cuenta (solo en este dispositivo)</button>
      </div>
    </div>
  )
}
