/**
 * Ampliación del local — lógica PURA (sin DOM ni THREE).
 * Calcula qué lados se pueden ampliar, cuánto cuesta, qué franja nueva aparece y qué muebles
 * pegados a la pared que se desplaza conviene mover +1 (lote B2 / D).
 */
import { columnaPuertaDe, limitesLocal, type Limites } from './limites'
import { esFilaClientes } from './zonaCajas'

export const MAX_ANCHO = 14
export const MAX_ALTO = 9

export type Lado = 'derecha' | 'frente' | 'atras' | 'izquierda'
export const LADOS: Lado[] = ['derecha', 'frente', 'atras', 'izquierda']
export const NOMBRE_LADO: Record<Lado, string> = {
  derecha: 'Derecha',
  frente: 'Frente (hacia la calle)',
  atras: 'Atrás (fondo)',
  izquierda: 'Izquierda',
}

/** Costo de ampliar (fórmula de siempre: depende de sw + sh). */
export const costoAmpliacion = (sw: number, sh: number) => 80 + (sw + sh - 14) * 50

export interface CeldaPlano { t: string }
export interface EntradaAmpliar {
  lado: Lado
  sw: number
  sh: number
  x0?: number
  y0?: number
  cajas: Array<[number, number]>
  celdas: Record<string, CeldaPlano>
  /** ¿el tipo de mueble bloquea el paso? */
  esSolido: (t: string) => boolean
  /** mover automáticamente los muebles pegados a la pared que se desplaza */
  mover: boolean
  /** el lado «atrás» solo está disponible desde el lote D */
  habilitarAtras?: boolean
  max?: { ancho: number; alto: number }
}

export interface Movimiento { de: string; a: string }
export interface PlanAmpliacion {
  ok: boolean
  motivo?: string
  lado: Lado
  costo: number
  nuevo: { sw: number; sh: number; x0: number; y0: number }
  /** celdas nuevas que aparecen (para la vista previa verde en el piso) */
  franja: Limites
  movimientos: Movimiento[]
  /** muebles pegados a la pared que NO se pueden mover (cajas o destino ocupado) */
  noMovidos: string[]
}

const parse = (k: string): [number, number] => { const [x, y] = k.split(',').map(Number); return [x, y] }

export function planificarAmpliacion(e: EntradaAmpliar): PlanAmpliacion {
  const x0 = e.x0 ?? 1, y0 = e.y0 ?? 1
  const L = limitesLocal({ sw: e.sw, sh: e.sh, x0, y0 })
  const max = e.max || { ancho: MAX_ANCHO, alto: MAX_ALTO }
  const base: PlanAmpliacion = {
    ok: false, lado: e.lado, costo: costoAmpliacion(e.sw, e.sh),
    nuevo: { sw: e.sw, sh: e.sh, x0, y0 }, franja: { x0: 0, x1: -1, y0: 0, y1: -1 }, movimientos: [], noMovidos: [],
  }
  const no = (motivo: string): PlanAmpliacion => ({ ...base, ok: false, motivo })

  if (e.lado === 'izquierda') return no('El almacén está de ese lado')
  if (e.lado === 'atras' && !e.habilitarAtras) return no('Por ahora no se puede ampliar hacia atrás')
  if ((e.lado === 'derecha') && e.sw >= max.ancho) return no('Ya llegó al ancho máximo (' + max.ancho + ')')
  if ((e.lado === 'frente' || e.lado === 'atras') && e.sh >= max.alto) return no('Ya llegó al largo máximo (' + max.alto + ')')

  const nuevo = { sw: e.sw, sh: e.sh, x0, y0 }
  let franja: Limites
  if (e.lado === 'derecha') { nuevo.sw++; franja = { x0: L.x1 + 1, x1: L.x1 + 1, y0: L.y0, y1: L.y1 } }
  else if (e.lado === 'frente') { nuevo.sh++; franja = { x0: L.x0, x1: L.x1, y0: L.y1 + 1, y1: L.y1 + 1 } }
  else { nuevo.sh++; nuevo.y0 = y0 - 1; franja = { x0: L.x0, x1: L.x1, y0: L.y0 - 1, y1: L.y0 - 1 } }
  const NL = limitesLocal(nuevo)

  // La puerta es la columna central del frente: puede correrse al ampliar a la derecha.
  const colVieja = columnaPuertaDe(L), colNueva = columnaPuertaDe(NL)
  if (colNueva !== colVieja) {
    const bloqueantes: string[] = []
    for (let y = NL.y1 - 1; y <= NL.y1; y++) {
      const c = e.celdas[colNueva + ',' + y]
      if (c && e.esSolido(c.t)) bloqueantes.push(colNueva + ',' + y)
    }
    if (bloqueantes.length) return no('Un mueble taparía la puerta nueva (columna ' + colNueva + '). Muévelo antes de ampliar')
  }

  const movimientos: Movimiento[] = []
  const noMovidos: string[] = []
  if (e.mover) {
    const ctx = { columnaPuerta: colNueva, limites: NL, cajas: e.cajas }
    for (const k of Object.keys(e.celdas)) {
      const [x, y] = parse(k)
      const pegado = e.lado === 'derecha' ? x === L.x1 : e.lado === 'frente' ? y === L.y1 : y === L.y0
      if (!pegado) continue
      if (e.celdas[k].t === 'counter') { noMovidos.push(k); continue }
      const dest: [number, number] = e.lado === 'derecha' ? [x + 1, y] : e.lado === 'frente' ? [x, y + 1] : [x, y - 1]
      const kd = dest[0] + ',' + dest[1]
      if (e.celdas[kd] || (e.esSolido(e.celdas[k].t) && esFilaClientes(dest[0], dest[1], ctx))) { noMovidos.push(k); continue }
      // La puerta del frente nunca se tapa
      if (dest[0] === colNueva && dest[1] >= NL.y1 - 1 && e.esSolido(e.celdas[k].t)) { noMovidos.push(k); continue }
      movimientos.push({ de: k, a: kd })
    }
  }
  return { ok: true, lado: e.lado, costo: base.costo, nuevo, franja, movimientos, noMovidos }
}

/** Aplica el plan a una partida (muta). Mueve celdas y actualiza tamaño/origen. */
export function aplicarAmpliacion(p: { sw: number; sh: number; x0?: number; y0?: number; cells: Record<string, any> }, plan: PlanAmpliacion) {
  if (!plan.ok) return
  const mov: Array<[string, any]> = plan.movimientos.map(m => [m.a, p.cells[m.de]])
  for (const m of plan.movimientos) delete p.cells[m.de]
  for (const [k, c] of mov) p.cells[k] = c
  p.sw = plan.nuevo.sw
  p.sh = plan.nuevo.sh
  p.x0 = plan.nuevo.x0
  p.y0 = plan.nuevo.y0
}
