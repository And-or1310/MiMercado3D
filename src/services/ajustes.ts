import { LS_STATE, parseState, summary } from './saveService'

/** Preferencias del jugador. Viven aparte de la partida ('mm6'): no se suben a la nube ni afectan la migración. */
export const LS_AJUSTES = 'mm-ajustes'
export const LS_UI = 'mmui' // índice del tamaño de interfaz (el motor ya lo lee)
export const LS_ACCION = 'mm-accion' // acción pendiente para el juego al arrancar

export type ModoCamara = 'mouse' | 'flechas'
export interface Ajustes { sens: number; camara: ModoCamara; ui: number }

export const TAMANOS_UI = ['Chica', 'Normal', 'Grande', 'Muy grande']
export const AJUSTES_POR_DEFECTO: Ajustes = { sens: 1, camara: 'mouse', ui: 1 }

export function leerAjustes(): Ajustes {
  try {
    const a = JSON.parse(localStorage.getItem(LS_AJUSTES) || '{}') ?? {}
    const ui = Number(localStorage.getItem(LS_UI))
    return {
      sens: Number.isFinite(a.sens) ? Math.min(3, Math.max(0.3, a.sens)) : 1,
      camara: a.camara === 'flechas' ? 'flechas' : 'mouse',
      ui: Number.isInteger(ui) && ui >= 0 && ui < TAMANOS_UI.length && localStorage.getItem(LS_UI) !== null ? ui : 1,
    }
  } catch {
    return { ...AJUSTES_POR_DEFECTO }
  }
}

export function guardarAjustes(a: Ajustes) {
  try {
    localStorage.setItem(LS_AJUSTES, JSON.stringify({ sens: a.sens, camara: a.camara }))
    localStorage.setItem(LS_UI, String(a.ui))
  } catch { /* ignorar */ }
}

/** Le pide al juego (al arrancar) que reinicie la partida o muestre el prólogo. */
export function pedirAccion(a: 'reiniciar' | 'prologo') {
  try { localStorage.setItem(LS_ACCION, a) } catch { /* ignorar */ }
}

/** Resumen de la partida guardada en este dispositivo (o null si no hay). */
export function resumenGuardado(): string | null {
  try {
    const s = parseState(localStorage.getItem(LS_STATE))
    return s ? summary(s) : null
  } catch {
    return null
  }
}
