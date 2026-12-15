// @ts-nocheck
/**
 * Clientes — Clientes: aparecer, comprar, hacer fila y pagar.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, MUEBLES, PRODUCTOS, buscarProducto, contarMuebles, esDobleCara, esMuebleFrio } from './datos'
import { casillasAcceso, elegirCasilla } from './accesoMuebles'
import { celdaEnFila } from './zonaCajas'
import { precioVenta, velocidadCobro } from './catalogoMejoras'
import { columnaPuerta, dentroDelLocal, filaCalle, limitesActuales, mostrarMensaje, pitido, campanita } from './estado'
import { escena } from './escena'
import { crearPersona } from './persona'
import { buscarCamino, clavesCajas, clavesEstantes, esTransitable, irA, salirDelLocal } from './mundo'
import { cajeroEn, empleadosActivos, habilidad } from './personal'
import { efectoBilletes } from './computadora'

export const clienteEnCaja = () => {
  const cs = clavesCajas();
  for (let i = 0; i < cs.length; i++) {
    const cn = cs[i];
    if (Math.hypot(EST.partida.px - cn[0], EST.partida.py - cn[1]) > 2.8 || cajeroEn(i)) continue;
    const c = EST.clientes.find(o => o.st == 'queue' && o.ready && o.ci === i);
    if (c) return c;
  }
  return null;
};

export const totalCompra = c => c.cart.reduce((a, i) => a + i.q * i.u, 0);

const productosEnExhibicion = () => [...new Set(Object.values(EST.partida.cells).flatMap(c => (c.it || []).filter(i => i.n > 0).map(i => i.p)))];

export function aparecerCliente() {
  if (EST.clientes.length >= 5 || !clavesCajas().length) return;
  const want = productosEnExhibicion();
  if (!want.length) return;
  campanita();
  const n = 1 + (Math.random() * Math.min(4, want.length) | 0),
    pool = want.slice().sort(() => Math.random() - .5).slice(0, n),
    order = pool.map(p => ({
      p,
      q: 1 + (Math.random() * (PRODUCTOS[p][1] > 11 ? 2 : 3) | 0)
    }));
  const c = {
    x: 0,
    y: filaCalle(),
    e: order[0].p,
    st: 'shop',
    path: [],
    pat: 60 + 8 * EST.partida.up.pa + 10 * Math.min(2, contarMuebles('seat')),
    ready: 0,
    pay: 0,
    tm: 0,
    oi: 0,
    cart: [],
    order,
    m: crearPersona([0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa][Math.random() * 5 | 0], [0xffd9b3, 0xe0ac69, 0x8d5524][Math.random() * 3 | 0])
  };
  escena.add(c.m);
  EST.clientes.push(c);
  siguienteProducto(c, 1);
}

/** Casilla desde donde se usa el mueble en (x, y). Los de doble cara se usan por ambos lados: se elige la más
 *  cercana a `desde` (y libre de otros clientes). Los de una cara conservan el lado de siempre (según rot). */
export function casillaAdyacente(x, y, c, desde) {
  const lista = casillasAcceso(x, y, {
    rot: c.rot,
    dobleCara: esDobleCara(c.t)
  }, (a, b) => esTransitable(a, b));
  if (!lista.length) return [x, y];
  if (!esDobleCara(c.t) || !desde) return lista[0];
  const ocupadas = new Set();
  EST.clientes.forEach(o => {
    if (o.st == 'shop' && o !== desde && !o.path.length) ocupadas.add(Math.round(o.x) + ',' + Math.round(o.y));
  });
  return elegirCasilla(lista, desde, ocupadas) || lista[0];
}

/** Rehace los caminos cacheados de clientes, mapache y empleados (tras mover muebles o ampliar). */
export function invalidarCaminos() {
  const rehacer = e => {
    if (e.path && e.path.length) e.path = buscarCamino([Math.round(e.x), Math.round(e.y)], e.path[e.path.length - 1]);
  };
  EST.clientes.forEach(c => {
    if (c.st == 'queue') {
      c.slot = null;
      c.sx = null;
    } else if (c.st == 'shop' && c.k && EST.partida.cells[c.k]) {
      const [sx, sy] = c.k.split(',').map(Number),
        ft = casillaAdyacente(sx, sy, EST.partida.cells[c.k], c);
      irA(c, ft[0], ft[1]);
    } else rehacer(c);
  });
  if (EST.mapache) {
    if (EST.mapache.st == 'go' && EST.mapache.k && EST.partida.cells[EST.mapache.k]) {
      const [sx, sy] = EST.mapache.k.split(',').map(Number);
      EST.mapache.path = buscarCamino([Math.round(EST.mapache.x), Math.round(EST.mapache.y)], casillaAdyacente(sx, sy, EST.partida.cells[EST.mapache.k], EST.mapache));
    } else rehacer(EST.mapache);
  }
  Object.values(EST.ayudantes || {}).forEach(rehacer);
}

function siguienteProducto(c, first) {
  while (c.oi < c.order.length) {
    const o = c.order[c.oi],
      ks = clavesEstantes().filter(k => {
        const i = buscarProducto(EST.partida.cells[k], o.p);
        return i && i.n > 0;
      });
    if (ks.length) {
      const k = ks[Math.random() * ks.length | 0];
      c.k = k;
      c.e = o.p;
      const [sx, sy] = k.split(',').map(Number),
        ft = casillaAdyacente(sx, sy, EST.partida.cells[k], c),
        tx = ft[0],
        ty = ft[1];
      if (first) {
        irA(c, columnaPuerta(), filaCalle());
        c.path.push(...buscarCamino([columnaPuerta(), filaCalle()], [tx, ty]));
      } else irA(c, tx, ty);
      return;
    }
    c.miss = (c.miss || 0) + 1;
    c.oi++;
  }
  if (!c.cart.length) {
    EST.partida.rep = Math.max(1, EST.partida.rep - .12);
    mostrarMensaje('😕 Un cliente no encontró lo que buscaba');
    return salirDelLocal(c, '😕');
  }
  c.st = 'queue';
  c.e = '🛒';
}

export function pasoCliente(c, dt) {
  if (c.path.length) {
    const [tx, ty] = c.path[0],
      d = Math.hypot(tx - c.x, ty - c.y),
      sp = 2.1 * dt;
    if (d <= sp) {
      c.x = tx;
      c.y = ty;
      c.path.shift();
    } else {
      c.x += (tx - c.x) / d * sp;
      c.y += (ty - c.y) / d * sp;
      c.m.rotation.y = Math.atan2(tx - c.x, ty - c.y);
    }
    return;
  }
  if (c.st == 'shop') {
    c.tm += dt;
    if (c.tm > 1.3) {
      c.tm = 0;
      const s = EST.partida.cells[c.k],
        o = c.order[c.oi];
      const it = s && buscarProducto(s, o.p);
      if (it && it.n > 0) {
        const q = Math.min(o.q, it.n);
        it.n -= q;
        if (it.n <= 0) s.it = s.it.filter(x => x !== it);
        c.cart.push({
          p: o.p,
          q,
          u: precioVenta(PRODUCTOS[o.p][1], EST.partida.up) * (esMuebleFrio(s.t) ? 2 : 1)
        });
        EST.reconstruirPendiente = 1;
        pitido(520);
      } else c.miss = (c.miss || 0) + 1;
      c.oi++;
      siguienteProducto(c);
    }
  } else if (c.st == 'queue') {
    const cs = clavesCajas();
    if (!cs.length) return salirDelLocal(c);
    if (c.ci == null || !cs[c.ci]) {
      let b = 0,
        bn = 1e9;
      cs.forEach((q, i) => {
        const n = EST.clientes.filter(o => o.st == 'queue' && o.ci === i).length;
        if (n < bn) {
          bn = n;
          b = i;
        }
      });
      c.ci = b;
    }
    const cn = cs[c.ci],
      idx = EST.clientes.filter(o => o.st == 'queue' && o.ci === c.ci).indexOf(c),
      [qx, ty] = celdaEnFila(cn[0], cn[1], idx, limitesActuales(), (a, b) => esTransitable(a, b));
    if (c.slot != ty || c.sx != qx) {
      c.slot = ty;
      c.sx = qx;
      irA(c, qx, ty);
      return;
    }
    c.e = c.pat > 40 ? '🛒' : c.pat > 22 ? '😐' : c.pat > 10 ? '😠' : '🤬';
    c.pat -= dt;
    if (c.pat < 0) {
      EST.partida.rep = Math.max(1, EST.partida.rep - .15);
      return salirDelLocal(c, '😠');
    }
    c.ready = idx == 0;
    const ca = cajeroEn(c.ci);
    if (c.ready && ca && !(EST.cajaAbierta && EST.cajaAbierta.c === c)) {
      c.pay += dt * (.1 + .035 * habilidad(ca, 0)) * velocidadCobro(EST.partida.up);
      if (c.pay >= 1) terminarCompra(c, null, ca);
    }
  } else if (c.st == 'leave') c.dead = 1;
}

function efectoError() {
  const e = $('fl');
  e.style.animation = 'none';
  void e.offsetWidth;
  e.style.animation = 'flash .8s ease-out';
  pitido(140, .25);
}

export function terminarCompra(c, gave, ca) {
  const t = totalCompra(c);
  let ok = '😊',
    good = 1;
  if (gave == null) {
    if (ca && Math.random() < .32 - .03 * habilidad(ca, 1)) {
      const f = 2 + Math.ceil(t * .1);
      EST.partida.m += t - f;
      EST.partida.today += t - f;
      EST.partida.rep = Math.max(1, EST.partida.rep - .15);
      ok = '😠';
      good = 0;
      mostrarMensaje('😠 ' + ca.n + ' se equivocó con el cambio: multa -$' + f);
      efectoError();
    } else {
      EST.partida.m += t;
      EST.partida.today += t;
      EST.partida.rep = Math.min(5, EST.partida.rep + .03);
      mostrarMensaje('+$' + t + ' 🪙');
    }
  } else {
    const diff = gave - (c.paid - t);
    EST.partida.m += c.paid - gave;
    EST.partida.today += c.paid - gave;
    if (diff == 0) {
      const tip = t > 30 ? 2 : 1;
      EST.partida.m += tip;
      EST.partida.tips += tip;
      EST.partida.today += tip;
      EST.partida.rep = Math.min(5, EST.partida.rep + .06);
      mostrarMensaje('¡Cambio exacto! ✅ +$' + t + ' y propina $' + tip);
    } else if (diff > 0) {
      EST.partida.rep = Math.max(1, EST.partida.rep - .02);
      mostrarMensaje('Diste $' + diff + ' de más 😅');
    } else {
      const sh = -diff,
        f = 3 + Math.ceil(sh * .5);
      EST.partida.m = Math.max(0, EST.partida.m - sh - f);
      EST.partida.today -= sh + f;
      EST.partida.rep = Math.max(1, EST.partida.rep - .3);
      EST.partida.errs = (EST.partida.errs || 0) + 1;
      ok = '🤬';
      good = 0;
      efectoError();
      if (EST.partida.errs >= 3) {
        EST.partida.errs = 0;
        EST.partida.m = Math.max(0, EST.partida.m - 25);
        EST.partida.today -= 25;
        EST.partida.rep = Math.max(1, EST.partida.rep - .5);
        mostrarMensaje('🚨 ¡Demasiadas quejas! Inspección: multa $25 y bajas de reputación');
      } else mostrarMensaje('Faltó cambio: $' + sh + ' 😠 Lo devuelves + multa $' + f + ' · quejas ' + EST.partida.errs + '/3');
    }
  }
  if (c.miss) EST.partida.rep = Math.max(1, EST.partida.rep - .05 * c.miss);
  const os = empleadosActivos('clean').reduce((a, f) => a + habilidad(f, 1), 0);
  if (Math.random() < .25 * (1 - .12 * Math.min(3, contarMuebles('trash'))) * Math.max(.4, 1 - .04 * os)) {
    const L = limitesActuales(),
      x = L.x0 + Math.random() * EST.partida.sw | 0,
      y = L.y0 + Math.random() * EST.partida.sh | 0,
      k = x + ',' + y;
    if (dentroDelLocal(x, y) && !EST.partida.cells[k] && !(x == columnaPuerta() && y == L.y1)) EST.partida.mess[k] = 1;
  }
  EST.reconstruirPendiente = 1;
  if (good) pitido(880, .12);
  efectoBilletes(gave != null && good == 1);
  salirDelLocal(c, ok);
}

export const cercaDeCaja = () => {
  // cualquier caja (antes solo se revisaba la primera)
  return clavesCajas().some(c => Math.hypot(EST.partida.px - c[0], EST.partida.py - c[1]) <= 2.8);
};
// ---------- PERSONAL ----------
