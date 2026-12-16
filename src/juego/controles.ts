// @ts-nocheck
/**
 * Controles — Teclado y botones táctiles.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, PRODUCTOS } from './datos'
import { golpearMapache } from './mapache'
import { pulsado } from './mundo'
import { cerrarCaja } from './computadora'
import { cancelarMovimiento, ejecutarAccion } from './interaccion'
import { actualizarInterfaz } from './actualizar'
import { accionPuerta } from './puerta'
import { camaraConFlechas } from './ajustes'
import { abrirMenu, alternarMenu, manejarTeclaMenu, menuAbierto } from './menu'

const MAPA_TECLAS = {
  ArrowUp: 'u',
  w: 'u',
  ArrowDown: 'd',
  s: 'd',
  ArrowLeft: 'l',
  a: 'l',
  ArrowRight: 'r',
  d: 'r'
};

const teclaDe = e => MAPA_TECLAS[e.key] || MAPA_TECLAS[(e.key || '').toLowerCase()];

const esTeclaAccion = e => (e.key || '').toLowerCase() == 'e' || e.key == ' ';

EST.giroTeclas = {};

const esFlecha = e => (e.key || '').startsWith('Arrow');

export function arrancarControles() {
  addEventListener('keydown', e => {
    if (e.target.tagName == 'INPUT') return;
    // M abre/cierra el menú (no durante el prólogo ni el tutorial); con el menú abierto las teclas son del menú
    if ((e.key || '').toLowerCase() == 'm' && !EST.prologoActivo && !EST.tutorialActivo) {
      if (!e.repeat) alternarMenu();
      e.preventDefault();
      return;
    }
    if (menuAbierto()) return void manejarTeclaMenu(e);
    const k = teclaDe(e);
    if (k) {
      // «cámara con flechas»: las flechas giran la cámara y WASD camina
      if (esFlecha(e) && camaraConFlechas()) EST.giroTeclas[k] = 1;else EST.teclas[k] = 1;
      e.preventDefault();
    }
    if (esTeclaAccion(e)) {
      pulsado.e = 1;
      if (!e.repeat) ejecutarAccion();
      e.preventDefault();
    }
  });
  addEventListener('keyup', e => {
    const k = teclaDe(e);
    if (k) {
      EST.giroTeclas[k] = 0;
      if (!(esFlecha(e) && camaraConFlechas())) EST.teclas[k] = 0;
    }
    if (esTeclaAccion(e)) pulsado.e = 0;
  });
  addEventListener('blur', () => {
    EST.teclas = {};
    EST.giroTeclas = {};
    pulsado.e = 0;
    pulsado.p = 0;
  });
  addEventListener('keydown', e => {
    if (e.target.tagName == 'INPUT') return;
    if (menuAbierto()) return;
    if (e.key == 'Enter') golpearMapache();
    // B: construir (equivale al botón 🔨); no con la compu, el tutorial, el prólogo ni la ampliación abiertos
    if ((e.key == 'b' || e.key == 'B') && !e.repeat && !e.ctrlKey && !e.metaKey && !EST.cajaAbierta && !EST.tutorialActivo && !EST.prologoActivo && !EST.ampliarAbierto) $('bld').click();
    if ((e.key == 'f' || e.key == 'F') && !e.repeat && !EST.cajaAbierta && !EST.tutorialActivo && !EST.ampliarAbierto) accionPuerta();
    if ((e.key == 'r' || e.key == 'R') && EST.modoConstruir) {
      EST.rotacionConstruir = (EST.rotacionConstruir + 1) % 4;
    }
    if (e.key == 'Escape' && EST.cajaAbierta) cerrarCaja();
    if (e.key == 'Escape' && EST.modoConstruir && !EST.cajaAbierta && !EST.tutorialActivo) {
      if (!cancelarMovimiento()) {
        EST.modoConstruir = null;
        actualizarInterfaz();
      }
    }
    if (e.key >= '1' && e.key <= '8' && !EST.tutorialActivo) {
      const hv = Object.keys(PRODUCTOS).filter(x => EST.partida.inv[x] > 0);
      if (hv[e.key - 1]) {
        EST.seleccion = hv[e.key - 1];
        actualizarInterfaz();
      }
    }
  });
  document.querySelectorAll('[data-d]').forEach(b => {
    const d = b.dataset.d;
    b.onpointerdown = e => {
      e.stopPropagation();
      EST.teclas[d] = 1;
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => EST.teclas[d] = 0;
  });
  $('e').onpointerdown = e => {
    e.stopPropagation();
    pulsado.e = 1;
    ejecutarAccion();
  };
  $('e').onpointerup = $('e').onpointerleave = $('e').onpointercancel = () => {
    pulsado.e = 0;
  };
}

