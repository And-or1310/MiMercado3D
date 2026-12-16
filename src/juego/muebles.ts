// @ts-nocheck
/**
 * Muebles — Modelos 3D de estante, panadería, refri y cartel de la tienda.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { BoxGeometry, CylinderGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three'
import { EST } from './nucleo'
import { CAPACIDAD, totalPiezas } from './datos'
import { materialLambert } from './escena'
import { limitesActuales } from './estado'
import { bloque, cacheTexturas, texturaProducto } from './piezas'
import { FORMAS_PRODUCTO, letrero, texturaCartel } from './iconos'
import { colorDe, oscurecer } from './coloresMuebles'
import { texCeramica, texEsmalte, texMadera, texMetal } from './materiales'

const cacheGeomProducto = {};

const cacheMatProducto = {};

const geometriaProducto = p => {
  if (!cacheGeomProducto[p]) {
    const d = FORMAS_PRODUCTO[p],
      g = cacheGeomProducto[p] = d[0] == 'c' ? new CylinderGeometry(d[1], d[1], d[2], 12) : d[0] == 's' ? new SphereGeometry(d[1], 10, 8) : new BoxGeometry(d[1], d[2], d[3]);
    g._sh = 1;
  }
  return cacheGeomProducto[p];
};

const materialProducto = p => cacheMatProducto[p] || (cacheMatProducto[p] = Object.assign(materialLambert(texturaProducto(p)), {
  _sh: 1
}));

const mallaProducto = p => {
  const d = FORMAS_PRODUCTO[p];
  return new Mesh(geometriaProducto(p), materialProducto(p));
};

function apilarProductos(c, fg, tops, cols, rows, sx, sz, z0) {
  const L = [];
  (c.it || []).forEach(i => {
    for (let n = 0; n < i.n; n++) L.push(i.p);
  });
  const per = cols * rows;
  L.forEach((p, i) => {
    const k = i / per | 0,
      l = Math.min(tops.length - 1, k),
      j = i % per,
      o = mallaProducto(p);
    o.position.set((j % cols - (cols - 1) / 2) * sx, tops[l] + FORMAS_PRODUCTO[p][2] * (Math.max(0, k - tops.length + 1) + .5), z0 - (j / cols | 0) * sz);
    if (c.t == 'bread') o.rotation.y = Math.PI / 2;
    fg.add(o);
  });
}

function rotuloMueble(c, fg, y) {
  const m = CAPACIDAD[c.t],
    t = totalPiezas(c),
    its = c.it || [],
    col = t == 0 ? '#c62828' : t / m < .35 ? '#ef6c00' : '#2e7d32',
    txt = its.length == 1 ? its[0].p + ' ' + t + '/' + m : its.length ? its.map(i => i.p + i.n).join('  ') + ' (' + t + '/' + m + ')' : '0/' + m,
    l = letrero(txt, its.length > 1 ? 2.3 : 1.4, col);
  l.position.set(0, y, 0);
  fg.add(l);
}

const franjasMueble = bx => {
  bx(1.7, .03, .4, 0x3ecf6a, 0, .04, .78);
  bx(1.7, .03, .3, 0x9aa0b5, 0, .04, -.8);
};

/** Reparte los productos en dos caras: pares → lado +z, impares → lado −z (espejado). */
function apilarDobleCara(c, fg, tops, cols, sx, z0) {
  const L = [[], []];
  let n = 0;
  (c.it || []).forEach(i => {
    for (let q = 0; q < i.n; q++) L[n++ % 2].push(i.p);
  });
  L.forEach((lista, lado) => {
    const sg = lado ? -1 : 1,
      per = cols;
    lista.forEach((p, i) => {
      const k = i / per | 0,
        l = Math.min(tops.length - 1, k),
        j = i % per,
        o = mallaProducto(p);
      o.position.set((j % cols - (cols - 1) / 2) * sx, tops[l] + FORMAS_PRODUCTO[p][2] * (Math.max(0, k - tops.length + 1) + .5), sg * z0);
      fg.add(o);
    });
  });
}

const franjasDobles = bx => {
  bx(1.7, .03, .4, 0x3ecf6a, 0, .04, .78);
  bx(1.7, .03, .4, 0x3ecf6a, 0, .04, -.78);
};

export function construirGondola(c, bx, fg) {
  const col = colorDe(c),
    wd = texMadera(col != null ? col : 0xb07a4a);
  bx(1.8, 1.8, .1, wd, 0, .9, 0);
  bx(.1, 1.8, .9, wd, -.85, .9, 0);
  bx(.1, 1.8, .9, wd, .85, .9, 0);
  [.05, .9, 1.75].forEach(h => bx(1.8, .08, .9, wd, 0, h, 0));
  apilarDobleCara(c, fg, [.09, .94], 4, .38, .24);
  rotuloMueble(c, fg, 2.2);
  franjasDobles(bx);
}

export function construirIslaRefri(c, bx, fg) {
  const col = colorDe(c),
    w = texEsmalte(col != null ? col : 0xe8f1f5),
    wb = texEsmalte(col != null ? oscurecer(col, .88) : 0xcfe3ea);
  bx(1.8, 2.1, .1, wb, 0, 1.05, 0);
  bx(.1, 2.1, .9, w, -.85, 1.05, 0);
  bx(.1, 2.1, .9, w, .85, 1.05, 0);
  bx(1.8, .15, .9, w, 0, 2.1, 0);
  bx(1.8, .2, .9, texMetal(0x607d8b), 0, .1, 0);
  [.42, -.42].forEach(z => bx(1.6, .05, .05, 0x66e0ff, 0, 1.98, z));
  [.2, .82, 1.44].forEach(y => bx(1.7, .03, .8, texMetal(0xb0bec5), 0, y, 0));
  [.45, -.45].forEach(z => {
    const g = bx(1.7, 1.8, .04, 0x9fd8ff, 0, 1.1, z);
    g.material.transparent = true;
    g.material.opacity = .22;
    [-.85, .85].forEach(a => bx(.08, 1.9, .06, 0xffffff, a, 1.1, z + (z > 0 ? .01 : -.01)));
  });
  apilarDobleCara(c, fg, [.22, .84, 1.46], 4, .4, .2);
  rotuloMueble(c, fg, 2.5);
  franjasDobles(bx);
}

export function construirEstante(c, bx, fg) {
  const col = colorDe(c),
    wd = texMadera(col != null ? col : 0xb07a4a);
  bx(1.8, 1.8, .12, wd, 0, .9, -.4);
  bx(.1, 1.8, .9, wd, -.85, .9, 0);
  bx(.1, 1.8, .9, wd, .85, .9, 0);
  [.05, .9, 1.75].forEach(h => bx(1.8, .08, .9, wd, 0, h, 0));
  apilarProductos(c, fg, [.09, .94], 4, 2, .38, .28, .1);
  rotuloMueble(c, fg, 2.2);
  franjasMueble(bx);
}

export function construirPanaderia(c, bx, fg) {
  const col = colorDe(c);
  bx(1.8, .6, .9, texMadera(col != null ? col : 0xb9773e), 0, .3, 0);
  bx(1.9, .08, 1, texMadera(0x5d3a1a), 0, .64, 0);
  [.82, 1.3].forEach((y, i) => {
    const t = bx(1.7, .05, .7, 0xf3e2c4, 0, y, .05);
    t.rotation.x = -.2;
  });
  [-.85, .85].forEach(a => [-.4, .4].forEach(b => bx(.05, 1.2, .05, texMetal(0xcfd8dc), a, 1.25, b)));
  const g = bx(1.8, 1.2, .04, 0x9fd8ff, 0, 1.25, .43);
  g.material.transparent = true;
  g.material.opacity = .2;
  bx(1.9, .1, 1, texEsmalte(col != null ? oscurecer(col, .85) : 0xe8a33b), 0, 1.9, 0);
  apilarProductos(c, fg, [.86, 1.34], 5, 1, .32, 0, .1);
  rotuloMueble(c, fg, 2.45);
  franjasMueble(bx);
}

export function construirRefri(c, bx, fg) {
  const col = colorDe(c),
    w = texEsmalte(col != null ? col : 0xe8f1f5),
    wb = texEsmalte(col != null ? oscurecer(col, .88) : 0xcfe3ea);
  bx(1.8, 2.1, .1, wb, 0, 1.05, -.4);
  bx(.1, 2.1, .9, w, -.85, 1.05, 0);
  bx(.1, 2.1, .9, w, .85, 1.05, 0);
  bx(1.8, .15, .9, w, 0, 2.1, 0);
  bx(1.8, .2, .9, texMetal(0x607d8b), 0, .1, 0);
  bx(1.6, .05, .05, 0x66e0ff, 0, 1.98, .42);
  [.2, .82, 1.44].forEach(y => bx(1.7, .03, .8, texMetal(0xb0bec5), 0, y, 0));
  const g = bx(1.7, 1.8, .04, 0x9fd8ff, 0, 1.1, .45);
  g.material.transparent = true;
  g.material.opacity = .22;
  [-.85, .85].forEach(a => bx(.08, 1.9, .06, 0xffffff, a, 1.1, .46));
  bx(.06, .8, .08, texMetal(0x90a4ae), .7, 1.1, .52);
  apilarProductos(c, fg, [.22, .84, 1.46], 4, 1, .4, 0, .05);
  rotuloMueble(c, fg, 2.5);
  franjasMueble(bx);
}

export function construirFruteria(c, bx, fg) {
  const col = colorDe(c),
    mc = col != null ? col : 0xb07a4a,
    m = texMadera(mc),
    d = texMadera(oscurecer(mc, .8));
  bx(1.8, .55, .95, m, 0, .28, 0);
  bx(1.9, .06, 1.05, d, 0, .58, 0);
  bx(1.8, 1.9, .08, d, 0, .95, -.45);
  const t = bx(1.7, .05, .8, d, 0, .95, .05);
  t.rotation.x = .08;
  [-.88, .88].forEach(a => bx(.07, 1.85, .07, 0x6d4c41, a, .93, .46));
  [0, 1, 2, 3].forEach(i => {
    const fr = bx(.475, .08, 1.15, i % 2 ? 0xffffff : 0xe53935, -.7125 + i * .475, 1.86, .02);
    fr.rotation.x = .12;
  });
  apilarProductos(c, fg, [.62, .98], 5, 2, .32, .3, .15);
  rotuloMueble(c, fg, 2.4);
  franjasMueble(bx);
}

export function construirPlanta(c, bx, fg) {
  const col = colorDe(c);
  bx(.62, .5, .62, texCeramica(col != null ? col : 0xc2703a), 0, .25, 0);
  bx(.5, .05, .5, 0x4e342e, 0, .52, 0);
  [[0, 1.0, 0, .4], [.26, .78, .1, .3], [-.26, .82, -.1, .3], [.05, 1.35, -.05, .28]].forEach(([x, y, z, r]) => {
    const f = new Mesh(new SphereGeometry(r, 10, 8), materialLambert(0x3f9e4d));
    f.position.set(x, y, z);
    fg.add(f);
  });
}

export function construirLampara(c, bx, fg) {
  bx(.5, .06, .5, 0x333333, 0, .03, 0);
  bx(.07, 1.75, .07, 0x444444, 0, .9, 0);
  const pantalla = new Mesh(new BoxGeometry(.55, .4, .55), new MeshBasicMaterial({
    color: 0xffe9b0
  }));
  pantalla.position.set(0, 1.9, 0);
  fg.add(pantalla);
}

export function construirCartelTienda() {
  const L = limitesActuales(),
    sw = EST.partida.sw,
    Zw = 2 * (L.y1 + 1),
    Wb = Math.min(2 * sw + 2, 18),
    h = Wb * 300 / 1024,
    cx = L.x0 + L.x1,
    cy = 4.1 + h / 2,
    cz = Zw + .2;
  bloque(Wb + .4, h + .4, .35, 0x3a2a44, cx, cy, cz);
  const p = new Mesh(new PlaneGeometry(Wb, h), new MeshBasicMaterial({
    map: texturaCartel(EST.partida.name)
  }));
  p.position.set(cx, cy, cz + .19);
  EST.grupoTienda.add(p);
  [-.35, .35].forEach(a => bloque(.3, 1.1, .3, 0x555566, cx + a * Wb, 3.65, cz));
}
