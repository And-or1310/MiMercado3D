// @ts-nocheck
/**
 * Mundo — Rejilla del mapa, caminos (BFS), pausa, limpieza, pared y árboles.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { Mesh, SphereGeometry } from 'three'
import { EST } from './nucleo'
import { $, ALTO_MAPA, ANCHO_MAPA, CAPACIDAD, COLORES_PARED, MUEBLES, PERMITIDOS, esMuebleDeProductos, totalPiezas } from './datos'
import { columnaPuerta, dentroDelLocal, filaCalle, filaPuerta, limitesActuales } from './estado'
import { Y_MIN_MAPA } from './geometriaLocal'
import { materialLambert } from './escena'
import { bloque, ruido, texturaCanvas } from './piezas'

export const textoInteraccion = g => !g ? '' : g.t == 'mapache' ? '⌨️ ENTER · ¡GOLPEA AL MAPACHE! 🦝' : g.t == 'mapacheFuera' ? 'Mírala de frente 🦝' : g.t == 'caja' ? 'E: usar la computadora 💻' : g.t == 'mess' ? 'Mantén E: limpiar 💩' : g.t == 'box' ? g.b.loc == 'dock' ? 'E: cargar caja ' + g.b.p + ' (' + g.b.n + ' pzas) → llévala al almacén' : 'E: ABRIR caja ' + g.b.p + ' (' + g.b.n + ' pzas)' : g.t == 'rack' ? 'E: guardar caja en este estante' : g.t == 'dockput' ? 'E: dejar caja en el muelle' : 'E: acomodar ' + (EST.seleccion || '📦') + ' (' + totalPiezas(EST.partida.cells[g.k]) + '/' + CAPACIDAD[EST.partida.cells[g.k].t] + ') · solo ' + PERMITIDOS[EST.partida.cells[g.k].t].join('');
// ---------- juego ----------

export
// ---------- juego ----------
const clavesEstantes = () => Object.keys(EST.partida.cells).filter(k => esMuebleDeProductos(EST.partida.cells[k].t));

export const clavesCajas = () => Object.keys(EST.partida.cells).filter(k => EST.partida.cells[k].t == 'counter').map(k => k.split(',').map(Number));

const dentroDelAlmacen = (x, y) => x >= -4 && x <= -1 && y >= 1 && y <= 4;

export function esTransitable(x, y, pl) {
  if (x < -4 || y < Y_MIN_MAPA || x >= ANCHO_MAPA || y >= ALTO_MAPA) return false;
  if (dentroDelAlmacen(x, y)) return !!pl && y != 1 && y != 4;
  if (y == limitesActuales().y1 + 3 && (x == limitesActuales().x1 + 3 || x == limitesActuales().x1 + 4)) return false;
  if (x == 0 && y == 3) return !!pl;
  if (x < 0) return false;
  const c = EST.partida.cells[x + ',' + y];
  if (c && MUEBLES[c.t][2]) return false;
  // puerta de cristal: cerrada, el jugador no pasa (los clientes que ya estaban dentro sí pueden salir)
  return dentroDelLocal(x, y) || x == columnaPuerta() && y == filaPuerta() && (!pl || EST.partida.open) || y >= filaCalle();
}

export function buscarCamino(a, b) {
  const q = [[a[0], a[1]]],
    pr = {};
  pr[a] = null;
  while (q.length) {
    const [x, y] = q.shift();
    if (x == b[0] && y == b[1]) break;
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + ax,
        ny = y + ay,
        k = nx + ',' + ny;
      if (!(k in pr) && esTransitable(nx, ny)) {
        pr[k] = [x, y];
        q.push([nx, ny]);
      }
    }
  }
  const p = [];
  let c = pr[b.join(',')] !== undefined ? b : null;
  if (!c) return [b];
  while (c && !(c[0] == a[0] && c[1] == a[1])) {
    p.unshift(c);
    c = pr[c.join(',')];
  }
  return p;
}

export const irA = (c, x, y) => c.path = buscarCamino([Math.round(c.x), Math.round(c.y)], [x, y]);

export const salirDelLocal = (c, e) => {
  c.st = 'leave';
  if (e) c.e = e;
  irA(c, columnaPuerta(), filaCalle());
  c.path.push(...buscarCamino([columnaPuerta(), filaCalle()], [ANCHO_MAPA - 1, filaCalle()]));
};

EST.cajaAbierta = null;

EST.tiempoAnimacion = 0;

export let DURACION_DIA = 240;

export let pulsado = {
  e: 0,
  p: 0
};

EST.limpieza = null;

export const TIEMPO_LIMPIEZA = .7;

export const accionPulsada = () => pulsado.e || pulsado.p;

export const iniciarLimpieza = k => {
  if (!EST.limpieza || EST.limpieza.k != k) EST.limpieza = {
    k,
    t: 0
  };
};

export const juegoPausado = () => EST.tutorialActivo || EST.cajaAbierta || EST.ampliarAbierto || $('mp').classList.contains('o');

export const simulacionPausada = () => EST.tutorialActivo || $('mp').classList.contains('o');

const dibujarPared = (x, s) => {
  x.fillStyle = COLORES_PARED[EST.partida.wall];
  x.fillRect(0, 0, s, s * .55);
  ruido(x, s, 'rgba(255,255,255,A)', .12, 100);
  x.fillStyle = 'rgba(0,0,0,.25)';
  x.fillRect(0, s * .55, s, s * .05);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    x.fillStyle = (i + j) % 2 ? '#f3ead7' : '#fbf5e6';
    x.fillRect(i * s / 4, s * .6 + j * s * .4 / 3, s / 4, s * .4 / 3);
    x.strokeStyle = 'rgba(120,100,80,.5)';
    x.strokeRect(i * s / 4, s * .6 + j * s * .4 / 3, s / 4, s * .4 / 3);
  }
  x.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 8; i++) {
    x.beginPath();
    x.moveTo(i * s / 8, s * .55);
    x.lineTo(i * s / 8 + s / 16, s * .6);
    x.lineTo(i * s / 8 + s / 8, s * .55);
    x.fill();
  }
};

export const texturaPared = len => texturaCanvas('wm' + EST.partida.wall, 64, dibujarPared, len / 3, 1);

export function arbol(x, z) {
  bloque(.5, 2, .5, 0x7a4a21, x, 1, z);
  const l = new Mesh(new SphereGeometry(1.5, 10, 8), materialLambert(0x3f9e4d));
  l.position.set(x, 3, z);
  EST.grupoTienda.add(l);
}
