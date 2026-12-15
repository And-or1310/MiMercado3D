// @ts-nocheck
import { describe, it, expect } from 'vitest'
import { PRODUCTOS, MUEBLES, PERMITIDOS, PIEZAS_POR_CAJA, CAPACIDAD, CAPACIDAD_BASE, RANURAS, COLORES_PISO, COLORES_PARED, partidaNueva, esMuebleDeProductos, esMuebleFrio, esDobleCara, totalPiezas } from './datos'
import { migrarPartida } from './migracion'
import { limitesLocal } from './limites'
import { UP_POR_DEFECTO } from './catalogoMejoras'

// Reglas que los datos del juego nunca deben romper (evitan bugs al agregar productos o muebles).
describe('datos del juego', () => {
  it('todo producto tiene costo y precio positivos, y se vende con ganancia', () => {
    for (const [emoji, [costo, precio, nombre]] of Object.entries(PRODUCTOS) as any) {
      expect(nombre, emoji).toBeTruthy()
      expect(costo, emoji).toBeGreaterThan(0)
      expect(precio, emoji).toBeGreaterThan(costo)
    }
  })
  it('todo producto viene en cajas de un tamaño definido', () => {
    for (const p of Object.keys(PRODUCTOS)) expect(PIEZAS_POR_CAJA[p], p).toBeGreaterThan(0)
  })
  it('los productos permitidos en cada mueble existen', () => {
    for (const [mueble, lista] of Object.entries(PERMITIDOS) as any)
      for (const p of lista) expect(PRODUCTOS[p], `${mueble} → ${p}`).toBeDefined()
  })
  it('todo mueble que guarda productos tiene capacidad y ranuras', () => {
    for (const mueble of Object.keys(PERMITIDOS)) {
      expect(CAPACIDAD[mueble], mueble).toBeGreaterThan(0)
      expect(RANURAS[mueble], mueble).toBeGreaterThan(0)
    }
  })
  it('todo mueble tiene nombre y precio no negativo', () => {
    for (const [k, m] of Object.entries(MUEBLES) as any) {
      expect(m[3], k).toBeTruthy()
      expect(m[1], k).toBeGreaterThanOrEqual(0)
    }
  })
  it('hay el mismo número de colores de piso y de pared', () => {
    expect(COLORES_PISO.length).toBe(COLORES_PARED.length)
  })
  it('la partida nueva es válida y no comparte referencias entre llamadas', () => {
    const a = partidaNueva(), b = partidaNueva()
    expect(a.m).toBeGreaterThan(0)
    expect(Number.isFinite(a.m)).toBe(true)
    a.cells['x'] = 1
    expect(b.cells['x']).toBeUndefined()
  })
  it('muebles de doble cara: datos pedidos (góndola y refri isla)', () => {
    expect(MUEBLES.gondola[1]).toBe(90)
    expect(MUEBLES.islaRefri[1]).toBe(170)
    expect(PERMITIDOS.gondola).toEqual(PERMITIDOS.shelf)
    expect(PERMITIDOS.islaRefri).toEqual(PERMITIDOS.fridge)
    for (const t of ['gondola', 'islaRefri']) {
      expect(CAPACIDAD[t]).toBe(24)
      expect(RANURAS[t]).toBe(4)
      expect(CAPACIDAD_BASE[t]).toBe(24)
    }
  })
  it('helpers por tipo de mueble', () => {
    for (const t of ['shelf', 'bread', 'fridge', 'gondola', 'islaRefri']) expect(esMuebleDeProductos(t), t).toBe(true)
    for (const t of ['counter', 'trash', 'rug', 'seat']) expect(esMuebleDeProductos(t), t).toBe(false)
    expect(esMuebleFrio('fridge')).toBe(true)
    expect(esMuebleFrio('islaRefri')).toBe(true)
    expect(esMuebleFrio('shelf')).toBe(false)
    expect(esDobleCara('gondola')).toBe(true)
    expect(esDobleCara('shelf')).toBe(false)
  })
  it('conteo de piezas y capacidad de una góndola', () => {
    const g = { t: 'gondola', it: [{ p: '🍪', n: 10 }, { p: '🍫', n: 14 }] }
    expect(totalPiezas(g)).toBe(CAPACIDAD.gondola)
  })
})

describe('contenido nuevo (frutas, verduras, panes, muebles)', () => {
  it('frutería: guarda frutas y verduras y tiene datos completos', () => {
    expect(PERMITIDOS.fruteria).toEqual(['🍎', '🍌', '🍇', '🍊', '🥕', '🍅', '🥬', '🌽'])
    expect(CAPACIDAD.fruteria).toBe(20)
    expect(RANURAS.fruteria).toBe(4)
    expect(CAPACIDAD_BASE.fruteria).toBe(20)
    expect(esMuebleDeProductos('fruteria')).toBe(true)
    expect(esMuebleFrio('fruteria')).toBe(false)
  })
  it('la panadería admite más panes y el refri admite queso y huevo', () => {
    for (const p of ['🥐', '🍩', '🥨']) expect(PERMITIDOS.bread).toContain(p)
    for (const p of ['🧀', '🥚']) { expect(PERMITIDOS.fridge).toContain(p); expect(PERMITIDOS.islaRefri).toContain(p) }
  })
  it('migración: partida con góndola colocada la deja desbloqueada; una sin góndola no', () => {
    const con = migrarPartida({ m: 1, day: 1, sw: 8, sh: 6, cells: { '1,1': { t: 'gondola' } } }) as any
    expect(con.unl['m:gondola']).toBe(1)
    const sin = migrarPartida({ m: 1, day: 1, sw: 8, sh: 6, cells: { '1,1': { t: 'shelf' } } }) as any
    expect(sin.unl['m:gondola']).toBeUndefined()
  })
})

describe('migración de partidas guardadas', () => {
  const guardadoViejo = () => ({
    m: 300, day: 4, t: 10, gt: 900, rep: 3.5, sw: 9, sh: 7, floor: 1, wall: 2, cash: 2, clean: 1, mess: {}, px: 4, py: 6,
    open: true, today: 0, tips: 5, inv: { '🥤': 3 }, boxes: [], name: 'Viejo', orders: [],
    cells: {
      '1,1': { t: 'shelf', p: '🍪', n: 7 },
      '2,1': { t: 'plant' },
      '6,4': { t: 'counter', rot: 2 },
    },
  })
  it('un guardado anterior carga con todos los campos nuevos y sin perder los existentes', () => {
    const v = guardadoViejo() as any
    const p = migrarPartida(v)
    expect(p.day).toBe(4)
    expect(p.name).toBe('Viejo')
    expect(p.sw).toBe(9)
    expect(p.up).toEqual(UP_POR_DEFECTO)
    expect(p.unl).toEqual({})
    expect(p.staff).toEqual({})
    expect(p.cells['1,1']).toEqual({ t: 'shelf', it: [{ p: '🍪', n: 7 }] })
    expect(p.cells['2,1'].t).toBe('flower')
    expect(p.cells['6,4'].rot).toBe(0)
    expect(p.m).toBe(300 + 2 * 70 + 1 * 60)
  })
  it('lote D: un guardado viejo NO recibe x0/y0 (carga idéntico) y limitesLocal asume 1,1', () => {
    const p = migrarPartida(guardadoViejo()) as any
    expect('x0' in p).toBe(false)
    expect('y0' in p).toBe(false)
    expect(limitesLocal(p)).toEqual({ x0: 1, x1: 9, y0: 1, y1: 7 })
  })
  it('lote D: la partida nueva trae origen 1,1', () => {
    const n = partidaNueva() as any
    expect([n.x0, n.y0]).toEqual([1, 1])
  })
  it('migrar dos veces da lo mismo (idempotente)', () => {
    const a = migrarPartida(guardadoViejo()), b = migrarPartida(JSON.parse(JSON.stringify(a)))
    expect(b).toEqual(a)
  })
  it('una partida nueva no cambia al migrar', () => {
    const n = partidaNueva() as any
    n.up = { sp: 0, cap: 0, pa: 0, dl: 0, ad: 0, bat: 0, car: 0 }
    const copia = JSON.parse(JSON.stringify(n))
    expect(migrarPartida(n)).toEqual({ ...copia, up: UP_POR_DEFECTO, unl: {}, staff: {}, wg: 0, errs: 0 })
  })
})
