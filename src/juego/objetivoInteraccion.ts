/**
 * Objetivo de interacción — lógica PURA (sin DOM ni THREE) de «qué hace la tecla E».
 * Prioridad explícita (lote A3):
 *   1) mapache cercano  → golpear (o «Mírala de frente» si está cerca pero fuera del cono)
 *   2) basura           → solo dentro de un radio chico y del cono frontal
 *   3) cajas / estantes del almacén / muelle / muebles / computadora
 * Todos los números se ajustan en AJUSTES_INTERACCION.
 */

export const AJUSTES_INTERACCION = {
  /** Mapache: radio (casillas) y cono (producto punto mínimo con la mirada). Se deja amplio: hay que poder golpearlo. */
  mapache: { radio: 3.2, cono: 0.2 },
  /** Basura: radio chico y exige mirarla. */
  basura: { radio: 1.25, cono: 0.5 },
  /** Cajas de producto en el piso / muelle. */
  cajaProducto: { radio: 2.0, cono: 0.4 },
  /** Estantes del almacén (al llevar una caja cargada). */
  estanteAlmacen: { radio: 2.0, cono: 0.4 },
  /** Dejar caja en el muelle: solo radio. */
  muelle: { radio: 2.8 },
  /** Muebles de productos (estante, refri, góndola…). */
  mueble: { radio: 1.9, cono: 0.5 },
  /** Computadora de la caja registradora: cerca y mirándola. */
  computadora: { radio: 2.3, cono: 0.3 },
  /**
   * Cuando varios objetivos compiten (muebles, basura, caja registradora) gana el de mayor puntuación:
   *   puntos = alineación con la mirada (1 = justo de frente) − distancia · pesoDistancia + bono
   * así gana lo que el jugador MIRA, aunque haya un refri más cerca pero de lado.
   */
  puntuacion: {
    pesoDistancia: 0.12,
    /** la caja suma esto si hay un cliente listo para pagar (cobrar siempre debe ser fácil) */
    bonoCajaConCliente: 0.35,
    /** la basura suma esto para ganar empates con muebles en la misma casilla */
    bonoBasura: 0.1,
  },
  /** Tras terminar o cancelar una acción mantenida (limpiar), se ignoran nuevas acciones. */
  bloqueoTrasAccionMs: 350,
}

export interface Punto { x: number; y: number }
export interface Candidato extends Punto { [k: string]: any }

export interface EstadoInteraccion {
  /** posición del jugador */
  px: number
  py: number
  /** dirección de mirada (vector unitario en el plano) */
  f: [number, number]
  mapache?: Punto | null
  /** basura: claves 'x,y' */
  basuras: string[]
  /** hay una caja de producto cargada en la mano */
  llevandoCaja: boolean
  /** cajas de producto en el piso (almacén / muelle) */
  cajasPiso: Array<Candidato & { enMuelle: boolean }>
  /** estantes del almacén con un nivel libre */
  estantesAlmacen: Array<Candidato & { nivelLibre: number }>
  /** se puede cargar otra caja */
  puedeCargarMas: boolean
  /** posición del muelle y si queda una ranura libre */
  muelle: Punto
  ranuraMuelleLibre: boolean
  /** muebles con productos: claves 'x,y' */
  muebles: string[]
  /** cajas registradoras */
  cajas: Punto[]
  /** hay un cliente en fila listo para pagar (da prioridad a la caja) */
  clienteEsperando?: boolean
  ajustes?: typeof AJUSTES_INTERACCION
}

export type Objetivo =
  | { t: 'mapache' }
  | { t: 'mapacheFuera' }
  | { t: 'mess'; k: string }
  | { t: 'box'; b: any }
  | { t: 'rack'; r: number; lv: number }
  | { t: 'dockput' }
  | { t: 'shelf'; k: string }
  | { t: 'caja' }
  | null

/** distancia y alineación (producto punto) entre el jugador y un punto. */
export function distanciaYCono(px: number, py: number, f: [number, number], x: number, y: number): [number, number] {
  const d = Math.hypot(px - x, py - y)
  return [d, ((x - px) * f[0] + (y - py) * f[1]) / (d || 1)]
}

export const parseClave = (k: string): [number, number] => {
  const [x, y] = k.split(',').map(Number)
  return [x, y]
}

/** Elige el candidato más cercano dentro de radio y cono. */
export function elegirMasCercano<T extends Punto>(
  px: number, py: number, f: [number, number], lista: T[], radio: number, cono: number,
): T | null {
  let mejor: T | null = null
  let bd = radio
  for (const c of lista) {
    const [d, dt] = distanciaYCono(px, py, f, c.x, c.y)
    if (d < bd && dt > cono) { bd = d; mejor = c }
  }
  return mejor
}

/** Puntuación de un candidato: más alto = más «lo que estás mirando». */
export const puntuar = (d: number, dt: number, pesoDistancia: number) => dt - d * pesoDistancia

/** Elige entre candidatos dentro de radio y cono el de mayor puntuación (alineación primero, cercanía después). */
export function elegirMejor<T extends Punto & { bono?: number }>(
  px: number, py: number, f: [number, number], lista: T[], radio: number, cono: number, pesoDistancia: number,
): T | null {
  let mejor: T | null = null
  let bp = -Infinity
  for (const c of lista) {
    const [d, dt] = distanciaYCono(px, py, f, c.x, c.y)
    if (!(d < radio && dt > cono)) continue
    const p = puntuar(d, dt, pesoDistancia) + (c.bono || 0)
    if (p > bp) { bp = p; mejor = c }
  }
  return mejor
}

export function resolverObjetivo(e: EstadoInteraccion): Objetivo {
  const A = e.ajustes || AJUSTES_INTERACCION
  const { px, py, f } = e

  // 1) Mapache: manda sobre todo lo demás.
  if (e.mapache) {
    const [d, dt] = distanciaYCono(px, py, f, e.mapache.x, e.mapache.y)
    if (d <= A.mapache.radio) return dt > A.mapache.cono ? { t: 'mapache' } : { t: 'mapacheFuera' }
  }

  const pd = A.puntuacion.pesoDistancia

  // 2) Cajas de producto, estantes del almacén y muelle (zona del almacén).
  if (!e.llevandoCaja) {
    const c = elegirMejor(px, py, f, e.cajasPiso, A.cajaProducto.radio, A.cajaProducto.cono, pd)
    if (c) return { t: 'box', b: c.ref }
  } else {
    const libres = e.estantesAlmacen.filter(r => r.nivelLibre >= 0)
    const r = elegirMejor(px, py, f, libres, A.estanteAlmacen.radio, A.estanteAlmacen.cono, pd)
    if (r) return { t: 'rack', r: r.indice, lv: r.nivelLibre }
    if (e.puedeCargarMas) {
      const c = elegirMejor(px, py, f, e.cajasPiso.filter(b => b.enMuelle), A.cajaProducto.radio, A.cajaProducto.cono, pd)
      if (c) return { t: 'box', b: c.ref }
    }
    if (Math.hypot(px - e.muelle.x, py - e.muelle.y) < A.muelle.radio && e.ranuraMuelleLibre) return { t: 'dockput' }
  }

  // 3) Tienda: basura, muebles y caja registradora COMPITEN por puntuación (lo que miras gana).
  //    Antes los muebles se revisaban primero y un refri junto a la caja impedía cobrar.
  const compite: Array<Punto & { bono: number; r: Objetivo; radio: number; cono: number }> = []
  for (const k of e.basuras) {
    const [x, y] = parseClave(k)
    compite.push({ x, y, bono: A.puntuacion.bonoBasura, r: { t: 'mess', k }, radio: A.basura.radio, cono: A.basura.cono })
  }
  for (const k of e.muebles) {
    const [x, y] = parseClave(k)
    compite.push({ x, y, bono: 0, r: { t: 'shelf', k }, radio: A.mueble.radio, cono: A.mueble.cono })
  }
  for (const c of e.cajas) {
    compite.push({
      x: c.x, y: c.y, bono: e.clienteEsperando ? A.puntuacion.bonoCajaConCliente : 0,
      r: { t: 'caja' }, radio: A.computadora.radio, cono: A.computadora.cono,
    })
  }
  let mejor: Objetivo = null
  let bp = -Infinity
  for (const c of compite) {
    const [d, dt] = distanciaYCono(px, py, f, c.x, c.y)
    if (!(d < c.radio && dt > c.cono)) continue
    const p = puntuar(d, dt, pd) + c.bono
    if (p > bp) { bp = p; mejor = c.r }
  }
  return mejor
}

/** ¿Se ignora el evento por estar dentro de la ventana de bloqueo tras una acción mantenida? */
export const accionBloqueada = (ahora: number, hasta: number) => ahora < hasta
