/**
 * Migración de partidas guardadas — función PURA (sin DOM ni THREE).
 * Recibe cualquier partida (nueva o de una versión anterior) y la deja con todos los campos actuales.
 * Nunca borra ni renombra claves existentes: solo rellena lo que falta.
 * `x0`/`y0` (lote D) NO se inyectan: si faltan, `limitesLocal` asume 1,1, así un guardado viejo carga idéntico.
 */
import { UP_POR_DEFECTO, desbloquearLoQueYaTiene } from './catalogoMejoras'

export function migrarPartida(p: any): any {
  p.up = p.up || {}
  // todas las mejoras (incluidas las nuevas) existen siempre; las que faltan empiezan en 0
  for (const k in UP_POR_DEFECTO) p.up[k] = p.up[k] || 0
  p.unl = p.unl || {}
  for (const k in p.cells) if (p.cells[k].t == 'plant') p.cells[k].t = 'flower'
  p.staff = p.staff || {}
  p.wg = p.wg || 0
  p.errs = p.errs || 0
  for (const k in p.cells) {
    const c = p.cells[k]
    // Las cajas registradoras no giran: la fila de clientes siempre crece hacia +y (lote A2).
    if (c.t == 'counter' && c.rot) c.rot = 0
    if (['shelf', 'bread', 'fridge', 'gondola', 'islaRefri'].includes(c.t) && !c.it) {
      c.it = c.p && c.n > 0 ? [{ p: c.p, n: c.n }] : []
      delete c.p
      delete c.n
    }
  }
  // góndolas/refris isla ya colocados en partidas viejas quedan desbloqueados (ahora se compran en Mejoras)
  desbloquearLoQueYaTiene(p)
  if (p.cash || p.clean) {
    p.m += (p.cash || 0) * 70 + (p.clean || 0) * 60
    p.cash = p.clean = 0
  }
  return p
}
