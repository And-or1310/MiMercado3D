// @ts-nocheck
/**
 * Almacen — Almacén, muelle de descarga, cajas y estantes de cajas.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { ConeGeometry, Mesh, MeshLambertMaterial, PointLight } from 'three'
import { EST } from './nucleo'
import { limitesActuales } from './estado'
import { geometriaCaja, materialLambert } from './escena'
import { bloque, ruido, texturaCanvas } from './piezas'
import { DIBUJOS_ICONO, letrero } from './iconos'
import { texConcreto, texLamina, texMadera, texMetal } from './materiales'
import { MUELLE_X, MUELLE_Y } from './limites'

export const ESTANTES_ALMACEN = [];

export const cajasCargando = () => EST.partida.boxes.filter(b => b.loc == 'carry');

export const ultimaCajaCargada = () => {
  const l = cajasCargando();
  return l[l.length - 1];
};

export const capacidadCarga = () => 1 + (EST.partida.up.car || 0);

/** El muelle está afuera, pegado a la puerta trasera del almacén (lado izquierdo del mercado). */
export const posicionMuelle = () => [MUELLE_X, MUELLE_Y];

export const ranuraMuelleLibre = () => {
  for (let i = 0; i < 6; i++) if (!EST.partida.boxes.some(b => b.loc == 'dock' && b.slot == i)) return i;
  return -1;
};

export const nivelEstanteLibre = r => {
  for (let l = 0; l < 2; l++) if (!EST.partida.boxes.some(b => b.loc == 'rack' && b.slot == r * 2 + l)) return l;
  return -1;
};

export const posicionCaja = b => {
  if (b.loc == 'dock') {
    const d = posicionMuelle();
    return [d[0] + (b.slot % 3 - 1) * .52, d[1] + (b.slot > 2 ? .28 : -.28)];
  }
  return ESTANTES_ALMACEN[b.slot >> 1];
};

const texturaCaja = (p, n) => texturaCanvas('bt' + p + n, 64, (x, s) => {
  x.fillStyle = '#c9a26b';
  x.fillRect(0, 0, s, s);
  x.fillStyle = '#e3cf9f';
  x.fillRect(0, 0, s, 8);
  x.save();
  x.translate(12, 8);
  x.scale(.62, .62);
  DIBUJOS_ICONO[p](x);
  x.restore();
  x.fillStyle = '#4a3216';
  x.font = 'bold 16px sans-serif';
  x.textAlign = 'center';
  x.fillText('x' + n, 32, 60);
});

export function mallaCaja(b, x, y, z, g = EST.grupoTienda) {
  const m = new MeshLambertMaterial({
      color: 0xc9a26b
    }),
    f = new MeshLambertMaterial({
      map: texturaCaja(b.p, b.n)
    }),
    o = new Mesh(geometriaCaja(.9, .7, .9), [m, m, new MeshLambertMaterial({
      color: 0xe3cf9f
    }), m, f, f]);
  o.position.set(x, y, z);
  g.add(o);
}

export function construirAlmacen() {
  const cn = texLamina(4, 1),
    fl = texConcreto(4, 4);
  bloque(8, .1, 8, fl, -5, .03, 5);
  bloque(2, .1, 2, fl, 0, .03, 6);
  bloque(8, .2, 8, 0xdddddd, -5, 3.1, 5);
  bloque(8, 3, 2, cn, -5, 1.5, 0);
  // pared trasera (oeste) con hueco para la puerta trasera del almacén (z 5…7, celda y = 3)
  bloque(2, 3, 6, cn, -10, 1.5, 2);
  bloque(2, 3, 4, cn, -10, 1.5, 9);
  bloque(2, .8, 2, cn, -10, 2.6, 6);
  bloque(2.2, 2.2, .2, 0x455a64, -10, 1.1, 5.1);
  bloque(2.2, 2.2, .2, 0x455a64, -10, 1.1, 6.9);
  bloque(2.2, .2, 2, 0x455a64, -10, 2.1, 6);
  bloque(2, .05, 2, 0x5b6068, -10, .05, 6);
  // dos hojas de acero abiertas hacia afuera (se nota que es una puerta) y una lámpara sobre el dintel
  [5.05, 6.95].forEach(z => {
    bloque(1, 2.05, .08, texMetal(0x6f8794), -11.5, 1.05, z);
    bloque(.08, .08, .3, 0xd0d4da, -11.5, 1.05, z + (z < 6 ? .4 : -.4));
  });
  bloque(.3, .12, .5, 0xffd54a, -11.2, 2.3, 6);
  // camino de concreto desde la banqueta hasta la puerta trasera, para encontrarla fácil
  {
    const z0 = 6, z1 = 2 * (limitesActuales().y1 + 1) + 4, rl = Math.max(2, (z1 - z0) / 3);
    bloque(3, .05, z1 - z0, texConcreto(1, rl), -13.5, .0, (z0 + z1) / 2);
  }
  {
    const g = letrero('◀ ENTRADA AL ALMACÉN', 3.2, '#2f6f4f');
    g.position.set(-9.6, 2.5, 11.6 + 0);
    EST.grupoTienda.add(g);
  }
  {
    const t = letrero('🚪 ENTREGAS', 2.2, '#2f6f4f');
    t.position.set(-11.4, 2.55, 6);
    EST.grupoTienda.add(t);
    const t2 = letrero('🚪 ENTREGAS', 2.2, '#2f6f4f');
    t2.position.set(-8.6, 2.55, 6);
    EST.grupoTienda.add(t2);
  }
  bloque(8, 3, 2, cn, -5, 1.5, 10);
  bloque(.2, 2.5, 2, 0x8a8f98, 0, 1.25, 4);
  bloque(.06, .3, .06, 0x333, .2, 1.2, 4.6);
  {
    const t = letrero('SOLO PERSONAL', 1.8, '#555');
    t.position.set(1.2, 1.7, 4);
    EST.grupoTienda.add(t);
  }
  const l = new PointLight(0xfff2cc, .7, 16);
  l.position.set(-4, 2.8, 5);
  EST.grupoTienda.add(l);
  const sg = letrero('📦 ALMACÉN', 2.6);
  sg.position.set(1.2, 2.6, 5);
  EST.grupoTienda.add(sg);
  ESTANTES_ALMACEN.forEach(r => {
    const x = 2 * r[0],
      z = 2 * r[1];
    [-.85, .85].forEach(a => [-.5, .5].forEach(b => bloque(.1, 2.3, .1, 0x2f6fd6, x + a, 1.15, z + b)));
    [.2, 1, 1.85].forEach(h => bloque(1.9, .1, 1.2, 0xe58a2b, x, h, z));
  });
  EST.partida.boxes.forEach(b => {
    if (b.loc == 'rack') {
      const r = ESTANTES_ALMACEN[b.slot >> 1];
      mallaCaja(b, 2 * r[0], b.slot & 1 ? 1.4 : .6, 2 * r[1]);
    }
  });
}

export function construirMuelle() {
  const d = posicionMuelle(),
    X = 2 * d[0],
    Z = 2 * d[1];
  // losa de concreto que une la puerta trasera con el muelle
  bloque(9, .06, 5, texConcreto(4, 2), X + 2.6, .0, Z);
  bloque(3.6, .15, 2.2, texMadera(0xc58b4a), X, .2, Z);
  [-1.4, 0, 1.4].forEach(a => bloque(.4, .15, 2.2, texMadera(0x8a5a2b), X + a, .07, Z));
  [-1.9, 1.9].forEach(a => [-1.2, 1.2].forEach(b => bloque(.12, 2.8, .12, 0xd0d4da, X + a, 1.4, Z + b)));
  bloque(4.2, .12, 2.8, texturaCanvas('dkr', 64, (x, s) => {
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? '#fff' : '#e8472b';
      x.fillRect(i * 8, 0, 8, s);
    }
  }, 2, 1), X, 2.85, Z);
  bloque(4.4, .03, .2, 0xf5d142, X, .04, Z + 1.5);
  const sg = letrero('📦 DESCARGA', 2.8);
  sg.position.set(X, 3.5, Z + 1.2);
  EST.grupoTienda.add(sg);
  [-2.3, 2.3].forEach(a => {
    const c = new Mesh(new ConeGeometry(.25, .6, 10), materialLambert(0xff7a1a));
    c.position.set(X + a, .3, Z + 1.4);
    EST.grupoTienda.add(c);
  });
  EST.partida.boxes.forEach(b => {
    if (b.loc == 'dock') {
      const p = posicionCaja(b);
      mallaCaja(b, 2 * p[0], .63, 2 * p[1]);
    }
  });
}

export function arrancarAlmacen() {
  for (let x = -4; x <= -1; x++) ESTANTES_ALMACEN.push([x, 1], [x, 4]);
}

