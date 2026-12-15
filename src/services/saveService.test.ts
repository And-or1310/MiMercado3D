import { describe, it, expect } from 'vitest'
import { decideSync, isValidState, parseState, stateHash } from './saveService'
import type { CloudGame, LocalMeta } from '../types/game'

const st = (day = 3, m = 100) => ({ m, day, sw: 8, sh: 6, cells: {}, boxes: [], inv: {} })
const raw = (s = st()) => JSON.stringify(s)
const cloud = (rev = 5, s = st(9, 900)): CloudGame => ({ state: s, revision: rev, updated_at: '' })
const meta = (o: Partial<LocalMeta> = {}): LocalMeta => ({ raw: null, owner: null, rev: null, hash: null, ...o })

describe('validación', () => {
  it('acepta un estado válido y rechaza incompletos', () => {
    expect(isValidState(st())).toBe(true)
    expect(isValidState({ m: 1 })).toBe(false)
    expect(isValidState(null)).toBe(false)
    expect(parseState('{no json')).toBeNull()
    expect(parseState(JSON.stringify({ ...st(), day: 0 }))).toBeNull()
  })
  it('lote D: un guardado sin x0/y0 sigue siendo válido y uno con origen y local ampliado también', () => {
    expect(isValidState(st())).toBe(true)
    expect(isValidState({ ...st(), x0: 1, y0: 0, sh: 7 })).toBe(true)
    expect(parseState(JSON.stringify({ ...st(), x0: 1, y0: -1, sh: 8 }))).not.toBeNull()
  })
})

describe('decideSync', () => {
  it('sin nube y con partida legacy local → sube la local', () => {
    expect(decideSync({ uid: 'u', cloud: null, meta: meta({ raw: raw() }) }).kind).toBe('use-local')
  })
  it('sin nube y sin local → partida nueva', () => {
    expect(decideSync({ uid: 'u', cloud: null, meta: meta() }).kind).toBe('fresh')
  })
  it('sin nube y local de OTRO usuario → partida nueva (no se hereda)', () => {
    expect(decideSync({ uid: 'u', cloud: null, meta: meta({ raw: raw(), owner: 'otro' }) }).kind).toBe('fresh')
  })
  it('con nube y sin local → usa la nube', () => {
    expect(decideSync({ uid: 'u', cloud: cloud(), meta: meta() }).kind).toBe('use-cloud')
  })
  it('con nube y local de otro usuario → usa la nube', () => {
    expect(decideSync({ uid: 'u', cloud: cloud(), meta: meta({ raw: raw(), owner: 'otro' }) }).kind).toBe('use-cloud')
  })
  it('local legacy (sin dueño) y nube existente → pregunta', () => {
    expect(decideSync({ uid: 'u', cloud: cloud(), meta: meta({ raw: raw() }) })).toEqual({ kind: 'ask', reason: 'legacy' })
  })
  it('misma revisión → sigue con la local', () => {
    expect(decideSync({ uid: 'u', cloud: cloud(5), meta: meta({ raw: raw(), owner: 'u', rev: 5 }) }).kind).toBe('use-local')
  })
  it('la nube avanzó y local intacta → toma la nube', () => {
    const r = raw()
    expect(decideSync({ uid: 'u', cloud: cloud(6), meta: meta({ raw: r, owner: 'u', rev: 5, hash: stateHash(st()) }) }).kind).toBe('use-cloud')
  })
  it('la nube avanzó y local con cambios → conflicto', () => {
    expect(decideSync({ uid: 'u', cloud: cloud(6), meta: meta({ raw: raw(st(4, 50)), owner: 'u', rev: 5, hash: stateHash(st()) }) })).toEqual({ kind: 'ask', reason: 'conflict' })
  })
})
