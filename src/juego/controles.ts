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

export function arrancarControles() {
  addEventListener('keydown', e => {
    if (e.target.tagName == 'INPUT') return;
    const k = teclaDe(e);
    if (k) {
      EST.teclas[k] = 1;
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
    if (k) EST.teclas[k] = 0;
    if (esTeclaAccion(e)) pulsado.e = 0;
  });
  addEventListener('blur', () => {
    EST.teclas = {};
    pulsado.e = 0;
    pulsado.p = 0;
  });
  addEventListener('keydown', e => {
    if (e.target.tagName == 'INPUT') return;
    if (e.key == 'Enter') golpearMapache();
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
    if (e.key == 'm' || e.key == 'M') $('mb').click();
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

