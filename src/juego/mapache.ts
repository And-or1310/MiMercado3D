// @ts-nocheck
/**
 * Mapache — Mapache ladrón: aparición, robo, huida y golpes.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { factorMapache } from './catalogoMejoras'
import { Group } from 'three'
import { EST } from './nucleo'
import { $, ANCHO_MAPA, totalPiezas } from './datos'
import { AJUSTES_INTERACCION } from './objetivoInteraccion'
import { columnaPuerta, filaCalle, mostrarMensaje, pitido } from './estado'
import { escena, liberar, sprite, texturaEmoji } from './escena'
import { bloque } from './piezas'
import { golpear } from './manoJugador'
import { buscarCamino, clavesEstantes, esTransitable, juegoPausado } from './mundo'
import { casillaAdyacente } from './clientes'
import { efectoBilletes } from './computadora'
import { direccionMirada } from './interaccion'
import { actualizarInterfaz } from './actualizar'

// ---- mapache ----
function crearMapache() {
  const g = new Group(),
    c1 = 0x8e8e96;
  bloque(.8, .6, 1.2, c1, 0, .55, 0, g);
  bloque(.62, .5, .5, c1, 0, .85, .78, g);
  bloque(.66, .16, .12, 0x1b1b1f, 0, .9, 1.05, g);
  bloque(.14, .14, .1, 0x1b1b1f, 0, .82, 1.07, g);
  [-.22, .22].forEach(a => {
    bloque(.16, .2, .1, c1, a, 1.18, .7, g);
    bloque(.1, .1, .1, 0xffffff, a * .55, .92, 1.08, g);
  });
  [-.25, .25].forEach(a => [-.45, .45].forEach(b => bloque(.18, .35, .18, 0x3a3a40, a, .18, b, g)));
  for (let i = 0; i < 5; i++) bloque(.3, .3, .28, i % 2 ? 0x2a2a30 : 0xbdbdc4, 0, .6, -.8 - i * .28, g);
  g.sp = sprite('🦝', .8);
  g.sp.position.y = 1.9;
  g.add(g.sp);
  g.hb = bloque(1, .1, .1, 0x34d058, 0, 1.6, 0, g);
  return g;
}

function aparecerMapache() {
  const m = crearMapache();
  escena.add(m);
  EST.mapache = {
    x: columnaPuerta(),
    y: filaCalle(),
    m,
    hp: 5 + EST.partida.up.bat * 0,
    st: 'in',
    path: [],
    k: null,
    loot: [],
    tm: 0,
    fl: 0,
    stun: 0
  };
  mostrarMensaje('🦝 ¡Un mapache entró a la tienda! Golpéalo con Enter');
}

function elegirBotin() {
  const ks = clavesEstantes().filter(k => totalPiezas(EST.partida.cells[k]) > 0);
  if (!ks.length) return mapacheHuye();
  const k = ks[Math.random() * ks.length | 0],
    [sx, sy] = k.split(',').map(Number);
  EST.mapache.k = k;
  EST.mapache.st = 'go';
  EST.mapache.path = buscarCamino([Math.round(EST.mapache.x), Math.round(EST.mapache.y)], casillaAdyacente(sx, sy, EST.partida.cells[k], EST.mapache));
}

function mapacheHuye() {
  EST.mapache.st = 'flee';
  EST.mapache.path = buscarCamino([Math.round(EST.mapache.x), Math.round(EST.mapache.y)], [columnaPuerta(), filaCalle()]);
  EST.mapache.path.push(...buscarCamino([columnaPuerta(), filaCalle()], [ANCHO_MAPA - 1, filaCalle()]));
}

function terminarMapache(k) {
  const r = EST.mapache;
  escena.remove(r.m);
  liberar(r.m);
  EST.mapache = null;
  if (k) {
    r.loot.forEach(p => EST.partida.inv[p] = (EST.partida.inv[p] || 0) + 1);
    EST.partida.m += 20;
    mostrarMensaje('🦝 ¡Mapache derrotado! +$20' + (r.loot.length ? ' y recuperaste ' + r.loot.join('') : ''));
    efectoBilletes(true);
    actualizarInterfaz();
  } else {
    EST.partida.rep = Math.max(1, EST.partida.rep - .2);
    mostrarMensaje('🦝 ¡Escapó con ' + (r.loot.join('') || 'nada') + '!');
  }
  pitido(k ? 900 : 150, .2);
}

export const mapacheCerca = () => {
  if (!EST.mapache) return false;
  const f = direccionMirada(),
    a = EST.mapache.x - EST.partida.px,
    b = EST.mapache.y - EST.partida.py,
    d = Math.hypot(a, b);
  return d <= AJUSTES_INTERACCION.mapache.radio && (a * f[0] + b * f[1]) / (d || 1) > AJUSTES_INTERACCION.mapache.cono;
};

function efectoGolpe() {
  const w = $('w'),
    b = document.createElement('div');
  b.className = 'bill';
  b.textContent = '💥 ¡PUM!';
  b.style.left = w.clientWidth / 2 - 70 + 'px';
  b.style.top = w.clientHeight / 2 - 70 + 'px';
  b.style.fontSize = '42px';
  b.style.setProperty('--dx', '0px');
  b.style.setProperty('--dy', '-70px');
  b.style.setProperty('--r', '0deg');
  w.appendChild(b);
  setTimeout(() => b.remove(), 1400);
}

export function golpearMapache() {
  if (juegoPausado() || !EST.mapache) return;
  golpear();
  if (!mapacheCerca()) return mostrarMensaje('Mírala de frente y acércate 🦝');
  EST.mapache.hp -= 1 + EST.partida.up.bat;
  EST.mapache.fl = .6;
  EST.mapache.stun = .5;
  pitido(180, .1);
  efectoGolpe();
  {
    const a = EST.mapache.x - EST.partida.px,
      b = EST.mapache.y - EST.partida.py,
      d = Math.hypot(a, b) || 1,
      nx = EST.mapache.x + a / d * .6,
      ny = EST.mapache.y + b / d * .6;
    if (esTransitable(Math.round(nx), Math.round(ny))) {
      EST.mapache.x = nx;
      EST.mapache.y = ny;
    }
  }
  if (EST.mapache.hp <= 0) terminarMapache(true);
}

function pasoMapache(dt) {
  const r = EST.mapache;
  r.fl = Math.max(0, r.fl - dt);
  r.m.scale.setScalar(1 + r.fl * .6);
  r.stun = Math.max(0, r.stun - dt);
  r.m.position.set(r.x * 2, Math.abs(Math.sin(EST.tiempoAnimacion * 10)) * .08, r.y * 2);
  r.m.hb.scale.x = Math.max(.01, r.hp / 5);
  r.m.traverse(o => {
    if (o.material && o.material.emissive) o.material.emissive.setHex(r.fl > 0 ? 0xaa1111 : 0);
  });
  const em = r.loot.length ? r.loot[r.loot.length - 1] : '🦝';
  if (r.m.sp.e != em) {
    r.m.sp.e = em;
    r.m.sp.material.map = texturaEmoji(em);
  }
  if (!dt || r.stun > 0) return;
  if (r.path.length) {
    const [tx, ty] = r.path[0],
      d = Math.hypot(tx - r.x, ty - r.y),
      sp = (r.st == 'flee' ? 2.6 : 1.6) * dt;
    if (d <= sp) {
      r.x = tx;
      r.y = ty;
      r.path.shift();
    } else {
      r.x += (tx - r.x) / d * sp;
      r.y += (ty - r.y) / d * sp;
      r.m.rotation.y = Math.atan2(tx - r.x, ty - r.y);
    }
  } else if (r.st == 'go') {
    r.tm += dt;
    if (r.tm > 1.1) {
      r.tm = 0;
      const s = EST.partida.cells[r.k],
        its = s ? (s.it || []).filter(i => i.n > 0) : [];
      if (its.length) {
        const i = its[Math.random() * its.length | 0];
        i.n--;
        r.loot.push(i.p);
        s.it = s.it.filter(x => x.n > 0);
        EST.reconstruirPendiente = 1;
        pitido(220, .08);
      }
      if (r.loot.length >= 3 || !s || totalPiezas(s) <= 0 || r.loot.length >= 2 && Math.random() < .35) mapacheHuye();
    }
  } else if (r.st == 'in') elegirBotin();else if (r.st == 'flee') terminarMapache(false);
}

export function actualizarMapache(dt) {
  if (EST.mapache) pasoMapache(dt);else if (EST.esperaMapache > 0) {
    EST.esperaMapache -= dt;
    if (EST.esperaMapache <= 0) aparecerMapache();
  } else {
    EST.tiempoMapache -= dt;
    if (EST.tiempoMapache <= 0 && EST.partida.open && clavesEstantes().some(k => totalPiezas(EST.partida.cells[k]) > 0)) {
      EST.esperaMapache = 6;
      EST.tiempoMapache = (70 + Math.random() * 60) * factorMapache(EST.partida.up);
    }
  }
  const e = $('rcw');
  e.hidden = !(EST.mapache || EST.esperaMapache > 0);
  if (EST.mapache) e.innerHTML = '🦝 ¡Mapache ladrón! Golpéalo con <b>Enter</b> · ❤️ ' + EST.mapache.hp + '/5';else if (EST.esperaMapache > 0) e.innerHTML = '<i class="spin"></i> 🦝 Un mapache se acerca… ' + Math.ceil(EST.esperaMapache) + 's';
}
