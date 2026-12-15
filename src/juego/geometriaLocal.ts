/**
 * Geometría del local — lógica PURA (sin THREE). Calcula las paredes a partir de los límites del local.
 * Unidades: mundo 3D (la celda (x, y) está centrada en (2x, 2y)). Con origen (1,1) reproduce
 * exactamente las medidas del motor anterior.
 */
import type { Limites } from './limites'

export interface Pared { ancho: number; fondo: number; cx: number; cz: number; /** largo para repetir la textura */ largo: number }

export const Y_MIN_MAPA = -4 // el mundo admite filas negativas (el local puede crecer hacia atrás)

export function paredesLocal(L: Limites, columnaPuerta: number) {
  const sw = L.x1 - L.x0 + 1
  const d = columnaPuerta
  const ancho = 2 * (sw + 2)
  const largoLado = 2 * (L.y1 - L.y0 + 3)
  const zFrente = 2 * (L.y1 + 1)
  const atras: Pared = { ancho, fondo: 2, cx: L.x0 + L.x1, cz: 2 * (L.y0 - 1), largo: ancho }
  // pared izquierda: tramo del fondo hasta la puerta del almacén (z 3) y tramo de la puerta al frente (z 7)
  const izqFondo: Pared = { ancho: 2, fondo: 6 - 2 * L.y0, cx: 2 * (L.x0 - 1), cz: L.y0, largo: 6 - 2 * L.y0 }
  const izqFrente: Pared = { ancho: 2, fondo: 2 * L.y1 - 4, cx: 2 * (L.x0 - 1), cz: L.y1 + 5, largo: 2 * L.y1 - 4 }
  const derecha: Pared = { ancho: 2, fondo: largoLado, cx: 2 * (L.x1 + 1), cz: L.y0 + L.y1, largo: largoLado }
  const frenteIzq: Pared = { ancho: 2 * (d - L.x0 + 1), fondo: 2, cx: L.x0 + d - 2, cz: zFrente, largo: 2 * (d - L.x0 + 1) }
  const frenteDer: Pared = { ancho: 2 * (L.x1 - d + 1), fondo: 2, cx: d + L.x1 + 2, cz: zFrente, largo: 2 * (L.x1 - d + 1) }
  return { atras, izqFondo, izqFrente, derecha, frenteIzq, frenteDer, zFrente }
}

/** Centro y tamaño del piso/techo. */
export function pisoLocal(L: Limites) {
  return { cx: L.x0 + L.x1, cz: L.y0 + L.y1, ancho: 2 * (L.x1 - L.x0 + 1), fondo: 2 * (L.y1 - L.y0 + 1) }
}
