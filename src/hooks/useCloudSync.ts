import { useCallback, useEffect, useRef, useState } from 'react'
import { LS_STATE, createCloud, fetchCloud, parseState, pushOnExit, stateHash, updateCloud, writeMeta } from '../services/saveService'

export type SyncStatus = 'saved' | 'saving' | 'offline' | 'conflict'
const PUSH_MS = 30_000 // máximo una escritura cada 30 s
const TICK_MS = 4_000

interface Opts {
  uid: string
  token: string
  initRev: number | null
  initHash: string
  getFrame: () => HTMLIFrameElement | null
  onUseCloud: () => void
}

/** Sincroniza la partida local (localStorage "mm6", que el juego escribe solo) con Supabase. */
export function useCloudSync(opts: Opts) {
  const [status, setStatus] = useState<SyncStatus>('saved')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const op = useRef(opts)
  op.current = opts
  const rev = useRef(opts.initRev)
  const hash = useRef(opts.initHash)
  const last = useRef(0)
  const busy = useRef(false)
  const blocked = useRef(false)

  const frameSave = useCallback(() => {
    try { (op.current.getFrame()?.contentWindow as unknown as { MM?: { save?: () => void } })?.MM?.save?.() } catch { /* ignorar */ }
  }, [])

  const push = useCallback(async (force = false): Promise<void> => {
    if (busy.current || blocked.current) return
    if (!force && Date.now() - last.current < PUSH_MS) return
    const st = parseState(localStorage.getItem(LS_STATE))
    if (!st) return // nunca subimos datos incompletos
    const h = stateHash(st)
    if (h === hash.current) return // sin cambios
    if (!navigator.onLine) { setStatus('offline'); return }
    busy.current = true
    last.current = Date.now()
    setStatus('saving')
    try {
      const { uid } = op.current
      const r = rev.current === null ? await createCloud(uid, st) : await updateCloud(uid, st, rev.current)
      if (r === 'conflict') { blocked.current = true; setStatus('conflict') }
      else { rev.current = r; hash.current = h; writeMeta(uid, r, h); setLastSaved(new Date()); setStatus('saved') }
    } catch { setStatus('offline') }
    finally { busy.current = false }
  }, [])

  useEffect(() => {
    const id = setInterval(() => { void push() }, TICK_MS)
    const onVis = () => { if (document.hidden) { frameSave(); void push(true) } }
    const onHide = () => {
      frameSave()
      const st = parseState(localStorage.getItem(LS_STATE))
      if (st && rev.current !== null && !blocked.current && stateHash(st) !== hash.current) pushOnExit(op.current.token, op.current.uid, rev.current, st)
    }
    const onOnline = () => { void push(true) }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', onHide)
    window.addEventListener('online', onOnline)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', onHide)
      window.removeEventListener('online', onOnline)
    }
  }, [push, frameSave])

  /** Fuerza un guardado; devuelve true si no queda nada pendiente. */
  const flush = useCallback(async () => {
    frameSave()
    await push(true)
    const st = parseState(localStorage.getItem(LS_STATE))
    return !st || stateHash(st) === hash.current
  }, [push, frameSave])

  /** Conflicto: conservar lo de este dispositivo y sobrescribir la nube. */
  const keepLocal = useCallback(async () => {
    try {
      const c = await fetchCloud(op.current.uid)
      rev.current = c ? c.revision : null
      hash.current = ''
      blocked.current = false
      await push(true)
    } catch { setStatus('offline') }
  }, [push])

  return { status, lastSaved, flush, keepLocal, useCloud: () => op.current.onUseCloud() }
}
