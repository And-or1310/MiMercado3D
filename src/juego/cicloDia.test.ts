import { describe, expect, it } from 'vitest'
import { DURACION_NOCHE, esNoche, formatoHora, fraccionCiclo, minutosReloj, oscuridad } from './cicloDia'

const DIA = 240

describe('ciclo día/noche', () => {
  it('de día no hay oscuridad y la noche cerrada es 1', () => {
    expect(oscuridad(0, DIA)).toBe(0)
    expect(oscuridad(DIA * 0.5, DIA)).toBe(0)
    expect(oscuridad(DIA + 10, DIA)).toBe(1)
  })
  it('es continua (sin saltos) en el atardecer, el cierre y el amanecer', () => {
    let prev = oscuridad(0, DIA)
    for (let t = 0.5; t <= DIA + DURACION_NOCHE; t += 0.5) {
      const o = oscuridad(t, DIA)
      expect(Math.abs(o - prev), 't=' + t).toBeLessThan(0.12)
      prev = o
    }
    expect(oscuridad(DIA + DURACION_NOCHE, DIA)).toBe(0)
  })
  it('la noche oscura dura mucho más que los ~12 s de antes', () => {
    let seg = 0
    for (let t = DIA; t < DIA + DURACION_NOCHE; t += 1) if (oscuridad(t, DIA) > 0.9) seg++
    expect(seg).toBeGreaterThanOrEqual(60)
  })
  it('el reloj va de 8:00 AM a 8:00 PM de día y de 8:00 PM a 8:00 AM de noche', () => {
    expect(formatoHora(minutosReloj(0, DIA))).toBe('8:00 AM')
    expect(formatoHora(minutosReloj(DIA / 2, DIA))).toBe('2:00 PM')
    expect(formatoHora(minutosReloj(DIA, DIA))).toBe('8:00 PM')
    expect(formatoHora(minutosReloj(DIA + DURACION_NOCHE / 2, DIA))).toBe('2:00 AM')
    expect(formatoHora(minutosReloj(DIA + DURACION_NOCHE - 0.001, DIA))).toBe('7:50 AM')
  })
  it('esNoche y fracción del ciclo', () => {
    expect(esNoche(DIA - 1, DIA)).toBe(false)
    expect(esNoche(DIA, DIA)).toBe(true)
    expect(fraccionCiclo(0, DIA)).toBe(0)
    expect(fraccionCiclo(DIA + DURACION_NOCHE, DIA)).toBe(1)
  })
})
