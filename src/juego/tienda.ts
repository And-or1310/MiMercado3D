// @ts-nocheck
/**
 * Tienda — Reconstrucción completa de la tienda 3D, computadora del mostrador y mueble fantasma de construcción.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, PointLight, SphereGeometry } from 'three'
import { EST } from './nucleo'
import { COLORES_PARED, COLORES_PISO } from './datos'
import { columnaPuerta, limitesActuales } from './estado'
import { paredesLocal, pisoLocal } from './geometriaLocal'
import { escena, liberar, materialLambert, sprite } from './escena'
import { bloque, ruido, texturaCanvas, texturaPantallaPC, texturaTeclado } from './piezas'
import { construirCartelTienda, construirFruteria, construirGondola, construirIslaRefri, construirEstante, construirLampara, construirPanaderia, construirPlanta, construirRefri } from './muebles'
import { colorDe, oscurecer } from './coloresMuebles'
import { construirPuertaCristal } from './puerta'
import { construirAlmacen, construirMuelle } from './almacen'
import { arbol, texturaPared } from './mundo'
import { construirMarcasFila } from './marcasPiso'

/**
 * Computadora del mostrador. El operador (jugador o cajero) está detrás del mostrador, del lado −z;
 * la fila de clientes se forma hacia +z. Por eso la pantalla y el teclado miran hacia −z (lote A2).
 */
function modeloComputadora(fg) {
  const gr = 0x4a4a55;
  bloqueMueble(.46, .04, .32, gr, .15, 1.12, 0, fg);
  bloqueMueble(.09, .24, .09, gr, .15, 1.26, .06, fg);
  bloqueMueble(.8, .54, .08, 0x2b2b33, .15, 1.64, .05, fg);
  const sc2 = new Mesh(new PlaneGeometry(.7, .44), new MeshBasicMaterial({
    map: texturaPantallaPC()
  }));
  sc2.rotation.y = Math.PI;
  sc2.position.set(.15, 1.64, .005);
  fg.add(sc2);
  bloqueMueble(.04, .04, .02, 0x39d353, .5, 1.4, .005, fg);
  bloqueMueble(.52, .03, .2, 0x2c2c34, .15, 1.12, -.3, fg);
  const kb = new Mesh(new PlaneGeometry(.48, .16), new MeshBasicMaterial({
    map: texturaTeclado()
  }));
  kb.rotation.order = 'YXZ';
  kb.rotation.set(-Math.PI / 2, Math.PI, 0);
  kb.position.set(.15, 1.14, -.3);
  fg.add(kb);
  bloqueMueble(.07, .03, .11, 0x2c2c34, .55, 1.12, -.3, fg);
  bloqueMueble(.3, .18, .28, 0xe8e8ee, .74, 1.19, .12, fg);
  bloqueMueble(.2, .22, .02, 0xffffff, .74, 1.38, .12, fg);
  bloqueMueble(.12, .13, .17, 0x222222, -.2, 1.17, -.3, fg);
  bloqueMueble(.09, .02, .11, 0x2f7bff, -.2, 1.24, -.3, fg);
}

export function reconstruirTienda() {
  escena.remove(EST.grupoTienda);
  liberar(EST.grupoTienda);
  EST.grupoTienda = new Group();
  escena.add(EST.grupoTienda);
  const L = limitesActuales(),
    sw = EST.partida.sw,
    d = columnaPuerta(),
    P = paredesLocal(L, d),
    F = pisoLocal(L),
    Zw = P.zFrente;
  const pared = p => bloque(p.ancho, 3, p.fondo, texturaPared(p.largo), p.cx, 1.5, p.cz);
  bloque(200, .1, 200, texturaCanvas('g', 64, (x, s) => {
    x.fillStyle = '#5fae5a';
    x.fillRect(0, 0, s, s);
    ruido(x, s, 'rgba(30,90,30,A)', .6, 200);
    ruido(x, s, 'rgba(160,230,120,A)', .5, 120);
  }, 60, 60), 0, -.06, 0);
  bloque(60, .1, 5, texturaCanvas('sd', 64, (x, s) => {
    x.fillStyle = '#c4c4cc';
    x.fillRect(0, 0, s, s);
    x.strokeStyle = '#9a9aa4';
    x.lineWidth = 2;
    x.strokeRect(0, 0, s, s);
    ruido(x, s, 'rgba(0,0,0,A)', .15, 60);
  }, 30, 2.5), 0, -.04, Zw + 4);
  bloque(60, .1, 8, texturaCanvas('rd', 64, (x, s) => {
    x.fillStyle = '#45454d';
    x.fillRect(0, 0, s, s);
    ruido(x, s, 'rgba(255,255,255,A)', .1, 80);
    x.fillStyle = '#f5d142';
    x.fillRect(8, 30, 30, 4);
  }, 15, 1), 0, -.05, Zw + 9.5);
  const ft = texturaCanvas('f' + EST.partida.floor, 64, (x, s) => {
    x.fillStyle = COLORES_PISO[EST.partida.floor];
    x.fillRect(0, 0, s, s);
    x.fillStyle = 'rgba(0,0,0,.08)';
    x.fillRect(0, 0, s / 2, s / 2);
    x.fillRect(s / 2, s / 2, s / 2, s / 2);
    ruido(x, s, 'rgba(0,0,0,A)', .08, 80);
    x.strokeStyle = 'rgba(0,0,0,.25)';
    x.lineWidth = 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.strokeRect(i * s / 2, j * s / 2, s / 2, s / 2);
  }, sw / 2, EST.partida.sh / 2);
  const fl = new Mesh(new PlaneGeometry(F.ancho, F.fondo), new MeshLambertMaterial({
    map: ft
  }));
  fl.rotation.x = -Math.PI / 2;
  fl.position.set(F.cx, .01, F.cz);
  EST.grupoTienda.add(fl);
  construirMarcasFila();
  const wc = texturaCanvas('w' + EST.partida.wall, 64, (x, s) => {
    x.fillStyle = COLORES_PARED[EST.partida.wall];
    x.fillRect(0, 0, s, s);
    ruido(x, s, 'rgba(0,0,0,A)', .1, 120);
    x.fillStyle = 'rgba(255,255,255,.3)';
    x.fillRect(0, s * .12, s, s * .06);
    x.fillStyle = 'rgba(0,0,0,.35)';
    x.fillRect(0, s * .88, s, s * .12);
  });
  const wd = texturaCanvas('wd', 64, (x, s) => {
    x.fillStyle = '#b07a4a';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 14; i++) {
      x.fillStyle = 'rgba(60,30,10,' + Math.random() * .25 + ')';
      x.fillRect(0, Math.random() * s, s, 1.5);
    }
  });
  pared(P.atras);
  pared(P.izqFondo);
  pared(P.izqFrente);
  bloque(2, .8, 4, texturaPared(4), 0, 2.6, 5);
  pared(P.derecha);
  pared(P.frenteIzq);
  pared(P.frenteDer);
  bloque(2, .8, 2, texturaPared(2), 2 * d, 2.6, Zw);
  bloque(F.ancho, .2, F.fondo, texturaCanvas('c', 64, (x, s) => {
    x.fillStyle = '#f4f4f4';
    x.fillRect(0, 0, s, s);
    x.strokeStyle = '#cfcfcf';
    x.strokeRect(0, 0, s, s);
    x.fillStyle = '#fffbd0';
    x.fillRect(14, 14, 36, 36);
  }, sw / 2, EST.partida.sh / 2), F.cx, 3.1, F.cz);
  const pl = new PointLight(0xfff2cc, .5, 30);
  pl.position.set(F.cx, 2.8, F.cz);
  EST.grupoTienda.add(pl);
  construirCartelTienda();
  construirAlmacen();
  construirMuelle();
  construirPuertaCristal(EST.grupoTienda, d, Zw, !!EST.partida.open);
  const aw = bloque(2 * sw + 2, .15, 2.4, texturaCanvas('aw' + EST.partida.wall, 64, (x, s) => {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, s, s);
    x.fillStyle = COLORES_PARED[EST.partida.wall];
    x.fillRect(0, 0, s / 2, s);
  }, sw + 1, 1), L.x0 + L.x1, 3.25, Zw + 1.1);
  aw.rotation.x = .3;
  for (let i = 0; i < 10; i++) arbol(-14 + i * 7 + i % 2 * 2, -7 - i % 3 * 2 + 2 * (L.y0 - 1));
  arbol(-12, Zw + 1);
  arbol(2 * L.x1 + 14, Zw + 1);
  for (let i = 0; i < 4; i++) {
    const cl = sprite('☁️', 9);
    cl.position.set(-30 + i * 22, 24 + i % 2 * 5, -25);
    EST.grupoTienda.add(cl);
  }
  for (const k in EST.partida.cells) {
    if (EST.moviendo && EST.moviendo.k == k) continue;
    const [x, y] = k.split(',').map(Number),
      c = EST.partida.cells[k],
      X = 0,
      Z = 0,
      BX = bloqueMueble,
      fg = new Group();
    fg.position.set(2 * x, 0, 2 * y);
    fg.rotation.y = -(c.rot || 0) * Math.PI / 2;
    EST.grupoTienda.add(fg);
    const bx = (w, h, d, cl, px, py, pz) => BX(w, h, d, cl, px, py, pz, fg);
    if (c.t == 'shelf') construirEstante(c, bx, fg);else if (c.t == 'bread') construirPanaderia(c, bx, fg);else if (c.t == 'fridge') construirRefri(c, bx, fg);else if (c.t == 'gondola') construirGondola(c, bx, fg);else if (c.t == 'islaRefri') construirIslaRefri(c, bx, fg);else if (c.t == 'fruteria') construirFruteria(c, bx, fg);else if (c.t == 'planta') construirPlanta(c, bx, fg);else if (c.t == 'lampara') construirLampara(c, bx, fg);else if (c.t == 'counter') {
      const jar = new Mesh(new CylinderGeometry(.22, .22, .5, 12), new MeshLambertMaterial({
        color: 0x9fd8ff,
        transparent: true,
        opacity: .35
      }));
      jar.position.set(-.65, 1.35, .1);
      fg.add(jar);
      const fh = Math.max(.02, Math.min(1, EST.partida.tips / 150)) * .46,
        fi = new Mesh(new CylinderGeometry(.19, .19, fh, 12), materialLambert(0xffc800));
      fi.position.set(-.65, 1.1 + fh / 2, .1);
      fg.add(fi);
      const cc = colorDe(c);
      bx(1.8, 1, 1, cc != null ? cc : wd, X, .5, Z);
      bx(2, .1, 1.2, cc != null ? oscurecer(cc, .7) : 0x4e342e, X, 1.05, Z);
      modeloComputadora(fg);
      const s = sprite('💳', .6);
      s.position.set(X, 2, Z);
      fg.add(s);
    } else if (c.t == 'trash') {
      bx(.6, .8, .6, 0x607d8b, X, .4, Z);
      bx(.7, .12, .7, 0x455a64, X, .86, Z);
      bx(.3, .05, .1, 0xcfd8dc, X, .95, Z);
    } else if (c.t == 'seat') {
      const sc3 = colorDe(c);
      bx(1.6, .15, .7, sc3 != null ? sc3 : 0xb5651d, X, .5, Z);
      bx(1.6, .6, .12, sc3 != null ? oscurecer(sc3, .8) : 0x8d5524, X, .9, Z - .3);
      [-.7, .7].forEach(a => bx(.1, .5, .1, 0x333333, a, .25, Z));
    } else if (c.t == 'led') {
      bx(.12, 2.2, .12, 0x444444, X, 1.1, Z);
      bx(1.4, .6, .15, 0x111111, X, 2.3, Z);
      bx(1.2, .4, .05, 0x33ff99, X, 2.3, Z + .1);
    } else if (c.t == 'flower') {
      bx(.3, .4, .3, 0x6aa7ff, X, .2, Z);
      [0xff6fae, 0xffd24a, 0xff5a5a].forEach((cl, i) => {
        const f = new Mesh(new SphereGeometry(.14, 8, 6), materialLambert(cl));
        f.position.set(X + (i - 1) * .2, .6 + i % 2 * .12, Z);
        fg.add(f);
      });
    } else if (c.t == 'balloon') {
      bx(.4, .1, .4, 0x555555, X, .05, Z);
      [0xff4f6d, 0x4fc3ff, 0xffd24a].forEach((cl, i) => {
        bx(.02, 1.1, .02, 0xeeeeee, X + (i - 1) * .25, .6, Z);
        const f = new Mesh(new SphereGeometry(.28, 10, 8), materialLambert(cl));
        f.position.set(X + (i - 1) * .25, 1.4 + i % 2 * .2, Z);
        fg.add(f);
      });
    } else if (c.t == 'art') {
      bx(.1, 1.6, .1, 0x5d4037, X - .4, .8, Z);
      bx(.1, 1.6, .1, 0x5d4037, X + .4, .8, Z);
      bx(1.2, .9, .08, 0x8d6e63, X, 1.5, Z);
      bx(1.0, .7, .1, 0x7ec8e3, X, 1.5, Z + .02);
      bx(.5, .3, .12, 0xffb347, X, 1.4, Z + .04);
    } else if (c.t == 'bench') {
      bx(1.7, .55, .9, wd, X, .28, Z);
      [0xe53935, 0x7cb342, 0xfb8c00, 0xe53935, 0x7cb342, 0xfb8c00].forEach((cl, i) => {
        const fr = new Mesh(new SphereGeometry(.17, 8, 6), materialLambert(cl));
        fr.position.set(-.6 + i % 3 * .6, .7, i < 3 ? -.2 : .2);
        fg.add(fr);
      });
      bx(.06, 1.2, .06, 0x6d4c41, -.8, .9, -.4);
      bx(.06, 1.2, .06, 0x6d4c41, .8, .9, -.4);
      bx(1.8, .08, .9, 0xe53935, X, 1.5, -.1);
    } else bx(1.9, .03, 1.9, 0xc06c84, X, .04, Z);
  }
  for (const k in EST.partida.mess) {
    const [x, y] = k.split(',').map(Number),
      s = sprite('💩', .9);
    s.position.set(2 * x, .5, 2 * y);
    EST.grupoTienda.add(s);
  }
  const gh = bloque(1.9, .1, 1.9, 0x00ff00, 0, .1, 0);
  gh.material.transparent = true;
  gh.material.opacity = .45;
  EST.fantasma = gh;
  const ar = new Mesh(new ConeGeometry(.3, .7, 8), new MeshBasicMaterial({
    color: 0x3ecf6a
  }));
  ar.rotation.x = Math.PI / 2;
  ar.position.set(0, .6, 1.1);
  gh.add(ar);
  // Franja de fila que crearía una caja (lote B3): se estira en actualizarJuego, sin crear objetos por cuadro.
  const fila = new Mesh(geometriaFilaFantasma(), materialFilaFantasma());
  fila.rotation.x = -Math.PI / 2;
  fila.position.y = .02;
  fila.visible = false;
  gh.add(fila);
  EST.filaFantasma = fila;
  gh.visible = false;
  EST.reconstruirPendiente = 0;
}

EST.fantasma = undefined;

EST.filaFantasma = undefined;

let _geomFila = null, _matFila = null;

const geometriaFilaFantasma = () => {
  if (!_geomFila) {
    _geomFila = new PlaneGeometry(1, 1);
    _geomFila._sh = 1;
  }
  return _geomFila;
};

const materialFilaFantasma = () => {
  if (!_matFila) {
    _matFila = new MeshBasicMaterial({
      color: 0x3ecf6a,
      transparent: true,
      opacity: .4,
      depthWrite: false
    });
    _matFila._sh = 1;
  }
  return _matFila;
};

const bloqueMueble = bloque;
