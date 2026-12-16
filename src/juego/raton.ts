// @ts-nocheck
/**
 * Raton — Ratón/táctil sobre el lienzo (mirar con el puntero).
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { lienzo } from './escena'
import { iniciarLimpieza, juegoPausado, pulsado } from './mundo'
import { ejecutarAccion, objetivoMirada } from './interaccion'
import { camaraConFlechas, leerAjustes } from './ajustes'

EST.toquePuntero = null;

EST.movimientoPuntero = 0;

export function arrancarRaton() {
  lienzo.addEventListener('pointerdown', e => {
    EST.toquePuntero = {
      x: e.clientX,
      y: e.clientY,
      ms: 0
    };
    EST.movimientoPuntero = 0;
    pulsado.p = 1;
    try {
      window.focus();
    } catch (e) {}
    if (!juegoPausado() && !EST.modoConstruir) {
      const g = objetivoMirada();
      if (g && g.t == 'mess') {
        iniciarLimpieza(g.k);
        EST.toquePuntero.ms = 1;
      }
    }
  });
  lienzo.addEventListener('pointermove', e => {
    const lk = document.pointerLockElement == lienzo;
    if (!lk && !EST.toquePuntero) return;
    // modo «cámara con flechas»: el ratón no gira la cámara (el dedo en pantalla táctil sí)
    if (e.pointerType == 'mouse' && camaraConFlechas()) return;
    let mx, my;
    if (lk) {
      mx = e.movementX;
      my = e.movementY;
    } else {
      mx = e.clientX - EST.toquePuntero.x;
      my = e.clientY - EST.toquePuntero.y;
      EST.toquePuntero.x = e.clientX;
      EST.toquePuntero.y = e.clientY;
    }
    EST.movimientoPuntero += Math.abs(mx) + Math.abs(my);
    const k = .005 * leerAjustes().sens;
    EST.giro -= mx * k;
    EST.inclinacion = Math.max(-1.2, Math.min(1.2, EST.inclinacion - my * k));
  });
  // soltar el botón fuera del lienzo (p. ej. sobre una pantalla que se abrió) no debe dejar la acción «pulsada»
  addEventListener('pointerup', () => {
    pulsado.p = 0;
  });
  addEventListener('blur', () => {
    pulsado.p = 0;
  });
  // el menú contextual del navegador no tiene nada que hacer en el juego
  lienzo.addEventListener('contextmenu', e => e.preventDefault());
  lienzo.addEventListener('pointercancel', () => {
    pulsado.p = 0;
    EST.toquePuntero = null;
  });
  lienzo.addEventListener('pointerup', () => {
    pulsado.p = 0;
    if (EST.toquePuntero && EST.movimientoPuntero < 6) {
      if (!EST.toquePuntero.ms) ejecutarAccion();
      try {
        // la acción pudo abrir la compu, la ampliación, el tutorial o el prólogo (que sueltan el ratón):
        // no se vuelve a capturar el puntero mientras haya una pantalla abierta
        if (!('ontouchstart' in window) && !camaraConFlechas() && !juegoPausado() && !EST.prologoActivo) lienzo.requestPointerLock();
      } catch (e) {}
    }
    EST.toquePuntero = null;
  });
}

