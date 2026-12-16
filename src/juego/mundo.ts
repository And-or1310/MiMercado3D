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
import { PATIO, PUERTA_TRASERA, X_MIN_MAPA } from './limites'
import { materialLambert } from './escena'
import { bloque, ruido, texturaCanvas } from './piezas'
import { dibujarParedMaterial } from './materiales'

export const textoInteraccion = g => !g ? '' : g.t == 'mapache' ? '⌨️ ENTER · ¡GOLPEA AL MAPACHE! 🦝' : g.t == 'mapacheFuera' ? 'Mírala de frente 🦝' : g.t == 'caja' ? 'E: usar la computadora 💻' : g.t == 'mess' ? 'Mantén E: limpiar 💩' : g.t == 'box' ? g.b.loc == 'dock' ? 'E: cargar caja ' + g.b.p + ' (' + g.b.n + ' pzas) → llévala al almacén' : 'E: ABRIR caja ' + g.b.p + ' (' + g.b.n + ' pzas)' : g.t == 'rack' ? 'E: guardar caja en este estante' : g.t == 'dockput' ? 'E: dejar caja en el muelle' : 'E: acomodar ' + (EST.seleccion || '📦') + ' (' + totalPiezas(EST.partida.cells[g.k]) + '/' + CAPACIDAD[EST.partida.cells[g.k].t] + ') · solo ' + PERMITIDOS[EST.partida.cells[g.k].t].join('');
// ---------- juego ----------

export
// ---------- juego ----------
const clavesEstantes = () => Object.keys(EST.partida.cells).filter(k => esMuebleDeProductos(EST.partida.cells[k].t));

export const clavesCajas = () => Object.keys(EST.partida.cells).filter(k => EST.partida.cells[k].t == 'counter').map(k => k.split(',').map(Number));

const dentroDelAlmacen = (x, y) => x >= -4 && x <= -1 && y >= 1 && y <= 4;

export function esTransitable(x, y, pl) {
  if (x < X_MIN_MAPA || y < Y_MIN_MAPA || x >= ANCHO_MAPA || y >= ALTO_MAPA) return false;
  if (dentroDelAlmacen(x, y)) return !!pl && y != 1 && y != 4;
  // puerta trasera del almacén: siempre abierta, solo el jugador
  if (x == PUERTA_TRASERA.x && y == PUERTA_TRASERA.y) return !!pl;
  if (x == 0 && y == 3) return !!pl;
  // patio de entregas (junto al muelle) y calle del lado izquierdo: solo el jugador
  if (x < 0) return !!pl && (x <= PATIO.x1 && y >= PATIO.y0 && y < limitesActuales().y1 + 2 || y >= limitesActuales().y1 + 2);
  const c = EST.partida.cells[x + ',' + y];
  if (c && MUEBLES[c.t][2]) return false;
  // puerta de cristal: cerrada, el jugador no puede ENTRAR desde la calle (los clientes que ya estaban dentro sí salen),
  // pero desde adentro siempre puede SALIR.
  const jugadorAdentro = EST.partida.py < filaPuerta() + .5;
  return dentroDelLocal(x, y) || x == columnaPuerta() && y == filaPuerta() && (!pl || EST.partida.open || jugadorAdentro) || y >= filaCalle();
}

/** Camino BFS por celdas. Si `b` es inalcanzable devuelve [b] (los clientes caminan en línea recta) o null con `estricto`. */
export function buscarCamino(a, b, estricto) {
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
  if (!c) return estricto ? null : [b];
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

const dibujarPared = (x, s) => dibujarParedMaterial(x, s, COLORES_PARED[EST.partida.wall]);

export const texturaPared = len => texturaCanvas('wm2' + EST.partida.wall, 128, dibujarPared, len / 3, 1);

export function arbol(x, z) {
  bloque(.5, 2, .5, 0x7a4a21, x, 1, z);
  const l = new Mesh(new SphereGeometry(1.5, 10, 8), materialLambert(0x3f9e4d));
  l.position.set(x, 3, z);
  EST.grupoTienda.add(l);
}
