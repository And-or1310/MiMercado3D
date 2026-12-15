/**
 * Catálogo de mejoras y desbloqueables — datos y fórmulas PURAS (sin DOM ni THREE).
 *  · MEJORAS: se compran por niveles (partida.up[id]).
 *  · PRODUCTOS_ESPECIALES / MUEBLES_BLOQUEADOS: se compran una sola vez (partida.unl[...]).
 *    Los muebles se guardan en unl con prefijo «m:» (p. ej. unl['m:fruteria']).
 */

export type GrupoMejora = 'mercado' | 'productos' | 'equipo'
/** [id, icono, nombre, descripción, nivel máximo, costos por nivel, grupo] */
export type Mejora = [string, string, string, string, number, number[], GrupoMejora]

export const MEJORAS: Mejora[] = [
  ['sp', '👟', 'Zapatos veloces', '+12% de velocidad al caminar', 4, [150, 300, 600, 1200], 'mercado'],
  ['cap', '📦', 'Estantes ampliados', '+2 pzas de capacidad por mueble', 3, [300, 700, 1500], 'mercado'],
  ['pa', '🧘', 'Clientes pacientes', '+8 s de paciencia en la fila', 3, [250, 600, 1200], 'mercado'],
  ['dl', '🚚', 'Entrega exprés', 'Los pedidos llegan 4 s antes', 3, [200, 500, 1000], 'mercado'],
  ['ad', '📢', 'Publicidad', '+12% de frecuencia de clientes', 3, [400, 900, 1800], 'mercado'],
  ['may', '🤝', 'Proveedor mayorista', '−7% al costo de cada pedido por nivel', 3, [300, 700, 1400], 'productos'],
  ['mar', '🏷️', 'Marcas premium', '+6% al precio de venta de todo por nivel', 3, [350, 800, 1600], 'productos'],
  ['caj', '🎁', 'Cajas más grandes', '+2 piezas en cada caja nueva (cuesta proporcionalmente más)', 3, [300, 650, 1300], 'productos'],
  ['bat', '🏏', 'Bate de beisbol', '+1 de daño contra el mapache', 2, [250, 900], 'equipo'],
  ['car', '💪', 'Fuerza de carga', '+1 caja que cargas a la vez (cada caja extra te hace 5% más lento)', 3, [200, 500, 1000], 'equipo'],
  ['esc', '🧽', 'Escoba profesional', 'Limpias 25% más rápido por nivel', 2, [200, 500], 'equipo'],
  ['cob', '⚡', 'Caja veloz', 'Tus cajeros cobran 25% más rápido por nivel', 2, [350, 900], 'equipo'],
  ['cer', '🚧', 'Cerca anti-mapaches', 'Los mapaches tardan 40% más en volver por nivel', 2, [300, 800], 'equipo'],
]

export const GRUPOS_MEJORA: Array<[GrupoMejora, string, string]> = [
  ['mercado', '🏪', 'Tu mercado'],
  ['productos', '🛒', 'Productos y proveedores'],
  ['equipo', '🧰', 'Equipo y seguridad'],
]

/** Todas las claves de partida.up con su valor inicial. */
export const UP_POR_DEFECTO: Record<string, number> = Object.fromEntries(MEJORAS.map(m => [m[0], 0]))

/** Día mínimo para comprar el siguiente nivel de una mejora (nivel actual `l`). */
export const diaParaNivel = (l: number) => 1 + 2 * l

/** [día mínimo, costo] de cada producto especial. */
export const PRODUCTOS_ESPECIALES: Record<string, [number, number]> = {
  '🧁': [2, 500],
  '🥩': [4, 1200],
  '🍷': [6, 3000],
  '🥐': [2, 250],
  '🍩': [3, 300],
  '🥨': [4, 350],
  '🍎': [2, 200],
  '🍌': [2, 200],
  '🍊': [3, 250],
  '🍇': [5, 500],
  '🥕': [3, 250],
  '🍅': [3, 250],
  '🥬': [4, 300],
  '🌽': [5, 350],
  '🥚': [3, 400],
  '🧀': [5, 700],
}

export const CATEGORIAS_DESBLOQUEO: Array<{ id: string; icono: string; titulo: string; nota: string; productos: string[] }> = [
  { id: 'frutas', icono: '🍎', titulo: 'Frutas', nota: 'Van en la 🥬 Frutería (desbloquéala abajo)', productos: ['🍎', '🍌', '🍊', '🍇'] },
  { id: 'verduras', icono: '🥕', titulo: 'Verduras', nota: 'Van en la 🥬 Frutería (desbloquéala abajo)', productos: ['🥕', '🍅', '🥬', '🌽'] },
  { id: 'panes', icono: '🥐', titulo: 'Panes y repostería', nota: 'Van en la 🍞 Panadería', productos: ['🥐', '🍩', '🥨', '🧁'] },
  { id: 'refri', icono: '🧀', titulo: 'Refrigerados y especiales', nota: 'Van en 🧊 Refri / ❄️ Refri isla (vino en estantes)', productos: ['🥚', '🧀', '🥩', '🍷'] },
]

/** [día mínimo, costo] de los muebles que se compran en Mejoras. */
export const MUEBLES_BLOQUEADOS: Record<string, [number, number]> = {
  fruteria: [2, 300],
  gondola: [3, 400],
  islaRefri: [5, 800],
  planta: [2, 80],
  lampara: [4, 160],
}

export const claveMueble = (t: string) => 'm:' + t
export const muebleDesbloqueado = (unl: Record<string, unknown> | undefined, t: string) =>
  !MUEBLES_BLOQUEADOS[t] || !!(unl && unl[claveMueble(t)])
export const productoDesbloqueado = (unl: Record<string, unknown> | undefined, p: string) =>
  !PRODUCTOS_ESPECIALES[p] || !!(unl && unl[p])

/**
 * Una partida vieja puede tener góndolas/refris isla ya colocados (antes eran gratis de construir):
 * se marcan como desbloqueados para no quitarle nada al jugador. Idempotente.
 */
export function desbloquearLoQueYaTiene(p: { cells?: Record<string, { t?: string }>; unl?: Record<string, unknown> }) {
  p.unl = p.unl || {}
  for (const k in p.cells || {}) {
    const t = p.cells![k].t
    if (t && MUEBLES_BLOQUEADOS[t]) p.unl[claveMueble(t)] = 1
  }
}

// ---------- fórmulas de las mejoras (reciben partida.up) ----------
type Up = Record<string, number> | undefined
export const nivel = (up: Up, k: string) => (up && up[k]) || 0

export const precioVenta = (base: number, up: Up) => Math.round(base * (1 + 0.06 * nivel(up, 'mar')))
export const piezasPorCaja = (base: number, up: Up) => base + 2 * nivel(up, 'caj')
/** Costo de una caja: costo unitario × 0.85 × piezas, menos el descuento del mayorista. */
export const costoCaja = (costoUnit: number, base: number, up: Up) =>
  Math.round(costoUnit * 0.85 * piezasPorCaja(base, up) * (1 - 0.07 * nivel(up, 'may')))
export const tiempoLimpiezaEfectivo = (base: number, up: Up) => base * (1 - 0.25 * nivel(up, 'esc'))
export const velocidadCobro = (up: Up) => 1 + 0.25 * nivel(up, 'cob')
export const factorMapache = (up: Up) => 1 + 0.4 * nivel(up, 'cer')
