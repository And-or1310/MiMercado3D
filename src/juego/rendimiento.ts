// @ts-nocheck
/**
 * Rendimiento — Métricas de FPS, calidad adaptativa y panel de rendimiento (F3).
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { RESOLUCION_MAX, ajustarTamano, renderizador } from './escena'

export const metricasFrame = {
  ft: new Float32Array(120),
  up: new Float32Array(120),
  i: 0
};

export const calidadAdaptativa = {
  e: 16.7,
  cool: 0,
  up: 0,
  min: .7,
  on: true
};

export const INTERVALO_FRAME = 1000 / 60;

export function adaptarCalidad(ms, now) {
  if (!calidadAdaptativa.on || now < calidadAdaptativa.cool) return;
  if (calidadAdaptativa.e > 24 && EST.resolucion > calidadAdaptativa.min + .01) {
    EST.resolucion = Math.max(calidadAdaptativa.min, EST.resolucion - .15);
    calidadAdaptativa.cool = now + 4000;
    calidadAdaptativa.up = now + 20000;
    ajustarTamano();
  } else if (calidadAdaptativa.e < 18.5 && EST.resolucion < RESOLUCION_MAX - .01 && now > calidadAdaptativa.up) {
    EST.resolucion = Math.min(RESOLUCION_MAX, EST.resolucion + .1);
    calidadAdaptativa.cool = now + 8000;
    ajustarTamano();
  }
}

export function arrancarRendimiento() {
  /* ---- Panel de rendimiento: F3 o abrir con ?perf=1 ---- */
  (function () {
    let vis = false;
    const el = document.createElement('pre');
    el.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99999;margin:0;padding:6px 8px;background:rgba(0,0,0,.75);color:#9f9;font:11px/1.35 monospace;border-radius:6px;pointer-events:none;white-space:pre;display:none';
    document.body.appendChild(el);
    const set = v => {
      vis = v;
      el.style.display = v ? 'block' : 'none';
      try {
        localStorage.setItem('mmperf', v ? '1' : '0');
      } catch (e) {}
    };
    addEventListener('keydown', e => {
      if (e.key === 'F3') {
        e.preventDefault();
        set(!vis);
      }
    });
    addEventListener('keydown', e => {
      if (e.key === 'F4' && vis) {
        e.preventDefault();
        calidadAdaptativa.on = !calidadAdaptativa.on;
      }
    });
    let on = /[?&]perf=1/.test(location.search);
    try {
      on = on || localStorage.getItem('mmperf') === '1';
    } catch (e) {}
    if (on) set(true);
    const q = (a, p) => {
      const b = Array.from(a).sort((x, y) => x - y);
      return b[Math.min(b.length - 1, Math.floor(b.length * p))];
    };
    setInterval(() => {
      if (!vis || metricasFrame.i < 30) return;
      const f = Array.from(metricasFrame.ft),
        a = f.reduce((x, y) => x + y, 0) / f.length,
        i = renderizador.info,
        m = performance.memory;
      el.textContent = 'FPS ' + (1000 / a).toFixed(0) + '   frame ' + a.toFixed(1) + 'ms  p95 ' + q(f, .95).toFixed(1) + '  peor ' + Math.max(...f).toFixed(1) + '\n' + 'update() ' + (Array.from(metricasFrame.up).reduce((x, y) => x + y, 0) / 120).toFixed(2) + 'ms   resolución x' + EST.resolucion.toFixed(2) + (calidadAdaptativa.on ? ' (auto)' : ' (fija)') + '\n' + 'geometrías ' + i.memory.geometries + '  texturas ' + i.memory.textures + '\n' + 'draw calls ' + i.render.calls + '  triángulos ' + i.render.triangles + (m ? '\nmemoria JS ' + (m.usedJSHeapSize / 1048576).toFixed(1) + ' MB' : '') + '\nF3 ocultar · F4 auto-calidad';
    }, 500);
  })();
}

