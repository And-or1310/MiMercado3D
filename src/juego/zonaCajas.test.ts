import { describe, expect, it } from 'vitest'
import { limitesLocal } from './limites'
import { celdaEnFila, celdasFilaDeCaja, celdasZonaCajas, esFilaClientes } from './zonaCajas'

const L = limitesLocal({ sw: 8, sh: 6 })
const ctx = { columnaPuerta: 4, limites: L, cajas: [[6, 4]] as Array<[number, number]> }

describe('zona de cajas', () => {
  it('la fila crece hacia +y desde la caja', () => {
    expect(esFilaClientes(6, 5, ctx)).toBe(true)
    expect(esFilaClientes(6, 6, ctx)).toBe(true)
    expect(esFilaClientes(6, 4, ctx)).toBe(false) // la caja misma
    expect(esFilaClientes(6, 3, ctx)).toBe(false) // detrás del mostrador
    expect(esFilaClientes(5, 5, ctx)).toBe(false) // otra columna
  })
  it('la entrada de la puerta cuenta como fila', () => {
    expect(esFilaClientes(4, 5, ctx)).toBe(true)
    expect(esFilaClientes(4, 6, ctx)).toBe(true)
    expect(esFilaClientes(4, 4, ctx)).toBe(false)
  })
  it('celdasFilaDeCaja respeta el frente del local', () => {
    expect(celdasFilaDeCaja(6, 4, L)).toEqual([[6, 5], [6, 6]])
    expect(celdasFilaDeCaja(6, 6, L)).toEqual([])
  })
  it('celdasZonaCajas no repite celdas y coincide con esFilaClientes', () => {
    const z = celdasZonaCajas(ctx)
    expect(new Set(z.map(c => c.join(','))).size).toBe(z.length)
    for (let x = L.x0; x <= L.x1; x++) for (let y = L.y0; y <= L.y1; y++) {
      expect(z.some(c => c[0] === x && c[1] === y)).toBe(esFilaClientes(x, y, ctx))
    }
  })
  it('con dos cajas hay dos filas', () => {
    const z = celdasZonaCajas({ ...ctx, cajas: [[6, 4], [2, 3]] })
    expect(z.some(c => c[0] === 2 && c[1] === 6)).toBe(true)
  })
})

describe('celdaEnFila (la fila se dobla hacia los lados)', () => {
  const libre = () => true
  it('los primeros clientes usan la columna de la caja', () => {
    expect(celdaEnFila(6, 4, 0, L, libre)).toEqual([6, 5])
    expect(celdaEnFila(6, 4, 1, L, libre)).toEqual([6, 6])
  })
  it('los sobrantes no se encíman: cada índice (hasta 5) tiene una casilla distinta', () => {
    const celdas = [0, 1, 2, 3, 4].map(i => celdaEnFila(6, 4, i, L, libre).join(','))
    expect(new Set(celdas).size).toBe(5)
  })
  it('respeta muebles: no usa casillas ocupadas ni fuera del local', () => {
    const ocupadas = new Set(['7,5', '5,5', '7,6'])
    const lib = (x: number, y: number) => !ocupadas.has(x + ',' + y)
    const celdas = [0, 1, 2, 3, 4].map(i => celdaEnFila(6, 4, i, L, lib))
    for (const [x, y] of celdas) {
      expect(ocupadas.has(x + ',' + y)).toBe(false)
      expect(x >= L.x0 && x <= L.x1 && y >= L.y0 && y <= L.y1).toBe(true)
    }
  })
  it('sin ninguna casilla libre devuelve una casilla válida (no truena)', () => {
    expect(celdaEnFila(6, 4, 3, L, () => false)).toEqual([6, 5])
  })
})
