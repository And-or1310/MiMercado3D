import { describe, expect, it } from 'vitest'
import { columnaPuertaDe, dentroDeLimites, limitesLocal } from './limites'

describe('limitesLocal', () => {
  it('sin x0/y0 es el local de siempre (1..sw, 1..sh)', () => {
    expect(limitesLocal({ sw: 8, sh: 6 })).toEqual({ x0: 1, x1: 8, y0: 1, y1: 6 })
  })
  it('con origen desplazado crece hacia atrás conservando el frente', () => {
    expect(limitesLocal({ sw: 8, sh: 7, x0: 1, y0: 0 })).toEqual({ x0: 1, x1: 8, y0: 0, y1: 6 })
  })
  it('dentroDeLimites incluye bordes y excluye lo demás', () => {
    const l = limitesLocal({ sw: 8, sh: 6 })
    expect(dentroDeLimites(l, 1, 1)).toBe(true)
    expect(dentroDeLimites(l, 8, 6)).toBe(true)
    expect(dentroDeLimites(l, 0, 3)).toBe(false)
    expect(dentroDeLimites(l, 4, 7)).toBe(false)
  })
  it('columna de la puerta = ceil(sw/2) como en la versión anterior', () => {
    for (let sw = 8; sw <= 14; sw++) expect(columnaPuertaDe(limitesLocal({ sw, sh: 6 }))).toBe(Math.ceil(sw / 2))
  })
})
