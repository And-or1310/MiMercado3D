import { describe, expect, it } from 'vitest'
import { columnaPuertaDe, limitesLocal } from './limites'
import { paredesLocal, pisoLocal } from './geometriaLocal'

// Fórmulas del motor anterior (sw, sh con origen 1,1), copiadas literalmente de tienda.ts original.
function antiguo(sw: number, sh: number) {
  const d = Math.ceil(sw / 2), Zw = 2 * (sh + 1)
  return {
    atras: [2 * (sw + 2), 2, sw + 1, 0], izqFondo: [2, 4, 0, 1], izqFrente: [2, 2 * sh - 4, 0, sh + 5],
    derecha: [2, 2 * (sh + 2), 2 * (sw + 1), sh + 1],
    frenteIzq: [2 * d, 2, d - 1, Zw], frenteDer: [2 * (sw + 1 - d), 2, d + sw + 2, Zw],
  }
}
const tupla = (p: { ancho: number; fondo: number; cx: number; cz: number }) => [p.ancho, p.fondo, p.cx, p.cz]

describe('paredesLocal', () => {
  it('con origen (1,1) reproduce las medidas del motor anterior para todos los tamaños', () => {
    for (let sw = 8; sw <= 14; sw++) for (let sh = 6; sh <= 9; sh++) {
      const L = limitesLocal({ sw, sh }), p = paredesLocal(L, columnaPuertaDe(L)), a = antiguo(sw, sh)
      expect(tupla(p.atras), `${sw}x${sh} atras`).toEqual(a.atras)
      expect(tupla(p.izqFondo)).toEqual(a.izqFondo)
      expect(tupla(p.izqFrente)).toEqual(a.izqFrente)
      expect(tupla(p.derecha)).toEqual(a.derecha)
      expect(tupla(p.frenteIzq)).toEqual(a.frenteIzq)
      expect(tupla(p.frenteDer)).toEqual(a.frenteDer)
      expect(p.zFrente).toBe(2 * (sh + 1))
    }
  })
  it('piso y techo: centro y tamaño como antes', () => {
    const f = pisoLocal(limitesLocal({ sw: 8, sh: 6 }))
    expect(f).toEqual({ cx: 9, cz: 7, ancho: 16, fondo: 12 })
  })
  it('crecer hacia atrás mueve la pared del fondo y alarga las laterales, sin tocar el frente', () => {
    const a = paredesLocal(limitesLocal({ sw: 8, sh: 6 }), 4), b = paredesLocal(limitesLocal({ sw: 8, sh: 7, y0: 0 }), 4)
    expect(b.atras.cz).toBe(-2)
    expect(b.zFrente).toBe(a.zFrente)
    expect(b.derecha.fondo).toBe(a.derecha.fondo + 2)
    expect(b.izqFondo.fondo).toBe(a.izqFondo.fondo + 2)
    expect(tupla(b.frenteIzq)).toEqual(tupla(a.frenteIzq))
  })
  it('las paredes del frente y la puerta suman el ancho total del frente', () => {
    const L = limitesLocal({ sw: 11, sh: 6 }), p = paredesLocal(L, columnaPuertaDe(L))
    expect(p.frenteIzq.ancho + 2 + p.frenteDer.ancho).toBe(2 * (11 + 2))
  })
})
