// @ts-nocheck
/**
 * Bucle — Bucle principal de animación.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { $ } from './datos'
import { camara, escena, renderizador } from './escena'
import { simulacionPausada } from './mundo'
import { actualizarJuego } from './actualizar'
import { INTERVALO_FRAME, adaptarCalidad, calidadAdaptativa, metricasFrame } from './rendimiento'



/** Reloj del bucle (antes vivía como propiedades de la función `loop`). */
const reloj = { nx: undefined, l: 0, c: 0 };

/** Al volver a la pestaña el primer cuadro puede tardar ~1 s: se reinicia el reloj y la métrica de calidad
 *  para que no se dispare una bajada de resolución (lote A1). */
export function reiniciarRelojBucle() {
  reloj.nx = undefined;
  reloj.l = 0;
  calidadAdaptativa.e = 16.7;
}

export function arrancarBucle() {
  (function loop() {
    requestAnimationFrame(loop);
    const n = performance.now();
    if (reloj.nx === undefined) reloj.nx = n;
    if (n < reloj.nx - 2) return;
    reloj.nx += INTERVALO_FRAME;
    if (reloj.nx < n) reloj.nx = n;
    const ms = n - (reloj.l || n - INTERVALO_FRAME);
    const dt = Math.min(.05, ms / 1000);
    reloj.l = n;
    const u0 = performance.now();
    actualizarJuego(simulacionPausada() ? 0 : dt);
    const u1 = performance.now();
    if ((reloj.c = reloj.c + 1) % 2 === 0) renderizador.shadowMap.needsUpdate = true;
    renderizador.render(escena, camara);
    metricasFrame.ft[metricasFrame.i % 120] = ms;
    metricasFrame.up[metricasFrame.i % 120] = u1 - u0;
    metricasFrame.i++;
    calidadAdaptativa.e += (Math.min(ms, 100) - calidadAdaptativa.e) * .05;
    adaptarCalidad(ms, n);
  })();
  {
    const L = document.createElement('div');
    L.id = 'lft';
    $('w').appendChild(L);
    L.append(document.querySelector('.hud'), $('op'), $('rcw'), $('cy'));
  }
}

