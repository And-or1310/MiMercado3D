/** Estado serializable del juego (lo que el juego original guarda en localStorage "mm6"). Solo datos, nunca objetos 3D. */
export interface GameState {
  m: number
  day: number
  sw: number
  sh: number
  cells: Record<string, unknown>
  name?: string
  [k: string]: unknown
}

export interface CloudGame {
  state: GameState
  revision: number
  updated_at: string
}

export interface LocalMeta {
  raw: string | null
  owner: string | null
  rev: number | null
  hash: string | null
}

export type SyncPlan =
  | { kind: 'use-local' }
  | { kind: 'use-cloud' }
  | { kind: 'fresh' }
  | { kind: 'ask'; reason: 'legacy' | 'conflict' }
