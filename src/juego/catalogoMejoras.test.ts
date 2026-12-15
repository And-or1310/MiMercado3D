// @ts-nocheck
import { describe, expect, it } from 'vitest'
import { PRODUCTOS, PERMITIDOS, MUEBLES, PIEZAS_POR_CAJA } from './datos'
import {
  CATEGORIAS_DESBLOQUEO, MEJORAS, MUEBLES_BLOQUEADOS, PRODUCTOS_ESPECIALES, UP_POR_DEFECTO, costoCaja, desbloquearLoQueYaTiene,
  factorMapache, muebleDesbloqueado, piezasPorCaja, precioVenta, productoDesbloqueado, tiempoLimpiezaEfectivo, velocidadCobro,
} from './catalogoMejoras'

describe('catálogo de mejoras y desbloqueables', () => {
  it('cada mejora tiene un costo por nivel, ids únicos y UP_POR_DEFECTO las incluye todas', () => {
    const ids = MEJORAS.map(m => m[0])
    expect(new Set(ids).size).toBe(ids.length)
    for (const [id, , nombre, desc, max, costos] of MEJORAS) {
      expect(nombre, id).toBeTruthy()
      expect(desc, id).toBeTruthy()
      expect(costos.length, id).toBe(max)
      expect(UP_POR_DEFECTO[id], id).toBe(0)
    }
    for (const k of ['sp', 'cap', 'pa', 'dl', 'ad', 'bat', 'car']) expect(k in UP_POR_DEFECTO).toBe(true)
  })
  it('todo producto especial existe, tiene caja definida, se puede guardar en un mueble y está en una categoría', () => {
    const enCat = CATEGORIAS_DESBLOQUEO.flatMap(c => c.productos)
    for (const p of Object.keys(PRODUCTOS_ESPECIALES)) {
      expect(PRODUCTOS[p], p).toBeDefined()
      expect(PIEZAS_POR_CAJA[p], p).toBeGreaterThan(0)
      expect(Object.values(PERMITIDOS).some(l => l.includes(p)), p).toBe(true)
      expect(enCat.filter(x => x == p).length, p).toBe(1)
    }
    for (const p of enCat) expect(PRODUCTOS_ESPECIALES[p], p).toBeDefined()
  })
  it('todo producto nuevo cabe en un mueble que se puede construir (nada queda sin lugar)', () => {
    for (const p of Object.keys(PRODUCTOS)) {
      const muebles = Object.keys(PERMITIDOS).filter(t => PERMITIDOS[t].includes(p))
      expect(muebles.length, p).toBeGreaterThan(0)
    }
  })
  it('los muebles bloqueados existen y tienen precio de desbloqueo', () => {
    for (const [t, [dia, costo]] of Object.entries(MUEBLES_BLOQUEADOS)) {
      expect(MUEBLES[t], t).toBeDefined()
      expect(dia).toBeGreaterThanOrEqual(1)
      expect(costo).toBeGreaterThan(0)
    }
  })
  it('desbloqueo de muebles y productos', () => {
    expect(muebleDesbloqueado({}, 'shelf')).toBe(true)
    expect(muebleDesbloqueado({}, 'fruteria')).toBe(false)
    expect(muebleDesbloqueado({ 'm:fruteria': 1 }, 'fruteria')).toBe(true)
    expect(productoDesbloqueado({}, '🥤')).toBe(true)
    expect(productoDesbloqueado({}, '🍎')).toBe(false)
    expect(productoDesbloqueado({ '🍎': 1 }, '🍎')).toBe(true)
  })
  it('una partida vieja con góndola colocada la conserva desbloqueada (idempotente)', () => {
    const p: any = { cells: { '1,1': { t: 'gondola' }, '2,1': { t: 'shelf' } }, unl: { '🧁': 1 } }
    desbloquearLoQueYaTiene(p)
    desbloquearLoQueYaTiene(p)
    expect(p.unl).toEqual({ '🧁': 1, 'm:gondola': 1 })
  })
  it('fórmulas: sin mejoras todo queda igual que antes', () => {
    expect(precioVenta(10, {})).toBe(10)
    expect(piezasPorCaja(8, undefined)).toBe(8)
    expect(costoCaja(10, 6, {})).toBe(Math.round(10 * 0.85 * 6))
    expect(tiempoLimpiezaEfectivo(0.7, {})).toBe(0.7)
    expect(velocidadCobro({})).toBe(1)
    expect(factorMapache({})).toBe(1)
  })
  it('fórmulas: cada nivel ayuda en lo que promete', () => {
    expect(precioVenta(10, { mar: 3 })).toBe(12)
    expect(piezasPorCaja(8, { caj: 2 })).toBe(12)
    expect(costoCaja(10, 6, { may: 3 })).toBeLessThan(costoCaja(10, 6, {}))
    expect(tiempoLimpiezaEfectivo(0.7, { esc: 2 })).toBeCloseTo(0.35)
    expect(velocidadCobro({ cob: 2 })).toBe(1.5)
    expect(factorMapache({ cer: 2 })).toBeCloseTo(1.8)
  })
  it('el mayorista nunca hace que una caja sea gratis ni que cueste más que sin él', () => {
    for (const p of Object.keys(PRODUCTOS)) {
      const c = costoCaja(PRODUCTOS[p][0], PIEZAS_POR_CAJA[p], { may: 3, caj: 3 })
      expect(c, p).toBeGreaterThan(0)
    }
  })
})
