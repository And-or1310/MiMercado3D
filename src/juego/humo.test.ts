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
    expect(esTransitable(columnaPuerta(), filaPuerta(), 1)).toBe(false)
    expect(esTransitable(columnaPuerta(), filaPuerta())).toBe(true)
    alternarLocal()
    expect(p.open).toBe(true)
    expect(esTransitable(columnaPuerta(), filaPuerta(), 1)).toBe(true)
    p.t = 300; MM().paso(0.05)
    expect(document.getElementById('ci')!.textContent).toBe('🌙')
  })
})
