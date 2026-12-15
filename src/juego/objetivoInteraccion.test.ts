import { describe, expect, it } from 'vitest'
import { AJUSTES_INTERACCION, accionBloqueada, resolverObjetivo, type EstadoInteraccion } from './objetivoInteraccion'

// Jugador en (5,5) mirando hacia +x.
const base = (): EstadoInteraccion => ({
  px: 5, py: 5, f: [1, 0], mapache: null, basuras: [], llevandoCaja: false,
  cajasPiso: [], estantesAlmacen: [], puedeCargarMas: true,
  muelle: { x: 50, y: 50 }, ranuraMuelleLibre: true, muebles: [], cajas: [],
})

describe('resolverObjetivo', () => {
  it('mapache a 2.5 de frente → golpear (aunque haya estante delante)', () => {
    const e = { ...base(), mapache: { x: 7.5, y: 5 }, muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'mapache' })
  })
  it('mapache a 2.5 FUERA del cono → «Mírala de frente», nunca acomodar estante', () => {
    const e = { ...base(), mapache: { x: 5, y: 7.5 }, muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'mapacheFuera' })
  })
  it('mapache lejos (> radio) no bloquea el resto', () => {
    const e = { ...base(), mapache: { x: 5 + AJUSTES_INTERACCION.mapache.radio + 1, y: 5 }, muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'shelf', k: '6,5' })
  })
  it('basura DETRÁS no se activa; con estante delante se acomoda el estante', () => {
    const e = { ...base(), basuras: ['4,5'], muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'shelf', k: '6,5' })
  })
  it('basura delante y cerca → limpiar', () => {
    const e = { ...base(), basuras: ['6,5'], muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'mess', k: '6,5' })
  })
  it('basura de frente pero fuera del radio no se activa', () => {
    const e = { ...base(), basuras: ['7,5'] }
    expect(resolverObjetivo(e)).toBeNull()
  })
  it('estante delante → acomodar; estante detrás → nada', () => {
    expect(resolverObjetivo({ ...base(), muebles: ['6,5'] })).toEqual({ t: 'shelf', k: '6,5' })
    expect(resolverObjetivo({ ...base(), muebles: ['4,5'] })).toBeNull()
  })
  it('caja registradora exige mirarla', () => {
    expect(resolverObjetivo({ ...base(), cajas: [{ x: 6, y: 5 }] })).toEqual({ t: 'caja' })
    expect(resolverObjetivo({ ...base(), cajas: [{ x: 4, y: 5 }] })).toBeNull()
  })
  it('cargando una caja: estante libre del almacén tiene prioridad sobre muebles', () => {
    const e = { ...base(), llevandoCaja: true, estantesAlmacen: [{ x: 6, y: 5, indice: 2, nivelLibre: 1 }], muebles: ['6,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'rack', r: 2, lv: 1 })
  })
  it('caja de producto delante → box', () => {
    const ref = { p: '🥤' }
    const e = { ...base(), cajasPiso: [{ x: 6, y: 5, enMuelle: false, ref }] }
    expect(resolverObjetivo(e)).toEqual({ t: 'box', b: ref })
  })
  it('muelle: solo cerca y con ranura libre', () => {
    const e = { ...base(), llevandoCaja: true, muelle: { x: 6, y: 5 } }
    expect(resolverObjetivo(e)).toEqual({ t: 'dockput' })
    expect(resolverObjetivo({ ...e, ranuraMuelleLibre: false })).toBeNull()
  })
})

// Escena de la caja: caja en (6,4); el operador se para detrás (y = 3) y mira hacia +y (hacia la fila de clientes).
describe('caja registradora junto a otros muebles (cobrar siempre debe funcionar)', () => {
  const op = (extra = {}): EstadoInteraccion => ({
    ...base(), px: 6, py: 3, f: [0, 1], cajas: [{ x: 6, y: 4 }], ...extra,
  })
  it('refri pegado a la caja (al lado, en diagonal) NO le gana a la caja que miras de frente', () => {
    for (const refri of ['5,4', '7,4']) {
      expect(resolverObjetivo(op({ muebles: [refri] }))).toEqual({ t: 'caja' })
    }
  })
  it('refris a ambos lados de la caja: se puede abrir la computadora', () => {
    expect(resolverObjetivo(op({ muebles: ['5,4', '7,4', '5,3', '7,3'] }))).toEqual({ t: 'caja' })
  })
  it('si miras el refri de lado, se acomoda el refri (no la caja)', () => {
    expect(resolverObjetivo(op({ f: [1, 0], muebles: ['7,3'] }))).toEqual({ t: 'shelf', k: '7,3' })
    expect(resolverObjetivo(op({ f: [-1, 0], muebles: ['5,3'] }))).toEqual({ t: 'shelf', k: '5,3' })
  })
  it('con un cliente esperando, la caja gana aunque el refri esté un poco más alineado', () => {
    // mirando entre la caja y el refri (6,4)-(7,4): el refri queda mejor alineado
    const f: [number, number] = [0.6, 0.8]
    const sin = resolverObjetivo(op({ f, muebles: ['7,4'] }))
    const con = resolverObjetivo(op({ f, muebles: ['7,4'], clienteEsperando: true }))
    expect(sin).toEqual({ t: 'shelf', k: '7,4' })
    expect(con).toEqual({ t: 'caja' })
  })
  it('refri delante y pegado a ti tapa a la caja que está detrás de él', () => {
    expect(resolverObjetivo({ ...base(), px: 6, py: 2, f: [0, 1], muebles: ['6,3'], cajas: [{ x: 6, y: 4 }] })).toEqual({ t: 'shelf', k: '6,3' })
  })
  it('basura al lado no impide usar la caja que miras', () => {
    expect(resolverObjetivo(op({ basuras: ['7,3'] }))).toEqual({ t: 'caja' })
  })
  it('caja a 2 casillas de frente (jugador un paso atrás) sigue activándose', () => {
    expect(resolverObjetivo({ ...base(), px: 6, py: 2.2, f: [0, 1], cajas: [{ x: 6, y: 4 }] })).toEqual({ t: 'caja' })
  })
})

describe('radios reducidos', () => {
  it('estante a más de 1.9 casillas ya no se activa', () => {
    expect(resolverObjetivo({ ...base(), muebles: ['7,5'] })).toBeNull()
    expect(resolverObjetivo({ ...base(), muebles: ['6.8,5'] })).toEqual({ t: 'shelf', k: '6.8,5' })
  })
  it('entre dos estantes gana el que miras, no el más cercano de lado', () => {
    const e = { ...base(), px: 5, py: 5, f: [1, 0] as [number, number], muebles: ['5,6', '6.5,5'] }
    expect(resolverObjetivo(e)).toEqual({ t: 'shelf', k: '6.5,5' })
  })
})

describe('bloqueo tras acción mantenida', () => {
  it('ignora eventos dentro de la ventana y los permite después', () => {
    const hasta = 1000 + AJUSTES_INTERACCION.bloqueoTrasAccionMs
    expect(accionBloqueada(1100, hasta)).toBe(true)
    expect(accionBloqueada(hasta + 1, hasta)).toBe(false)
  })
})
