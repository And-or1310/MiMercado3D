/**
 * Ciclo día/noche — lógica PURA (sin DOM ni THREE).
 * Un «día» completo dura `dia + noche` segundos de juego:
 *   t = 0 … dia            → el mercado trabaja (8:00 AM → 8:00 PM). Atardece desde ~72 % hasta ~97 %.
 *   t = dia … dia + noche  → NOCHE (8:00 PM → 8:00 AM): oscuro, sin clientes; se puede surtir, limpiar y construir.
 * Al terminar la noche amanece y empieza el día siguiente (t vuelve a 0).
 * Antes la «noche» eran ~12 s de oscuridad total; ahora dura DURACION_NOCHE segundos.
 */
export const DURACION_NOCHE = 110

/** ¿Estamos en la fase de noche (después del cierre)? */
export const esNoche = (t: number, dia: number) => t >= dia

/** Oscuridad 0 (pleno día) … 1 (noche cerrada). Continua: no da saltos al amanecer ni al anochecer. */
export function oscuridad(t: number, dia: number, noche: number = DURACION_NOCHE): number {
  if (t < dia) {
    const ini = dia * 0.72, fin = dia * 0.97
    return t <= ini ? 0 : Math.min(1, (t - ini) / (fin - ini))
  }
  const n = t - dia
  if (n >= noche) return 0
  const alba = noche * 0.7
  return n <= alba ? 1 : Math.max(0, 1 - (n - alba) / (noche - alba))
}

/** Minutos desde la medianoche (0…1440). Día: 8:00 → 20:00; noche: 20:00 → 8:00. */
export function minutosReloj(t: number, dia: number, noche: number = DURACION_NOCHE): number {
  if (t < dia) return 480 + (t / dia) * 720
  return (1200 + Math.min(1, (t - dia) / noche) * 720) % 1440
}

/** «8:30 AM» a partir de minutos desde medianoche (redondea a decenas de minuto hacia abajo). */
export function formatoHora(min: number): string {
  const hh = Math.floor(min / 60) % 24
  const mm = Math.floor((min % 60) / 10) * 10
  return ((hh + 11) % 12) + 1 + ':' + String(mm).padStart(2, '0') + (hh >= 12 ? ' PM' : ' AM')
}

/** Fracción 0…1 del ciclo completo (para la barra del reloj). */
export const fraccionCiclo = (t: number, dia: number, noche: number = DURACION_NOCHE) =>
  Math.max(0, Math.min(1, t / (dia + noche)))
