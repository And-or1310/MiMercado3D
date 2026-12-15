/**
 * Validación de colocación de muebles — lógica PURA, compartida por «colocar» y «mover».
 * (Antes vivía mezclada en colocarMueble.)
 */
import { dentroDeLimites, type Limites } from './limites'

export type MotivoColocacion = 'fuera' | 'puerta' | 'fila' | 'ocupado' | 'jugador' | 'persona'

export interface EntradaColocacion {
  x: number
  y: number
  limites: Limites
  columnaPuerta: number
  /** el mueble bloquea el paso (los tapetes no) */
  solido: boolean
  /** es una caja registradora (puede ir en la zona de fila) */
  esCaja: boolean
  /** la celda destino ya tiene un mueble (distinto del que se está moviendo) */
  ocupada: boolean
  /** la celda destino pertenece a una fila de clientes */
  enFila: boolean
  jugador: { x: number; y: number }
  /** celdas 'x,y' con clientes o empleados caminando */
  personas?: ReadonlySet<string>
}

export type ResultadoColocacion = { ok: true } | { ok: false; motivo: MotivoColocacion }

export const MENSAJES_COLOCACION: Record<MotivoColocacion, string> = {
  fuera: 'Ahí no',
  puerta: 'Ahí no',
  fila: 'Ahí se hace la fila de clientes 🚫 Elige otro lugar',
  ocupado: 'Ocupado',
  jugador: 'Ocupado',
  persona: 'Ocupado: hay alguien ahí',
}

export function validarColocacion(e: EntradaColocacion): ResultadoColocacion {
  if (!dentroDeLimites(e.limites, e.x, e.y)) return { ok: false, motivo: 'fuera' }
  if (e.x === e.columnaPuerta && e.y === e.limites.y1) return { ok: false, motivo: 'puerta' }
  if (e.solido && !e.esCaja && e.enFila) return { ok: false, motivo: 'fila' }
  if (e.ocupada) return { ok: false, motivo: 'ocupado' }
  if (e.solido && Math.round(e.jugador.x) === e.x && Math.round(e.jugador.y) === e.y) return { ok: false, motivo: 'jugador' }
  if (e.solido && e.personas && e.personas.has(e.x + ',' + e.y)) return { ok: false, motivo: 'persona' }
  return { ok: true }
}
