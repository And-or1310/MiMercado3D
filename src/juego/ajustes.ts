// @ts-nocheck
/**
 * Ajustes — Preferencias del jugador (las edita el menú de inicio en React; el juego solo las lee).
 * Viven en localStorage 'mm-ajustes' (aparte de la partida 'mm6': no viajan a la nube ni tocan la migración).
 *   sens:   multiplicador de sensibilidad de la cámara (0.3 … 3)
 *   camara: 'mouse' = mirar con el ratón y flechas/WASD para caminar · 'flechas' = mirar con las flechas y WASD para caminar
 */
export const CLAVE_AJUSTES = 'mm-ajustes'
export const AJUSTES_POR_DEFECTO = { sens: 1, camara: 'mouse' }

let cache = null

export function leerAjustes() {
  if (cache) return cache
  let a = {}
  try {
    a = JSON.parse(localStorage.getItem(CLAVE_AJUSTES) || '{}') || {}
  } catch (e) {}
  const sens = Number.isFinite(a.sens) ? Math.min(3, Math.max(.3, a.sens)) : 1
  return cache = { sens, camara: a.camara == 'flechas' ? 'flechas' : 'mouse' }
}

/** El menú (otro documento) cambia el localStorage: el evento 'storage' avisa al juego. */
export function arrancarAjustes() {
  addEventListener('storage', e => {
    if (e.key == CLAVE_AJUSTES || e.key == null) cache = null
  })
}

export const camaraConFlechas = () => leerAjustes().camara == 'flechas'
