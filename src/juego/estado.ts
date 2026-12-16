// @ts-nocheck
/**
 * Estado — Carga de la partida guardada, variables de control, guardado local, mensajes y sonido.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, partidaNueva } from './datos'
import { migrarPartida } from './migracion'
import { columnaPuertaDe, dentroDeLimites, limitesLocal } from './limites'

EST.partida = undefined;

EST.seleccion = '🥤';

EST.modoConstruir = null;

// Mueble levantado en el modo «Mover»: { k, t }. NUNCA se guarda: el mueble sigue en su celda original (lote B1).
EST.moviendo = null;

EST.teclas = {};

EST.clientes = [];

let efectos = [];

EST.tiempoCliente = 2;

EST.tiempoLimpieza = 0;

EST.reconstruirPendiente = 1;

EST.giro = Math.PI;

EST.inclinacion = 0;

EST.contextoAudio = undefined;

EST.rotacionConstruir = 0;

// Color elegido en el menú de construir (índice de COLORES_MUEBLE; 0 = original). No se guarda.
EST.colorConstruir = 0;

EST.cantidadesPedido = {};

EST.mapache = null;

EST.tiempoMapache = 40;

EST.esperaMapache = 0;

// Los límites se calculan solo cuando cambia el tamaño (esTransitable los pide cientos de veces por búsqueda).
let _lim = null, _limSw, _limSh, _limX0, _limY0;

export const limitesActuales = () => {
  const p = EST.partida;
  if (!_lim || _limSw !== p.sw || _limSh !== p.sh || _limX0 !== p.x0 || _limY0 !== p.y0) {
    _lim = limitesLocal(p);
    _limSw = p.sw;
    _limSh = p.sh;
    _limX0 = p.x0;
    _limY0 = p.y0;
  }
  return _lim;
};

export const columnaPuerta = () => columnaPuertaDe(limitesActuales());

/** Fila de la puerta (justo afuera del local) y fila de la calle por donde entran y salen los clientes. */
export const filaPuerta = () => limitesActuales().y1 + 1;

export const filaCalle = () => limitesActuales().y1 + 2;

export const dentroDelLocal = (x, y) => dentroDeLimites(limitesActuales(), x, y);

export const guardarLocal = () => {
  try {
    localStorage.setItem('mm6', JSON.stringify(EST.partida));
  } catch (e) {}
};

export const mostrarMensaje = t => {
  const m = $('msg');
  m.textContent = t;
  m.className = (/😠|😕|No |Falta|Faltó|multa|Inspección|Ya tiene|Sin caja|Disponible|se cansó|Aún no|Ahí|Ese mueble|Máximo|escapó|Escapó|Mírala|Ocupado|lleno|fila de clientes/.test(t) ? 'bad ' : /\+\$|✅|🎉|¡Limpio|Desbloque|comprada|derrotado|exacto|Llegó|enviado|guardada|Abriste|Cargas|Contrataste|Subiste|Bajaste/.test(t) ? 'ok ' : '') + 's';
  // con la computadora abierta el aviso sale a la derecha para no taparla
  const pc = $('pos');
  if (pc && !pc.hidden) m.classList.add('apc');
  m.style.animation = 'none';
  void m.offsetWidth;
  m.style.animation = '';
  clearTimeout(mostrarMensaje.i);
  mostrarMensaje.i = setTimeout(() => m.classList.remove('s'), 3200);
};

export function pitido(f, d = .08) {
  try {
    EST.contextoAudio = EST.contextoAudio || new AudioContext();
    const o = EST.contextoAudio.createOscillator(),
      v = EST.contextoAudio.createGain();
    o.frequency.value = f;
    o.type = 'square';
    v.gain.value = .04;
    o.connect(v);
    v.connect(EST.contextoAudio.destination);
    o.start();
    o.stop(EST.contextoAudio.currentTime + d);
  } catch (e) {}
}
/** Campanita de la puerta: suena cuando entra un cliente. */
export function campanita() {
  pitido(1320, .06);
  setTimeout(() => pitido(1760, .12), 90);
}
// ---------- 3D ----------

export function arrancarEstado() {
  try {
    EST.partida = JSON.parse(localStorage.getItem('mm6'));
  } catch (e) {}
  EST.partida = EST.partida || partidaNueva();
  migrarPartida(EST.partida);
}

