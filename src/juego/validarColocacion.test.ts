import { describe, expect, it } from 'vitest'
import { limitesLocal } from './limites'
import { validarColocacion, type EntradaColocacion } from './validarColocacion'

const base = (o: Partial<EntradaColocacion> = {}): EntradaColocacion => ({
  x: 3, y: 3, limites: limitesLocal({ sw: 8, sh: 6 }), columnaPuerta: 4,
  solido: true, esCaja: false, ocupada: false, enFila: false, jugador: { x: 1, y: 1 }, ...o,
})

describe('validarColocacion', () => {
  it('celda libre dentro del local → ok', () => expect(validarColocacion(base())).toEqual({ ok: true }))
  it('fuera del local', () => expect(validarColocacion(base({ x: 9 }))).toEqual({ ok: false, motivo: 'fuera' }))
  it('frente a la puerta (columna puerta, última fila)', () =>
    expect(validarColocacion(base({ x: 4, y: 6 }))).toEqual({ ok: false, motivo: 'puerta' }))
  it('mueble sólido en la fila de clientes → fila', () =>
    expect(validarColocacion(base({ enFila: true }))).toEqual({ ok: false, motivo: 'fila' }))
  it('un tapete (no sólido) sí puede ir en la fila', () =>
    expect(validarColocacion(base({ enFila: true, solido: false }))).toEqual({ ok: true }))
  it('la caja registradora sí puede ir donde se forma una fila', () =>
    expect(validarColocacion(base({ enFila: true, esCaja: true }))).toEqual({ ok: true }))
  it('celda ocupada', () => expect(validarColocacion(base({ ocupada: true }))).toEqual({ ok: false, motivo: 'ocupado' }))
  it('sobre el jugador (redondeado) solo bloquea si es sólido', () => {
    expect(validarColocacion(base({ jugador: { x: 3.2, y: 2.8 } }))).toEqual({ ok: false, motivo: 'jugador' })
    expect(validarColocacion(base({ jugador: { x: 3.2, y: 2.8 }, solido: false }))).toEqual({ ok: true })
  })
  it('sobre un cliente o empleado → persona', () =>
    expect(validarColocacion(base({ personas: new Set(['3,3']) }))).toEqual({ ok: false, motivo: 'persona' }))
})
