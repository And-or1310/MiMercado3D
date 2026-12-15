// @ts-nocheck
/**
 * Resumen del día — tarjeta que aparece al cerrar el negocio (8:00 PM): ventas, sueldos y resultado.
 * No pausa el juego; se cierra sola o al tocarla.
 */
import { $ } from './datos'

let temporizador = 0;

const dinero = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n));

export function mostrarResumenDia(d) {
  const el = $('cierre'),
    neto = d.ventas - d.sueldos;
  el.innerHTML = '<h3>🌙 Cierre del día ' + d.dia + '</h3>' + '<div class="rw2"><span>📈 Ventas de hoy</span><b class="' + (d.ventas >= 0 ? 'pos' : 'neg') + '">' + dinero(d.ventas) + '</b></div>' + '<div class="rw2"><span>👥 Sueldos' + (d.faltaron ? ' <small>(faltaron $' + d.faltaron + ')</small>' : '') + '</span><b class="neg">' + (d.sueldos ? '−$' + d.sueldos : '$0') + '</b></div>' + '<div class="rw2 tot"><span>Resultado</span><b class="' + (neto >= 0 ? 'pos' : 'neg') + '">' + dinero(neto) + '</b></div>' + '<div class="rw2"><span>⭐ Reputación</span><b>' + d.rep.toFixed(1) + '</b></div>' + '<small>Es de noche: surte, limpia y construye. 😴 Menú → Dormir para llegar al amanecer. (toca para cerrar)</small>';
  el.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => el.hidden = true, 14000);
  el.onclick = () => el.hidden = true;
}

export function ocultarResumenDia() {
  clearTimeout(temporizador);
  const el = $('cierre');
  if (el) el.hidden = true;
}
