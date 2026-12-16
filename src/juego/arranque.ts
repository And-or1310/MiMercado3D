// @ts-nocheck
/**
 * Arranque — Puente con React (window.MM), autoguardado y arranque final.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { guardarLocal } from './estado'
import { aplicarMejoras, dibujarEnCamino } from './computadora'
import { actualizarInterfaz, actualizarJuego, reiniciarPartida } from './actualizar'
import { iniciarPrologo } from './prologo'
import { pulsado } from './mundo'
import { reiniciarRelojBucle } from './bucle'



export function arrancarArranque() {
  window.MM = {
    save: guardarLocal,
    get: () => EST.partida,
    paso: dt => actualizarJuego(dt)
  };
  /* ---- Panel de rendimiento: F3 o abrir con ?perf=1 ---- */
  setInterval(guardarLocal, 5000);
  addEventListener('pagehide', guardarLocal);
  // Foco del teclado (lote A1): el iframe debe tener el foco para recibir WASD sin hacer clic.
  const reenfocar = () => {
    try {
      window.focus();
    } catch (e) {}
    EST.teclas = {};
    pulsado.e = 0;
    pulsado.p = 0;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      guardarLocal();
      EST.teclas = {};
      pulsado.e = 0;
      pulsado.p = 0;
    } else {
      reenfocar();
      reiniciarRelojBucle();
    }
  });
  addEventListener('focus', reenfocar);
  addEventListener('pointerdown', () => {
    try {
      window.focus();
    } catch (e) {}
  }, true);
  setInterval(() => {
    if (EST.cajaAbierta && EST.pestana == 2) dibujarEnCamino();
  }, 500);
  aplicarMejoras();
  actualizarInterfaz();
  // acciones pedidas desde el menú de inicio (Ajustes): reiniciar la partida o ver el prólogo
  try {
    const acc = localStorage.getItem('mm-accion');
    if (acc) {
      localStorage.removeItem('mm-accion');
      if (acc == 'reiniciar') reiniciarPartida();else if (acc == 'prologo') iniciarPrologo(0);
    }
  } catch (e) {}
}

