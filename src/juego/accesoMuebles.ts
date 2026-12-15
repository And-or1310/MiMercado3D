/**
 * Acceso a muebles — lógica PURA (sin DOM ni THREE).
 * Un mueble de una cara se usa por el lado que marca su rotación; uno de doble cara (góndola, refri isla)
 * se usa por dos lados opuestos. `casillasAcceso` devuelve las casillas transitables en orden de preferencia.
 */
export const DIRECCIONES: Array<[number, number]> = [[0, 1], [-1, 0], [0, -1], [1, 0]]

export interface MuebleAcceso { rot?: number; dobleCara?: boolean }

/** Casillas desde donde se puede usar el mueble en (x, y). Vacío si ninguna es transitable. */
export function casillasAcceso(
  x: number, y: number, m: MuebleAcceso, transitable: (x: number, y: number) => boolean,
): Array<[number, number]> {
  const rot = ((m.rot || 0) % 4 + 4) % 4
  const orden = m.dobleCara ? [rot, (rot + 2) % 4] : [rot, (rot + 1) % 4, (rot + 2) % 4, (rot + 3) % 4]
  const r: Array<[number, number]> = []
  for (const i of orden) {
    const a = x + DIRECCIONES[i][0], b = y + DIRECCIONES[i][1]
    if (transitable(a, b)) r.push([a, b])
  }
  // Una góndola con ambos lados bloqueados aún puede usarse por los costados (como un mueble normal)
  if (!r.length && m.dobleCara) for (let i = 0; i < 4; i++) {
    const a = x + DIRECCIONES[i][0], b = y + DIRECCIONES[i][1]
    if (transitable(a, b)) r.push([a, b])
  }
  return r
}

/** Elige la casilla más cercana a `desde`, prefiriendo las que no están ocupadas por otro cliente. */
export function elegirCasilla(
  lista: Array<[number, number]>, desde: { x: number; y: number }, ocupadas?: ReadonlySet<string>,
): [number, number] | null {
  if (!lista.length) return null
  const dist = (c: [number, number]) => Math.abs(c[0] - desde.x) + Math.abs(c[1] - desde.y)
  const libres = ocupadas ? lista.filter(c => !ocupadas.has(c[0] + ',' + c[1])) : lista
  const pool = libres.length ? libres : lista
  let mejor = pool[0]
  for (const c of pool) if (dist(c) < dist(mejor)) mejor = c
  return mejor
}
