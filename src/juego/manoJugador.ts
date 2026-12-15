// @ts-nocheck
/**
 * ManoJugador — Mano y bate en primera persona, cajas que el jugador carga.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from 'three'
import { EST } from './nucleo'
import { $ } from './datos'
import { camara, liberar } from './escena'
import { cajasCargando, capacidadCarga, mallaCaja } from './almacen'

EST.tiempoGolpe = 0;

const DURACION_GOLPE = .4;

const materialMano = c => new MeshBasicMaterial({
  color: c,
  transparent: true,
  depthTest: false
});

const mano = new Group();

const bate = new Group();

const bloqueMano = (w, h, d, c, x, y, z, g) => {
  const o = new Mesh(new BoxGeometry(w, h, d), materialMano(c));
  o.position.set(x, y, z);
  o.renderOrder = 999;
  g.add(o);
  return o;
};

const cilindroMano = (r1, r2, h, c, y, g) => {
  const o = new Mesh(new CylinderGeometry(r1, r2, h, 12), materialMano(c));
  o.position.y = y;
  o.renderOrder = 999;
  g.add(o);
  return o;
};

export function golpear() {
  EST.tiempoGolpe = DURACION_GOLPE;
}

export function actualizarMano(dt) {
  EST.tiempoGolpe = Math.max(0, EST.tiempoGolpe - dt);
  const s = EST.tiempoGolpe > 0 ? Math.sin((1 - EST.tiempoGolpe / DURACION_GOLPE) * Math.PI) : 0,
    b = EST.partida.up.bat > 0;
  mano.visible = EST.tiempoGolpe > 0 && !b;
  mano.position.set(.34 - .28 * s, -.34 + .14 * s, -.72 - .3 * s);
  mano.rotation.set(-.5 * s, .6 * s, -.3 * s);
  // el bate solo se ve durante el golpe (antes se quedaba siempre en pantalla al comprarlo)
  bate.visible = b && EST.tiempoGolpe > 0 && !EST.cajasEnMano;
  bate.position.set(.46 - .08 * s, -.62 + .1 * s, -.8 - .2 * s);
  bate.rotation.set(-.15 - 1.1 * s, 0, -.3 + .9 * s);
}

EST.cajasEnMano = null;

EST.claveCajasMano = null;

export function actualizarCajasEnMano() {
  const L = cajasCargando(),
    k = L.map(b => b.p + b.n).join();
  $('cy').hidden = !L.length;
  if (L.length) $('cy').textContent = '📦 Cargando ' + L.length + '/' + capacidadCarga() + ' cajas ' + L.map(b => b.p).join('') + ' (' + L.reduce((a, b) => a + b.n, 0) + ' pzas)';
  if (k != EST.claveCajasMano) {
    EST.claveCajasMano = k;
    if (EST.cajasEnMano) {
      camara.remove(EST.cajasEnMano);
      liberar(EST.cajasEnMano);
    }
    EST.cajasEnMano = null;
    if (L.length) {
      EST.cajasEnMano = new Group();
      L.forEach((b, i) => mallaCaja(b, -(i % 2) * .95, Math.floor(i / 2) * .75, 0, EST.cajasEnMano));
      EST.cajasEnMano.position.set(.5, -.6, -1.2);
      EST.cajasEnMano.scale.setScalar(.8);
      camara.add(EST.cajasEnMano);
    }
  }
}
// ---- mapache ----

export function arrancarManoJugador() {
  bloqueMano(.2, .2, .5, 0xff6fae, 0, 0, .3, mano);
  bloqueMano(.24, .2, .24, 0xffd9b3, 0, 0, -.05, mano);
  bloqueMano(.08, .08, .18, 0xffd9b3, -.15, .02, -.02, mano);
  [-.075, -.025, .025, .075].forEach(x => bloqueMano(.018, .2, .02, 0xc9966b, x, 0, -.175, mano));
  cilindroMano(.075, .035, .55, 0xd2954a, .62, bate);
  cilindroMano(.03, .03, .4, 0xb87a38, .12, bate);
  cilindroMano(.045, .045, .04, 0x6b3e1a, -.1, bate);
  cilindroMano(.077, .077, .03, 0x6b3e1a, .9, bate);
  bloqueMano(.2, .17, .2, 0xffd9b3, 0, .1, 0, bate);
  bloqueMano(.17, .17, .45, 0xff6fae, 0, -.02, .3, bate);
  camara.add(mano, bate);
  mano.visible = false;
  bate.visible = false;
}

