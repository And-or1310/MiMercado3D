import { describe, expect, it } from 'vitest'
import { aplicarAmpliacion, costoAmpliacion, planificarAmpliacion, type EntradaAmpliar } from './ampliacion'
import { columnaPuertaDe, limitesLocal } from './limites'

const solido = (t: string) => t !== 'rug'
const base = (o: Partial<EntradaAmpliar> = {}): EntradaAmpliar => ({
  lado: 'derecha', sw: 8, sh: 6, cajas: [[6, 4]],
  celdas: { '1,1': { t: 'shelf' }, '8,2': { t: 'shelf' }, '6,4': { t: 'counter' }, '3,6': { t: 'bread' } },
  esSolido: solido, mover: true, ...o,
})

describe('costo', () => {
  it('mantiene la fórmula de siempre', () => {
    expect(costoAmpliacion(8, 6)).toBe(80)
    expect(costoAmpliacion(9, 6)).toBe(130)
    expect(costoAmpliacion(14, 9)).toBe(80 + 9 * 50)
  })
})

describe('planificarAmpliacion', () => {
  it('derecha: crece sw, franja en la columna nueva y mueve el mueble pegado a la pared', () => {
    const p = planificarAmpliacion(base())
    expect(p.ok).toBe(true)
    expect(p.nuevo.sw).toBe(9)
    expect(p.franja).toEqual({ x0: 9, x1: 9, y0: 1, y1: 6 })
    expect(p.movimientos).toEqual([{ de: '8,2', a: '9,2' }])
  })
  it('frente: mueve los pegados al frente, pero no el que está en la fila ni cajas', () => {
    const p = planificarAmpliacion(base({ lado: 'frente', celdas: { '3,6': { t: 'bread' }, '6,6': { t: 'shelf' }, '2,6': { t: 'rug' } } }))
    expect(p.ok).toBe(true)
    expect(p.nuevo.sh).toBe(7)
    expect(p.franja).toEqual({ x0: 1, x1: 8, y0: 7, y1: 7 })
    expect(p.movimientos.map(m => m.de).sort()).toEqual(['2,6', '3,6'])
    expect(p.noMovidos).toEqual(['6,6'])
  })
  it('no desplaza cajas registradoras pegadas a la pared', () => {
    const p = planificarAmpliacion(base({ celdas: { '8,3': { t: 'counter' } }, cajas: [[8, 3]] }))
    expect(p.movimientos).toEqual([])
    expect(p.noMovidos).toEqual(['8,3'])
  })
  it('sin la opción «mover», no se mueve nada', () => {
    expect(planificarAmpliacion(base({ mover: false })).movimientos).toEqual([])
  })
  it('izquierda está bloqueada por el almacén', () => {
    const p = planificarAmpliacion(base({ lado: 'izquierda' }))
    expect(p.ok).toBe(false)
    expect(p.motivo).toBe('El almacén está de ese lado')
  })
  it('atrás desactivado salvo que se habilite', () => {
    expect(planificarAmpliacion(base({ lado: 'atras' })).ok).toBe(false)
    const p = planificarAmpliacion(base({ lado: 'atras', habilitarAtras: true }))
    expect(p.ok).toBe(true)
    expect(p.nuevo).toEqual({ sw: 8, sh: 7, x0: 1, y0: 0 })
    expect(p.franja).toEqual({ x0: 1, x1: 8, y0: 0, y1: 0 })
    expect(p.movimientos).toEqual([{ de: '1,1', a: '1,0' }])
  })
  it('respeta los máximos 14×9', () => {
    expect(planificarAmpliacion(base({ sw: 14 })).ok).toBe(false)
    expect(planificarAmpliacion(base({ lado: 'frente', sh: 9 })).ok).toBe(false)
  })
  it('un mueble que taparía la nueva puerta bloquea la ampliación a la derecha', () => {
    // sw 8→9 mueve la puerta de la columna 4 a la 5; un mueble en (5,6) la taparía
    const p = planificarAmpliacion(base({ celdas: { '5,6': { t: 'shelf' } } }))
    expect(p.ok).toBe(false)
    expect(p.motivo).toMatch(/puerta/)
  })
  it('ampliar al frente conserva la puerta y su pasillo libres', () => {
    const p = planificarAmpliacion(base({ lado: 'frente', celdas: { '4,5': { t: 'shelf' } } }))
    expect(p.ok).toBe(true)
  })
})

describe('aplicarAmpliacion', () => {
  it('actualiza tamaño, origen y celdas movidas sin perder datos', () => {
    const cells: Record<string, any> = { '8,2': { t: 'shelf', it: [{ p: '🍪', n: 5 }], rot: 1 }, '1,1': { t: 'shelf' } }
    const p = { sw: 8, sh: 6, cells } as any
    aplicarAmpliacion(p, planificarAmpliacion(base({ celdas: cells })))
    expect(p.sw).toBe(9)
    expect(p.cells['9,2']).toEqual({ t: 'shelf', it: [{ p: '🍪', n: 5 }], rot: 1 })
    expect(p.cells['8,2']).toBeUndefined()
    expect(p.cells['1,1']).toBeDefined()
  })
  it('después de ampliar en cada lado, ningún mueble sólido queda fuera del local ni en la puerta', () => {
    for (const lado of ['derecha', 'frente', 'atras'] as const) {
      const cells: Record<string, any> = {}
      for (let x = 1; x <= 8; x++) { cells[x + ',1'] = { t: 'shelf' }; cells[x + ',2'] = { t: 'fridge' } }
      for (let y = 1; y <= 6; y++) cells['1,' + y] = { t: 'shelf' }
      cells['8,6'] = { t: 'shelf' }; cells['8,5'] = { t: 'shelf' }; cells['6,4'] = { t: 'counter' }
      const p: any = { sw: 8, sh: 6, cells }
      const plan = planificarAmpliacion({ lado, sw: 8, sh: 6, cajas: [[6, 4]], celdas: cells, esSolido: solido, mover: true, habilitarAtras: true })
      expect(plan.ok).toBe(true)
      aplicarAmpliacion(p, plan)
      const L = limitesLocal(p), d = columnaPuertaDe(L)
      for (const k of Object.keys(p.cells)) {
        const [x, y] = k.split(',').map(Number)
        expect(x >= L.x0 && x <= L.x1 && y >= L.y0 && y <= L.y1).toBe(true)
        expect(!(x === d && y === L.y1)).toBe(true)
      }
    }
  })
})
