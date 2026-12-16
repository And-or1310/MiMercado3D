// @ts-nocheck
/**
 * Menú — Menú de pausa centrado (M / ☰): Continuar, Tutorial, Guardar y salir.
 * Se maneja con teclado: ↑/↓ (o W/S) mueven la selección, Enter elige, M o Esc lo cierran.
 * «Guardar y salir» guarda y avisa a la app (React) para volver al menú de inicio.
 */
import { EST } from './nucleo'
import { $ } from './datos'
import { guardarLocal, mostrarMensaje } from './estado'
import { actualizarInterfaz } from './actualizar'
import { ocultarResumenDia } from './resumenDia'

export const menuAbierto = () => $('mp').classList.contains('o')

const botonesMenu = () => [...document.querySelectorAll('#mp .mpc button')].filter(b => !b.closest('[hidden]'))

export function abrirMenu() {
  $('mp').classList.add('o')
  try {
    document.exitPointerLock()
  } catch (e) {}
  EST.teclas = {}
  EST.giroTeclas = {}
  const b = $('mcont')
  if (b) b.focus()
}

export function cerrarMenu() {
  $('mp').classList.remove('o')
  const a = document.activeElement
  if (a && a.closest && a.closest('#mp')) a.blur()
  try {
    window.focus()
  } catch (e) {}
}

export const alternarMenu = () => menuAbierto() ? cerrarMenu() : abrirMenu()

/** Teclas con el menú abierto. Devuelve true si la tecla se consumió. */
export function manejarTeclaMenu(e) {
  const k = (e.key || '').toLowerCase()
  if (k == 'escape' || k == 'm') {
    if (!e.repeat) cerrarMenu()
    e.preventDefault()
    return true
  }
  if (k == 'arrowdown' || k == 'arrowup' || k == 's' || k == 'w') {
    const l = botonesMenu(),
      i = l.indexOf(document.activeElement),
      d = k == 'arrowdown' || k == 's' ? 1 : -1
    l[(i + d + l.length) % l.length].focus()
    e.preventDefault()
    return true
  }
  if (k == 'enter' || k == ' ') {
    // el botón enfocado se activa solo; si no hay ninguno, elegimos el primero
    if (!document.activeElement || !document.activeElement.closest || !document.activeElement.closest('#mp')) {
      $('mcont').click()
      e.preventDefault()
    }
    return true
  }
  return true
}

export function guardarYSalir() {
  guardarLocal()
  cerrarMenu()
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({
      mm: 'salir'
    }, location.origin)
  } else mostrarMensaje('💾 Partida guardada')
}

/** Código de pruebas: +$999,999 y adelanta 10 días (amanece en el día siguiente + 10). */
export const CODIGO_PRUEBAS = 'PRUEBAS'
export const DINERO_PRUEBAS = 999999
export const DIAS_PRUEBAS = 10

export function aplicarCodigo(texto) {
  const c = String(texto || '').trim().toUpperCase()
  if (!c) return false
  if (c != CODIGO_PRUEBAS) {
    mostrarMensaje('Código incorrecto 😕')
    return false
  }
  const p = EST.partida
  p.m += DINERO_PRUEBAS
  p.day += DIAS_PRUEBAS
  p.t = 0
  p.nc = 0
  ocultarResumenDia()
  guardarLocal()
  actualizarInterfaz()
  mostrarMensaje('🔑 Código aplicado: +$' + DINERO_PRUEBAS.toLocaleString('en-US') + ' y ya estás en el día ' + p.day)
  return true
}

export function pedirCodigo() {
  cerrarMenu()
  const t = typeof prompt == 'function' ? prompt('🔑 Escribe el código de pruebas:') : ''
  if (t) aplicarCodigo(t)
}

export function arrancarMenu() {
  $('mcod').onclick = pedirCodigo
  $('mb').onclick = alternarMenu
  $('mcont').onclick = cerrarMenu
  $('msal').onclick = guardarYSalir
}
