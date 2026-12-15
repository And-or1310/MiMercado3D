/**
 * Zona de cajas — lógica PURA: dónde se forma la fila de clientes.
 * Regla (la misma de siempre): la fila de cada caja crece hacia +y (hacia la puerta) en su columna,
 * y los dos últimos renglones de la columna de la puerta también cuentan.
 */
import type { Limites } from './limites'

export interface ContextoFila { columnaPuerta: number; limites: Limites; cajas: Array<[number, number]> }

export function esFilaClientes(x: number, y: number, c: ContextoFila): boolean {
  return (x === c.columnaPuerta && y >= c.limites.y1 - 1) || c.cajas.some(k => k[0] === x && y > k[1])
}

/** Celdas (dentro del local) donde se forma la fila de una caja en (cx, cy). */
export function celdasFilaDeCaja(cx: number, cy: number, l: Limites): Array<[number, number]> {
  const r: Array<[number, number]> = []
  for (let y = cy + 1; y <= l.y1; y++) r.push([cx, y])
  return r
}

/** Todas las celdas de fila (sin repetir): las de cada caja + la entrada de la puerta. */
export function celdasZonaCajas(c: ContextoFila): Array<[number, number]> {
  const vistos = new Set<string>()
  const r: Array<[number, number]> = []
  const meter = (x: number, y: number) => {
    const k = x + ',' + y
    if (!vistos.has(k)) { vistos.add(k); r.push([x, y]) }
  }
  for (const [cx, cy] of c.cajas) for (const [x, y] of celdasFilaDeCaja(cx, cy, c.limites)) meter(x, y)
  for (let y = Math.max(c.limites.y0, c.limites.y1 - 1); y <= c.limites.y1; y++) meter(c.columnaPuerta, y)
  return r
}

/**
 * Casilla de espera del cliente número `idx` (0 = el que está siendo atendido) en la fila de la caja (cx, cy).
 * Primero se llena la columna de la caja hacia +y; si no alcanza, la fila se «dobla» hacia los lados
 * (antes los clientes sobrantes se encimaban todos en la última casilla). Solo usa casillas libres del local.
 * Si ni así hay lugar, devuelve la última casilla disponible (o la primera de la columna).
 */
export function celdaEnFila(
  cx: number, cy: number, idx: number, l: Limites, libre: (x: number, y: number) => boolean,
): [number, number] {
  const lista: Array<[number, number]> = []
  const dentro = (x: number, y: number) => x >= l.x0 && x <= l.x1 && y >= l.y0 && y <= l.y1
  for (let y = cy + 1; y <= l.y1; y++) if (libre(cx, y)) lista.push([cx, y])
  for (let y = cy + 1; y <= l.y1; y++) {
    for (const dx of [1, -1, 2, -2]) {
      const x = cx + dx
      if (dentro(x, y) && libre(x, y)) lista.push([x, y])
    }
  }
  if (!lista.length) return [cx, Math.min(cy + 1, l.y1)]
  return lista[Math.min(idx, lista.length - 1)]
}
