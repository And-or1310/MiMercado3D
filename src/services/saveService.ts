import { supabase } from './supabase'
import { canon, hashStr } from '../utils/hash'
import type { CloudGame, GameState, LocalMeta, SyncPlan } from '../types/game'

export const LS_STATE = 'mm6' // clave original del juego (compatibilidad con partidas existentes)
export const LS_OWNER = 'mm6_owner'
export const LS_REV = 'mm6_rev'
export const LS_HASH = 'mm6_hash'
export const SCHEMA_VERSION = 1

// ---------- validación ----------
export function isValidState(s: unknown): s is GameState {
  const o = s as Record<string, unknown> | null
  return (
    !!o && typeof o === 'object' &&
    Number.isFinite(o.m) && Number.isInteger(o.day) && (o.day as number) >= 1 &&
    Number.isFinite(o.sw) && Number.isFinite(o.sh) &&
    !!o.cells && typeof o.cells === 'object'
  )
}

export function parseState(raw: string | null): GameState | null {
  if (!raw) return null
  try {
    const s = JSON.parse(raw)
    return isValidState(s) ? s : null
  } catch {
    return null
  }
}

export const stateHash = (s: GameState) => hashStr(canon(s))
export const summary = (s: GameState) => `${s.name ?? 'Mi Mercadito'} · Día ${s.day} · $${Math.round(s.m)}`

// ---------- almacenamiento local ----------
export function readMeta(): LocalMeta {
  const num = (k: string) => {
    const v = localStorage.getItem(k)
    return v === null || v === '' ? null : Number(v)
  }
  return {
    raw: localStorage.getItem(LS_STATE),
    owner: localStorage.getItem(LS_OWNER),
    rev: num(LS_REV),
    hash: localStorage.getItem(LS_HASH),
  }
}

export function writeMeta(uid: string, rev: number | null, hash: string) {
  localStorage.setItem(LS_OWNER, uid)
  if (rev !== null) localStorage.setItem(LS_REV, String(rev))
  localStorage.setItem(LS_HASH, hash)
}

export function adoptCloud(uid: string, c: CloudGame) {
  localStorage.setItem(LS_STATE, JSON.stringify(c.state))
  writeMeta(uid, c.revision, stateHash(c.state))
}

export function clearLocal() {
  ;[LS_STATE, LS_OWNER, LS_REV, LS_HASH].forEach((k) => localStorage.removeItem(k))
}

// ---------- decisión al iniciar sesión (función pura, con tests) ----------
export function decideSync(i: { uid: string; cloud: CloudGame | null; meta: LocalMeta }): SyncPlan {
  const { uid, cloud, meta } = i
  const local = parseState(meta.raw)
  const mine = !!local && (meta.owner === uid || meta.owner === null)
  if (!cloud) return mine ? { kind: 'use-local' } : { kind: 'fresh' }
  if (!local || (meta.owner !== null && meta.owner !== uid)) return { kind: 'use-cloud' }
  if (meta.owner === null) return { kind: 'ask', reason: 'legacy' } // partida local anterior a las cuentas
  if (meta.rev === cloud.revision) return { kind: 'use-local' }
  // La nube avanzó desde otro dispositivo
  if (meta.hash && meta.hash === stateHash(local)) return { kind: 'use-cloud' } // local sin cambios propios
  return { kind: 'ask', reason: 'conflict' }
}

// ---------- nube ----------
export async function fetchCloud(uid: string): Promise<CloudGame | null> {
  const { data, error } = await supabase!.from('games').select('state,revision,updated_at').eq('user_id', uid).maybeSingle()
  if (error) throw error
  return (data as CloudGame | null) ?? null
}

export async function createCloud(uid: string, state: GameState): Promise<number | 'conflict'> {
  const { data, error } = await supabase!
    .from('games').insert({ user_id: uid, state, schema_version: SCHEMA_VERSION }).select('revision').single()
  if (error) {
    if (error.code === '23505') return 'conflict'
    throw error
  }
  return data.revision as number
}

export async function updateCloud(uid: string, state: GameState, rev: number): Promise<number | 'conflict'> {
  const { data, error } = await supabase!
    .from('games').update({ state, schema_version: SCHEMA_VERSION })
    .eq('user_id', uid).eq('revision', rev).select('revision')
  if (error) throw error
  if (!data || data.length === 0) return 'conflict'
  return data[0].revision as number
}

/** Guardado de último momento al cerrar la pestaña (fetch con keepalive; mejor esfuerzo). */
export function pushOnExit(token: string, uid: string, rev: number, state: GameState) {
  const url = import.meta.env.VITE_SUPABASE_URL
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !anon) return
  fetch(`${url}/rest/v1/games?user_id=eq.${uid}&revision=eq.${rev}`, {
    method: 'PATCH',
    keepalive: true,
    headers: { apikey: anon, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ state, schema_version: SCHEMA_VERSION }),
  }).catch(() => {})
}
