// @ts-nocheck
/**
 * Fusión — Une las piezas estáticas de la tienda en pocas mallas (una por material y tipo de sombra).
 *
 * La tienda se reconstruye entera cada vez que algo cambia (reconstruirTienda), así que sus piezas nunca se
 * mueven solas: pisos, paredes, muebles, cajas y productos son estáticos. Antes cada pieza era su propio
 * Mesh = una llamada de dibujo en la pasada normal y otra en la de sombras. Con la tienda llena eran cientos o
 * miles de llamadas por cuadro (ese era el cuello de botella de CPU). Fusionadas quedan unas decenas.
 *
 * No se fusionan: transparentes (cristales), materiales que no son Lambert, el fantasma de construcción
 * y sus hijos, ni lo marcado con userData.noFusion.
 */
import { Mesh } from 'three'
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { EST } from './nucleo'

export function fusionarEstatico(grupo) {
  grupo.updateMatrixWorld(true)
  const excluidos = new Set()
  if (EST.fantasma) EST.fantasma.traverse(o => excluidos.add(o))
  if (EST.marcasFila) excluidos.add(EST.marcasFila)
  const cubetas = new Map()
  grupo.traverse(o => {
    if (!o.isMesh || excluidos.has(o) || (o.userData && o.userData.noFusion) || !o.visible) return
    const m = o.material, g = o.geometry
    if (!m || Array.isArray(m) || !m.isMeshLambertMaterial || m.transparent || m.opacity < 1) return
    if (!g || !g.isBufferGeometry || !g.index || !g.attributes.position || !g.attributes.normal || !g.attributes.uv) return
    const k = (m.map ? 'm' + m.map.uuid : 'c' + m.color.getHex()) + (o.castShadow ? 'S' : 's') + (o.receiveShadow ? 'R' : 'r')
    let c = cubetas.get(k)
    if (!c) cubetas.set(k, c = { m, cast: o.castShadow, recv: o.receiveShadow, mallas: [] })
    c.mallas.push(o)
  })
  let fusionadas = 0, resultantes = 0
  cubetas.forEach(c => {
    if (c.mallas.length < 2) return
    const gs = c.mallas.map(o => {
      const gc = o.geometry.clone()
      gc.applyMatrix4(o.matrixWorld)
      return gc
    })
    const g = BufferGeometryUtils.mergeBufferGeometries(gs, false)
    gs.forEach(x => x.dispose())
    if (!g) return
    c.mallas.forEach(o => o.parent && o.parent.remove(o))
    const f = new Mesh(g, c.m)
    f.castShadow = c.cast
    f.receiveShadow = c.recv
    f.matrixAutoUpdate = false
    grupo.add(f)
    fusionadas += c.mallas.length
    resultantes++
  })
  return { fusionadas, resultantes }
}
