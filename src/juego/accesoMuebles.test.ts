import { describe, expect, it } from 'vitest'
import { casillasAcceso, elegirCasilla } from './accesoMuebles'

const libre = () => true
describe('casillasAcceso', () => {
  it('mueble de una cara: la primera es el lado de su rotación', () => {
    expect(casillasAcceso(3, 3, { rot: 0 }, libre)[0]).toEqual([3, 4])
    expect(casillasAcceso(3, 3, { rot: 2 }, libre)[0]).toEqual([3, 2])
  })
  it('doble cara: devuelve los dos lados opuestos', () => {
    expect(casillasAcceso(3, 3, { rot: 0, dobleCara: true }, libre)).toEqual([[3, 4], [3, 2]])
    expect(casillasAcceso(3, 3, { rot: 1, dobleCara: true }, libre)).toEqual([[2, 3], [4, 3]])
  })
  it('doble cara con un lado bloqueado devuelve solo el libre', () => {
    const t = (x: number, y: number) => !(x === 3 && y === 2)
    expect(casillasAcceso(3, 3, { rot: 0, dobleCara: true }, t)).toEqual([[3, 4]])
  })
  it('doble cara con ambos lados bloqueados usa los costados', () => {
    const t2 = (x: number, y: number) => y === 3
    expect(casillasAcceso(3, 3, { rot: 0, dobleCara: true }, t2)).toEqual([[2, 3], [4, 3]])
  })
  it('sin acceso → vacío', () => expect(casillasAcceso(3, 3, { rot: 0 }, () => false)).toEqual([]))
})
describe('elegirCasilla', () => {
  const l: Array<[number, number]> = [[3, 4], [3, 2]]
  it('elige la más cercana', () => expect(elegirCasilla(l, { x: 3, y: 0 })).toEqual([3, 2]))
  it('prefiere la libre aunque esté más lejos', () =>
    expect(elegirCasilla(l, { x: 3, y: 0 }, new Set(['3,2']))).toEqual([3, 4]))
  it('si todas están ocupadas usa la más cercana', () =>
    expect(elegirCasilla(l, { x: 3, y: 0 }, new Set(['3,2', '3,4']))).toEqual([3, 2]))
  it('lista vacía → null', () => expect(elegirCasilla([], { x: 0, y: 0 })).toBeNull())
})
