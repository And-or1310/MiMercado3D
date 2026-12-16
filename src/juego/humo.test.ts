// @vitest-environment jsdom
// @ts-nocheck
/**
 * Prueba de humo: arranca TODO el motor (juego.html + principal.ts) en un DOM simulado y lo hace correr
 * varios días de juego para cazar errores de ejecución (variables sin definir, pantallas que truenan, etc.).
 * Requiere:  npm i -D jsdom   ·   Copiar a  src/juego/humo.test.ts
 */
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

vi.mock('three', async orig => {
  const T = await orig()
  const perezoso = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === 'domElement' ? document.createElement('canvas') : perezoso()), apply: () => perezoso() })
  class FalsoRenderer {
    constructor() { return new Proxy(this, { get: (t, k) => (k in t ? t[k] : perezoso()), set: () => true }) }
  }
  return { ...T, WebGLRenderer: FalsoRenderer }
})

const noop = () => ctx
const ctx: any = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : typeof k === 'string' && (k in t) ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true } })

beforeAll(async () => {
  HTMLCanvasElement.prototype.getContext = (() => ctx) as any
  HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,'
  const html = readFileSync(resolve(__dirname, '../../juego.html'), 'utf8')
  document.body.innerHTML = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '')
  ;(window as any).confirm = () => true
  await import('./principal')
})

const MM = () => (window as any).MM

describe('humo: el motor completo arranca y corre', () => {
  it('arranca con la partida nueva', () => {
    expect(MM().get().day).toBe(1)
    expect(MM().get().up.may).toBe(0)
  })
  it('corre 3 días completos (día + noche) sin tronar y avanza el calendario', () => {
    const p = MM().get()
    p.m = 50000
    for (let i = 0; i < 3 * (240 + 110) * 10; i++) MM().paso(0.1)
    expect(MM().get().day).toBeGreaterThanOrEqual(4)
  })
  it('las 6 pantallas de la computadora se dibujan (incluye Mejoras y Personal)', async () => {
    const { EST } = await import('./nucleo')
    const { dibujarPC } = await import('./computadora')
    EST.cajaAbierta = { c: null, g: 0, b: [], man: 1 }
    for (const t of [1, 2, 3, 4, 5, 6]) { EST.pestana = t; dibujarPC() }
    expect(document.getElementById('tab4')!.innerHTML).toContain('DESBLOQUEABLES')
    expect(document.querySelectorAll('#tab2 .grid4 .pcard').length).toBeGreaterThanOrEqual(8)
    expect(document.getElementById('tab5')!.innerHTML).toContain('¿Cómo funciona?')
    EST.cajaAbierta = null
  })
  it('se puede comprar mejora, producto y mueble desde la pantalla de Mejoras', async () => {
    const { EST } = await import('./nucleo')
    const { dibujarPC } = await import('./computadora')
    const p = MM().get()
    p.day = 10; p.m = 99999
    EST.cajaAbierta = { c: null, g: 0, b: [], man: 1 }; EST.pestana = 4; dibujarPC()
    ;(document.querySelector('#tab4 [data-u="may"]') as HTMLElement).click()
    ;(document.querySelector('#tab4 [data-s="🍎"]') as HTMLElement).click()
    ;(document.querySelector('#tab4 [data-f="fruteria"]') as HTMLElement).click()
    expect(p.up.may).toBe(1)
    expect(p.unl['🍎']).toBe(1)
    expect(p.unl['m:fruteria']).toBe(1)
    EST.cajaAbierta = null
  })
  it('menú de construir: muebles, colores, pintar y reconstruir la tienda con muebles nuevos', async () => {
    const { EST } = await import('./nucleo')
    const { actualizarInterfaz } = await import('./actualizar')
    const p = MM().get()
    EST.modoConstruir = 'shelf'; EST.colorConstruir = 3; actualizarInterfaz()
    expect(document.querySelectorAll('#swm .sw').length).toBeGreaterThan(8)
    EST.modoConstruir = 'pintar'; actualizarInterfaz()
    p.cells['12,3'] = { t: 'fruteria', it: [{ p: '🍎', n: 5 }, { p: '🥕', n: 4 }], rot: 0, col: 5 }
    p.cells['13,3'] = { t: 'planta', col: 2 }
    p.cells['14,3'] = { t: 'lampara' }
    p.cells['15,3'] = { t: 'bread', it: [{ p: '🥐', n: 4 }], col: 7 }
    p.cells['16,3'] = { t: 'counter', rot: 0, col: 9 }
    EST.modoConstruir = null; EST.reconstruirPendiente = 1
    MM().paso(0.05)
    expect(EST.reconstruirPendiente).toBeFalsy()
  })
  it('puerta: F cerca de la puerta cierra el local y de noche el cielo se pinta', async () => {
    const { EST } = await import('./nucleo')
    const { alternarLocal, accionPuerta } = await import('./puerta')
    const { esTransitable } = await import('./mundo')
    const { columnaPuerta, filaPuerta } = await import('./estado')
    const p = MM().get()
    p.px = columnaPuerta(); p.py = filaPuerta() - 2
    p.open = true
    accionPuerta()
    expect(p.open).toBe(false)
    // cerrada: desde ADENTRO el jugador sí puede salir; desde la calle no puede entrar
    expect(esTransitable(columnaPuerta(), filaPuerta(), 1)).toBe(true)
    p.py = filaPuerta() + 1
    expect(esTransitable(columnaPuerta(), filaPuerta(), 1)).toBe(false)
    expect(esTransitable(columnaPuerta(), filaPuerta())).toBe(true)
    p.py = filaPuerta() - 2
    alternarLocal()
    expect(p.open).toBe(true)
    expect(esTransitable(columnaPuerta(), filaPuerta(), 1)).toBe(true)
    p.t = 300; MM().paso(0.05)
    expect(document.getElementById('ci')!.textContent).toBe('🌙')
  })
  it('muelle: afuera de la puerta trasera del almacén, accesible solo para el jugador', async () => {
    const { esTransitable } = await import('./mundo')
    const { posicionMuelle } = await import('./almacen')
    const { PUERTA_TRASERA } = await import('./limites')
    const [mx, my] = posicionMuelle()
    expect(mx).toBeLessThan(PUERTA_TRASERA.x)
    expect(esTransitable(PUERTA_TRASERA.x, PUERTA_TRASERA.y, 1)).toBe(true)
    expect(esTransitable(PUERTA_TRASERA.x, PUERTA_TRASERA.y)).toBe(false)
    expect(esTransitable(Math.round(mx), Math.round(my), 1)).toBe(true)
    expect(esTransitable(PUERTA_TRASERA.x, PUERTA_TRASERA.y + 1, 1)).toBe(false) // el resto del muro sigue cerrado
  })
  it('menú: M abre, ↑/↓ mueven la selección, Esc cierra; Construir y Ampliar ya no están dentro del menú', async () => {
    const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    const { EST } = await import('./nucleo')
    EST.prologoActivo = false; EST.tutorialActivo = false
    const mp = document.getElementById('mp')!
    expect(mp.classList.contains('o')).toBe(false)
    press('m')
    expect(mp.classList.contains('o')).toBe(true)
    expect(document.activeElement?.id).toBe('mcont')
    press('ArrowDown')
    expect(document.activeElement?.id).toBe('hq')
    press('ArrowDown')
    expect(document.activeElement?.id).toBe('mcod')
    press('ArrowDown')
    expect(document.activeElement?.id).toBe('msal')
    press('ArrowDown')
    expect(document.activeElement?.id).toBe('mcont') // da la vuelta
    press('Escape')
    expect(mp.classList.contains('o')).toBe(false)
    expect(document.querySelector('#mp #bld, #mp #exp')).toBeNull()
    expect(document.querySelector('#menu #bld')).not.toBeNull()
  })
  it('cámara con flechas: las flechas giran la cámara y no mueven al jugador', async () => {
    const { EST } = await import('./nucleo')
    localStorage.setItem('mm-ajustes', JSON.stringify({ sens: 1, camara: 'flechas' }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'mm-ajustes' }))
    const p = MM().get()
    const g0 = EST.giro, x0 = p.px, y0 = p.py
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
    for (let i = 0; i < 10; i++) MM().paso(0.05)
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft', bubbles: true }))
    expect(EST.giro).toBeGreaterThan(g0)
    expect(p.px).toBe(x0); expect(p.py).toBe(y0)
    localStorage.setItem('mm-ajustes', JSON.stringify({ sens: 1, camara: 'mouse' }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'mm-ajustes' }))
  })
  it('código de pruebas: +$999,999 y 10 días; uno incorrecto no hace nada', async () => {
    const { aplicarCodigo } = await import('./menu')
    const p = MM().get()
    const m0 = p.m, d0 = p.day
    expect(aplicarCodigo('nada')).toBe(false)
    expect(p.m).toBe(m0)
    expect(aplicarCodigo(' pruebas ')).toBe(true)
    expect(p.m).toBe(m0 + 999999)
    expect(p.day).toBe(d0 + 10)
    expect(p.t).toBe(0)
  })
  it('almacén: desde la calle el jugador llega a la puerta trasera y al interior aunque el local esté cerrado', async () => {
    const { esTransitable } = await import('./mundo')
    const { filaCalle, columnaPuerta } = await import('./estado')
    const p = MM().get()
    p.open = false
    const ok = (x: number, y: number) => esTransitable(x, y, 1)
    const ini: [number, number] = [columnaPuerta(), filaCalle()]
    const vistos = new Set([ini.join()]), cola = [ini]
    while (cola.length) {
      const [x, y] = cola.shift()!
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n: [number, number] = [x + dx, y + dy]
        if (!vistos.has(n.join()) && ok(n[0], n[1])) { vistos.add(n.join()); cola.push(n) }
      }
    }
    expect(vistos.has('-5,3')).toBe(true)   // puerta trasera
    expect(vistos.has('-4,3')).toBe(true)   // dentro del almacén
    expect(vistos.has('0,3')).toBe(true)    // puerta interior hacia el mercado
  })
  it('conserje: sin basura patrulla el local en vez de quedarse en la puerta; con basura va a limpiarla', async () => {
    const { EST } = await import('./nucleo')
    const { columnaPuerta, filaPuerta, limitesActuales } = await import('./estado')
    const p = MM().get()
    EST.prologoActivo = false; EST.tutorialActivo = false
    p.day = 20; p.open = true; p.t = 10; p.mess = {}
    p.staff.l1 = { lv: 1, on: 1 }
    const L = limitesActuales()
    const visitadas = new Set<string>()
    let maxLejos = 0
    for (let i = 0; i < 900; i++) {
      MM().paso(0.1)
      p.t = 10
      const a = EST.ayudantes.l1
      if (!a) continue
      visitadas.add(Math.round(a.x) + ',' + Math.round(a.y))
      maxLejos = Math.max(maxLejos, Math.hypot(a.x - columnaPuerta(), a.y - filaPuerta()))
      expect(a.x).toBeGreaterThanOrEqual(L.x0 - 1); expect(a.x).toBeLessThanOrEqual(L.x1 + 1)
      expect(a.y).toBeGreaterThanOrEqual(L.y0 - 1); expect(a.y).toBeLessThanOrEqual(filaPuerta() + 1)
    }
    expect(visitadas.size).toBeGreaterThan(8)
    expect(maxLejos).toBeGreaterThan(3)
    p.mess['3,3'] = 1
    for (let i = 0; i < 300 && p.mess['3,3']; i++) { MM().paso(0.1); p.t = 10 }
    expect(p.mess['3,3']).toBeUndefined()
  })
  it('rendimiento: la tienda fusiona sus piezas estáticas en pocas mallas', async () => {
    const { escena } = await import('./escena')
    let mallas = 0
    escena.traverse(o => { if (o.isMesh) mallas++ })
    expect(mallas).toBeLessThan(180)
  })
  it('ratón: con la compu (u otra pantalla) abierta el puntero NO se vuelve a capturar; sin pantallas, sí', async () => {
    const { EST } = await import('./nucleo')
    const { lienzo } = await import('./escena')
    EST.prologoActivo = false; EST.tutorialActivo = false
    const rl = vi.fn()
    lienzo.requestPointerLock = rl
    const clic = () => {
      lienzo.dispatchEvent(new MouseEvent('pointerdown', { clientX: 5, clientY: 5, bubbles: true }))
      lienzo.dispatchEvent(new MouseEvent('pointerup', { clientX: 5, clientY: 5, bubbles: true }))
    }
    EST.cajaAbierta = { c: null, g: 0, b: [], man: 1 }
    clic()
    expect(rl).not.toHaveBeenCalled()
    EST.cajaAbierta = null
    EST.ampliarAbierto = {}
    clic()
    expect(rl).not.toHaveBeenCalled()
    EST.ampliarAbierto = null
    clic()
    // (jsdom simula un dispositivo táctil: allí el motor nunca captura el puntero, así que solo se comprueba en un navegador de escritorio)
    if (!('ontouchstart' in window)) expect(rl).toHaveBeenCalledTimes(1)
  })
  it('compu: clic fuera del monitor cierra la pantalla y las cajas ya no llevan el emoji 💳', async () => {
    const { EST } = await import('./nucleo')
    const { abrirCaja } = await import('./computadora')
    abrirCaja()
    expect(EST.cajaAbierta).toBeTruthy()
    document.getElementById('pos')!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(EST.cajaAbierta).toBeNull()
    expect(document.getElementById('pos')!.hidden).toBe(true)
    let tarjetas = 0
    const { escena } = await import('./escena')
    escena.traverse(o => { if (o.isSprite && o.material.map && o.material.map.image && o.material.map.image._emoji === '💳') tarjetas++ })
    expect(tarjetas).toBe(0)
  })
})
