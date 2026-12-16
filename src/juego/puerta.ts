// @ts-nocheck
/**
 * Puerta — Puerta de cristal del mercado, letrero ABIERTO/CERRADO y la tecla F para abrir o cerrar el local.
 *  · Abierto: las hojas de cristal se recogen en la pared y el jugador pasa.
 *  · Cerrado: las hojas cierran el hueco y el JUGADOR no puede ENTRAR desde la calle (pero siempre puede salir; los clientes que ya estaban dentro también).
 *  · El letrero cuelga de la puerta y se ve igual de dentro y de fuera (brilla de noche).
 * La lógica de paso está en mundo.ts (esTransitable); aquí solo se dibuja y se alterna el estado.
 */
import { BoxGeometry, CanvasTexture, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry } from 'three'
import { EST } from './nucleo'
import { columnaPuerta, filaPuerta, mostrarMensaje, pitido } from './estado'
import { bloque } from './piezas'

const RADIO_PUERTA = 3;

// ---------- 3D ----------
const geoHoja = new BoxGeometry(.96, 2.1, .05);
geoHoja._sh = 1;
const geoLetrero = new PlaneGeometry(1.15, .43);
geoLetrero._sh = 1;
const matCristal = new MeshLambertMaterial({
  color: 0x9fd8ff,
  transparent: true,
  opacity: .3
});
matCristal._sh = 1;

const cacheLetrero = {};

/** Material del letrero (texto en un canvas). Compartido: no se libera al reconstruir la tienda. */
function materialLetrero(abierto) {
  const k = abierto ? 'a' : 'c';
  if (cacheLetrero[k]) return cacheLetrero[k];
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = abierto ? '#1e8f4e' : '#a82437';
  x.beginPath();
  x.roundRect ? x.roundRect(4, 4, 248, 88, 16) : x.rect(4, 4, 248, 88);
  x.fill();
  x.lineWidth = 6;
  x.strokeStyle = '#fff';
  x.stroke();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = 'bold 46px system-ui, sans-serif';
  x.fillText(abierto ? 'ABIERTO' : 'CERRADO', 128, 40);
  x.font = 'bold 20px system-ui, sans-serif';
  x.fillText(abierto ? 'Pasa, estás en tu casa' : 'Vuelve más tarde', 128, 74);
  const m = new MeshBasicMaterial({
    map: new CanvasTexture(c),
    transparent: true
  });
  m._sh = 1;
  return cacheLetrero[k] = m;
}

/**
 * Dibuja la puerta de cristal en el hueco del frente (columna `d`, pared en z = Zw) con su letrero.
 * El hueco mide 2 de ancho (x: 2d−1 … 2d+1) y la pared 2 de fondo (z: Zw−1 … Zw+1).
 */
export function construirPuertaCristal(grupo, d, Zw, abierto) {
  const cx = 2 * d,
    zc = Zw + .55,
    off = abierto ? 1.46 : .5;
  // marco
  bloque(.1, 2.2, .3, 0x455a64, cx - 1, 1.1, Zw + .45);
  bloque(.1, 2.2, .3, 0x455a64, cx + 1, 1.1, Zw + .45);
  bloque(2.1, .1, .3, 0x455a64, cx, 2.15, Zw + .45);
  // hojas corredizas: abiertas se esconden dentro de la pared a cada lado
  [-1, 1].forEach(sg => {
    const h = new Mesh(geoHoja, matCristal);
    h.position.set(cx + sg * off, 1.05, zc);
    grupo.add(h);
    if (!abierto) bloque(.04, .55, .06, 0xcfd8dc, cx + sg * .1, 1.05, zc + .05);
  });
  // letrero colgado del dintel: una cara hacia afuera y otra hacia adentro (se lee bien desde los dos lados)
  const m = materialLetrero(abierto);
  [[1, 0], [-1, Math.PI]].forEach(([lado, giro]) => {
    const l = new Mesh(geoLetrero, m);
    l.position.set(cx, 1.85, Zw + lado * 1.03);
    l.rotation.y = giro;
    grupo.add(l);
  });
}

// ---------- lógica ----------
const celdaPuerta = () => [columnaPuerta(), filaPuerta()];

/** ¿El jugador está lo bastante cerca de la puerta para usar F? */
export function puertaCerca() {
  const [x, y] = celdaPuerta();
  return Math.hypot(EST.partida.px - x, EST.partida.py - y) < RADIO_PUERTA;
}

/** ¿El jugador está justo dentro del hueco de la puerta? (no se puede cerrar encima de él) */
export const jugadorEnPuerta = () => {
  const [x, y] = celdaPuerta();
  return Math.round(EST.partida.px) == x && Math.round(EST.partida.py) == y;
};

/** Abre o cierra el local. Lo usan la tecla F (cerca de la puerta) y el botón 🟢/🔴 de la pantalla. */
export function alternarLocal() {
  const p = EST.partida;
  if (p.open && jugadorEnPuerta()) return mostrarMensaje('Ocupado: sal del marco de la puerta para poder cerrar 🚪');
  p.open = !p.open;
  EST.reconstruirPendiente = 1;
  mostrarMensaje(p.open ? '🟢 ¡Local abierto! Entran clientes' : '🔴 Local cerrado: ya no entran clientes');
  pitido(p.open ? 700 : 300);
}

/** Tecla F. */
export function accionPuerta() {
  if (!puertaCerca()) return mostrarMensaje('Acércate a la puerta de cristal 🚪 y presiona F');
  alternarLocal();
}

/** Texto de ayuda para el recuadro de interacción cuando no hay otro objetivo. */
export const textoPuerta = () => puertaCerca() ? EST.partida.open ? 'F: cerrar el local 🚪' : 'F: abrir el local 🚪 (o entra por la puerta del almacén ◀)' : '';
