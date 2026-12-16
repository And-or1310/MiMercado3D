import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, supabaseEnabled } from './services/supabase'
import { useSession } from './hooks/useSession'
import { useCloudSync } from './hooks/useCloudSync'
import {
  adoptCloud, clearLocal, decideSync, fetchCloud, parseState, readMeta, stateHash, writeMeta,
} from './services/saveService'
import type { CloudGame, GameState } from './types/game'
import GameFrame from './components/common/GameFrame'
import Splash from './components/common/Splash'
import ChoiceModal from './components/common/ChoiceModal'
import AuthScreen from './components/Register/AuthScreen'
import SyncBadge from './components/HUD/SyncBadge'
import MainMenu from './components/Menu/MainMenu'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function App() {
  const { session, loading } = useSession()
  const [guest, setGuest] = useState(false)

  // Sin Supabase configurado: el juego funciona solo en local (como antes).
  if (!supabaseEnabled) return <LocalPlay label="💾 Modo local" />
  if (loading) return <Splash />
  if (!session && !guest) return <AuthScreen onGuest={() => setGuest(true)} />
  if (!session) return <LocalPlay label="💾 Sin cuenta" onLogin={() => setGuest(false)} />
  return <CloudPlay key={session.user.id} session={session} />
}

/** Sin cuenta (o sin Supabase): menú de inicio y luego el juego. */
function LocalPlay({ label, onLogin }: { label: string; onLogin?: () => void }) {
  const [playing, setPlaying] = useState(false)
  if (!playing) return <MainMenu onContinue={() => setPlaying(true)} onLogin={onLogin} />
  return <><GameFrame onExit={() => setPlaying(false)} /><SyncBadge label={label} onLogin={onLogin} /></>
}

type Phase = 'sync' | 'choose' | 'error' | 'play'
interface Init { rev: number | null; hash: string }

function CloudPlay({ session }: { session: Session }) {
  const uid = session.user.id
  const [phase, setPhase] = useState<Phase>('sync')
  const [init, setInit] = useState<Init>({ rev: null, hash: '' })
  const [cloud, setCloud] = useState<CloudGame | null>(null)
  const [ask, setAsk] = useState<'legacy' | 'conflict' | null>(null)
  const [frameKey, setFrameKey] = useState(0)
  const [tries, setTries] = useState(0)
  const tokenRef = useRef(session.access_token)
  tokenRef.current = session.access_token

  useEffect(() => {
    let dead = false
    setPhase('sync')
    ;(async () => {
      try {
        const c = await fetchCloud(uid)
        if (dead) return
        const meta = readMeta()
        const plan = decideSync({ uid, cloud: c, meta })
        if (plan.kind === 'use-cloud' && c) {
          adoptCloud(uid, c)
          setInit({ rev: c.revision, hash: stateHash(c.state) })
          setPhase('play')
        } else if (plan.kind === 'use-local') {
          writeMeta(uid, c ? c.revision : null, meta.hash ?? '')
          setInit({ rev: c ? c.revision : null, hash: c ? meta.hash ?? '' : '' })
          setPhase('play')
        } else if (plan.kind === 'fresh') {
          clearLocal()
          setInit({ rev: null, hash: '' })
          setPhase('play')
        } else if (plan.kind === 'ask') {
          setCloud(c)
          setAsk(plan.reason)
          setPhase('choose')
        } else {
          setPhase('error')
        }
      } catch {
        if (!dead) setPhase('error')
      }
    })()
    return () => { dead = true }
  }, [uid, tries])

  async function reloadFromCloud() {
    setPhase('sync')
    await sleep(400) // deja que el juego viejo termine de descargarse antes de tocar el guardado
    try {
      const c = await fetchCloud(uid)
      if (c) { adoptCloud(uid, c); setInit({ rev: c.revision, hash: stateHash(c.state) }) }
      setFrameKey((k) => k + 1)
      setPhase('play')
    } catch { setPhase('error') }
  }

  async function logout(flush: () => Promise<boolean>) {
    const ok = await flush()
    if (!ok && !confirm('Hay cambios sin subir a la nube. ¿Salir de todos modos?')) return
    setPhase('sync')
    await sleep(400)
    clearLocal()
    await supabase!.auth.signOut()
  }

  if (phase === 'sync') return <Splash text="Cargando tu partida…" />

  if (phase === 'error') {
    const meta = readMeta()
    const canOffline = meta.owner === uid && !!parseState(meta.raw)
    return (
      <Splash text="No se pudo conectar con la nube.">
        <button className="mm-btn on" onClick={() => setTries((t) => t + 1)}>Reintentar</button>
        {canOffline && (
          <button className="mm-btn" onClick={() => { setInit({ rev: meta.rev, hash: meta.hash ?? '' }); setPhase('play') }}>
            Jugar sin conexión (se sincroniza después)
          </button>
        )}
        <button className="mm-link" onClick={() => supabase!.auth.signOut()}>Cerrar sesión</button>
      </Splash>
    )
  }

  if (phase === 'choose' && cloud) {
    const local = parseState(readMeta().raw) as GameState
    return (
      <ChoiceModal
        title={ask === 'legacy' ? 'Encontramos dos partidas' : 'Tu partida cambió en otro dispositivo'}
        text={ask === 'legacy'
          ? 'Tienes una partida guardada en este dispositivo y otra en tu cuenta. ¿Cuál quieres conservar?'
          : 'Hay cambios aquí y también en la nube. ¿Cuál quieres conservar?'}
        cloud={cloud.state}
        local={local}
        onCloud={() => { adoptCloud(uid, cloud); setInit({ rev: cloud.revision, hash: stateHash(cloud.state) }); setPhase('play') }}
        onLocal={() => { writeMeta(uid, cloud.revision, ''); setInit({ rev: cloud.revision, hash: '' }); setPhase('play') }}
      />
    )
  }

  return <PlayView key={frameKey} uid={uid} email={session.user.email ?? ''} token={tokenRef} init={init} onUseCloud={reloadFromCloud} onLogout={logout} />
}

interface PlayProps {
  uid: string
  email: string
  token: React.MutableRefObject<string>
  init: Init
  onUseCloud: () => void
  onLogout: (flush: () => Promise<boolean>) => void
}

function PlayView({ uid, email, token, init, onUseCloud, onLogout }: PlayProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const sync = useCloudSync({
    uid, token: token.current, initRev: init.rev, initHash: init.hash,
    getFrame: () => frame.current, onUseCloud,
  })
  const [local, setLocal] = useState<GameState | null>(null)
  const [cloud, setCloud] = useState<GameState | null>(null)
  const [playing, setPlaying] = useState(false)

  // «Guardar y salir»: sube la partida a la nube y vuelve al menú de inicio
  async function salirAlMenu() {
    await sync.flush()
    setPlaying(false)
  }

  useEffect(() => {
    if (sync.status !== 'conflict') return
    setLocal(parseState(readMeta().raw))
    fetchCloud(uid).then((c) => setCloud(c ? c.state : null)).catch(() => setCloud(null))
  }, [sync.status, uid])

  return (
    <>
      {playing ? (
        <>
          <GameFrame ref={frame} onExit={() => void salirAlMenu()} />
          <SyncBadge status={sync.status} lastSaved={sync.lastSaved} onSave={() => void sync.flush()} onLogout={() => onLogout(sync.flush)} />
        </>
      ) : (
        <MainMenu cuenta={email} onContinue={() => setPlaying(true)} onLogout={() => onLogout(sync.flush)} />
      )}
      {sync.status === 'conflict' && local && cloud && (
        <ChoiceModal
          title="Conflicto de guardado"
          text="Tu partida cambió en otro dispositivo mientras jugabas aquí. ¿Cuál quieres conservar?"
          cloud={cloud}
          local={local}
          onCloud={sync.useCloud}
          onLocal={() => void sync.keepLocal()}
        />
      )}
    </>
  )
}
