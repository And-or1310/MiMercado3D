/**
 * Límites del local — lógica PURA (sin DOM ni THREE).
 * El local es un rectángulo de celdas. Hoy empieza en (1,1) y mide `sw × sh`;
 * el lote D añade `x0`/`y0` (opcionales, por defecto 1) para poder crecer hacia atrás.
 */
export interface PartidaTamano { sw: number; sh: number; x0?: number; y0?: number }
export interface Limites { x0: number; x1: number; y0: number; y1: number }

export const ORIGEN_POR_DEFECTO = 1

export function limitesLocal(p: PartidaTamano): Limites {
  const x0 = p.x0 ?? ORIGEN_POR_DEFECTO
  const y0 = p.y0 ?? ORIGEN_POR_DEFECTO
  return { x0, x1: x0 + p.sw - 1, y0, y1: y0 + p.sh - 1 }
}

export const dentroDeLimites = (l: Limites, x: number, y: number) => x >= l.x0 && x <= l.x1 && y >= l.y0 && y <= l.y1

/** Columna de la puerta: la central del frente (con x0 = 1 es ceil(sw/2), igual que antes). */
export const columnaPuertaDe = (l: Limites) => l.x0 + Math.ceil((l.x1 - l.x0 + 1) / 2) - 1

/** Fila de la calle frente a la puerta (justo afuera del local). */
export const filaPuertaDe = (l: Limites) => l.y1 + 1

/** Muelle de descarga: celda (puede ser fraccionaria) afuera, junto a la puerta trasera del almacén. */
export const MUELLE_X = -7.5
export const MUELLE_Y = 3
/** Puerta trasera del almacén (celda) y límites del patio de entregas (celdas, solo el jugador camina ahí). */
export const PUERTA_TRASERA = { x: -5, y: 3 }
export const X_MIN_MAPA = -9
export const PATIO = { x0: -9, x1: -6, y0: 0 }
