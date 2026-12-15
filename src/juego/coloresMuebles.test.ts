import { describe, expect, it } from 'vitest'
import { COLORES_MUEBLE, MUEBLES_COLOREABLES, colorDe, esColoreable, indiceColorValido, oscurecer } from './coloresMuebles'

describe('colores de muebles', () => {
  it('el índice 0 es «Original» (sin color) y los demás tienen color y nombre únicos', () => {
    expect(COLORES_MUEBLE[0].hex).toBeNull()
    const nombres = new Set(COLORES_MUEBLE.map(c => c.nombre))
    expect(nombres.size).toBe(COLORES_MUEBLE.length)
    for (const c of COLORES_MUEBLE.slice(1)) expect(typeof c.hex).toBe('number')
  })
  it('un mueble sin col, con col 0 o con basura conserva su aspecto', () => {
    expect(colorDe({})).toBeNull()
    expect(colorDe({ col: 0 })).toBeNull()
    expect(colorDe({ col: 99 })).toBeNull()
    expect(colorDe({ col: 'x' })).toBeNull()
    expect(colorDe(null)).toBeNull()
    expect(indiceColorValido(1.5)).toBe(false)
  })
  it('un col válido devuelve su hex', () => {
    expect(colorDe({ col: 7 })).toBe(COLORES_MUEBLE[7].hex)
  })
  it('qué muebles se pueden pintar', () => {
    for (const t of ['shelf', 'fridge', 'counter', 'fruteria']) expect(esColoreable(t)).toBe(true)
    for (const t of ['rug', 'flower', 'led']) expect(esColoreable(t)).toBe(false)
    expect(MUEBLES_COLOREABLES.length).toBeGreaterThan(5)
  })
  it('oscurecer/aclarar respeta canales y topes', () => {
    expect(oscurecer(0xff8040, 0.5)).toBe(0x804020)
    expect(oscurecer(0x808080, 10)).toBe(0xffffff)
    expect(oscurecer(0x123456, 0)).toBe(0)
  })
})
