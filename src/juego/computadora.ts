// @ts-nocheck
/**
 * Computadora — Computadora del mostrador: cobro, pedidos, almacén, mejoras y entregas.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, CAPACIDAD, CAPACIDAD_BASE, MUEBLES, PERMITIDOS, PIEZAS_POR_CAJA, PRODUCTOS, buscarProducto, dondeSeGuarda } from './datos'
import { CATEGORIAS_DESBLOQUEO, GRUPOS_MEJORA, MEJORAS, MUEBLES_BLOQUEADOS, PRODUCTOS_ESPECIALES, claveMueble, costoCaja, diaParaNivel, muebleDesbloqueado, piezasPorCaja, precioVenta, productoDesbloqueado } from './catalogoMejoras'
import { alternarLocal } from './puerta'
import { mostrarMensaje, pitido } from './estado'
import { iconoURL } from './iconos'
import { cajasCargando, capacidadCarga, ranuraMuelleLibre } from './almacen'
import { clavesCajas } from './mundo'
import { clienteEnCaja, terminarCompra, totalCompra } from './clientes'
import { cajeroEn, dibujarGerente, dibujarPersonal } from './personal'

EST.pestana = 1;

function prepararPago(c) {
  if (c && !c.paid) {
    const t = totalCompra(c),
      b = [5, 10, 20, 50, 100, 200, 500].filter(v => v >= t);
    c.paid = Math.random() < .12 ? t : b.length ? b[Math.min(b.length - 1, Math.random() * 2 | 0)] : Math.ceil(t / 100) * 100;
  }
}

export function abrirCaja() {
  const c = clienteEnCaja();
  prepararPago(c);
  EST.cajaAbierta = {
    c,
    g: 0,
    b: [],
    man: 0
  };
  EST.pestana = c ? 1 : 2;
  try {
    document.exitPointerLock();
  } catch (e) {}
  dibujarPC();
  $('pos').hidden = false;
}

export function sincronizarCaja() {
  if (!EST.cajaAbierta) return;
  const fc = clienteEnCaja();
  if (EST.cajaAbierta.c && (EST.cajaAbierta.c.st != 'queue' || EST.cajaAbierta.c.dead)) {
    EST.cajaAbierta.c = null;
    EST.cajaAbierta.g = 0;
    EST.cajaAbierta.b = [];
    dibujarPC();
    mostrarMensaje('😠 El cliente se cansó y se fue');
  } else if (!EST.cajaAbierta.c && fc) {
    EST.cajaAbierta.c = fc;
    prepararPago(fc);
    EST.cajaAbierta.g = 0;
    EST.cajaAbierta.b = [];
    if (!EST.cajaAbierta.man) EST.pestana = 1;
    dibujarPC();
    pitido(660, .06);
  }
}

export function dibujarPC() {
  $('tab1').hidden = EST.pestana != 1;
  $('tab2').hidden = EST.pestana != 2;
  $('tab3').hidden = EST.pestana != 3;
  $('tab4').hidden = EST.pestana != 4;
  $('tab5').hidden = EST.pestana != 5;
  $('tab6').hidden = EST.pestana != 6;
  document.querySelectorAll('.task [data-tab]').forEach(b => b.className = b.dataset.tab == EST.pestana ? 'on' : '');
  if (EST.pestana == 1) dibujarCobro();
  if (EST.pestana == 2) dibujarPedidos();
  if (EST.pestana == 3) dibujarAlmacen();
  if (EST.pestana == 4) dibujarMejoras();
  if (EST.pestana == 5) dibujarPersonal();
  if (EST.pestana == 6) dibujarGerente();
  const b1 = document.querySelector('.task [data-tab="1"]');
  if (b1) b1.textContent = '💳 Cobrar' + (EST.cajaAbierta && EST.cajaAbierta.c ? ' 🔔' : '');
}

const redibujarCaja = dibujarPC;

function dibujarCobro() {
  const c = EST.cajaAbierta.c;
  $('cb1').hidden = !c;
  $('cb0').hidden = !!c;
  if (!c) {
    const cs = clavesCajas(),
      st = cs.map((q, i) => Math.hypot(EST.partida.px - q[0], EST.partida.py - q[1]) <= 2.8 && cajeroEn(i) ? cajeroEn(i).n : null).filter(Boolean);
    $('cb0').textContent = st.length ? '💳 ' + st.join(', ') + ' atiende esta caja. Tú puedes revisar pedidos y personal.' : '😴 Esperando clientes… esta pantalla se actualiza sola cuando alguien llegue al frente de la fila.';
    return;
  }
  const t = totalCompra(c);
  $('lns').innerHTML = c.cart.map(i => '<div class="ln"><span>' + i.q + '</span><span>' + PRODUCTOS[i.p][2] + '</span><span>$' + i.u + '</span><span>$' + i.q * i.u + '</span></div>').join('');
  $('na').textContent = c.cart.reduce((a, i) => a + i.q, 0);
  $('pt').textContent = '$' + t;
  $('pp').textContent = '$' + c.paid;
  $('pcg').textContent = '$' + (c.paid - t);
  $('pg').textContent = '$' + EST.cajaAbierta.g;
  $('tray').innerHTML = EST.cajaAbierta.b.map(d => '<i class="chip">' + (d >= 20 ? '💵' : '🪙') + d + '</i>').join('');
}

const productosDisponibles = () => Object.keys(PRODUCTOS).filter(p => productoDesbloqueado(EST.partida.unl, p));

export function aplicarMejoras() {
  const L = EST.partida.up.cap * 2;
  for (const t in CAPACIDAD_BASE) CAPACIDAD[t] = CAPACIDAD_BASE[t] + L;
}

const tarjetaMejora = u => {
  const [id, ic, nombre, desc, max, costos] = u,
    l = EST.partida.up[id] || 0,
    mx = l >= max,
    dy = diaParaNivel(l),
    txt = mx ? 'MÁXIMO' : EST.partida.day < dy ? '🔒 Día ' + dy : '$' + costos[l];
  return '<div class="pcard up' + (mx ? ' max' : '') + '"><div class="ic">' + ic + '</div><b>' + nombre + '</b><small>' + desc + '</small><div class="dots">' + '●'.repeat(l) + '○'.repeat(max - l) + '</div><button class="buy" data-u="' + id + '"' + (mx ? ' disabled' : '') + '>' + txt + '</button></div>';
};

const tarjetaProducto = p => {
  const o = EST.partida.unl[p],
    [d, c] = PRODUCTOS_ESPECIALES[p];
  return '<div class="pcard un' + (o ? ' done' : '') + '"><img src="' + iconoURL(p) + '"><b>' + PRODUCTOS[p][2] + '</b><small>Vendes a $' + PRODUCTOS[p][1] + ' · ' + PIEZAS_POR_CAJA[p] + ' pzas/caja</small><small>Va en ' + dondeSeGuarda(p) + '</small><button class="buy" data-s="' + p + '"' + (o ? ' disabled' : '') + '>' + (o ? '✅ Tuyo' : EST.partida.day < d ? '🔒 Día ' + d : 'Desbloquear $' + c) + '</button></div>';
};

const tarjetaMueble = t => {
  const o = muebleDesbloqueado(EST.partida.unl, t),
    [d, c] = MUEBLES_BLOQUEADOS[t],
    m = MUEBLES[t];
  return '<div class="pcard un' + (o ? ' done' : '') + '"><div class="ic">' + m[0] + '</div><b>' + m[3] + '</b><small>' + m[5].replace(/ Se desbloquea en.*$/, '') + '</small><small>Construir: $' + m[1] + ' c/u</small><button class="buy" data-f="' + t + '"' + (o ? ' disabled' : '') + '>' + (o ? '✅ Tuyo · ya está en 🔨' : EST.partida.day < d ? '🔒 Día ' + d : 'Desbloquear $' + c) + '</button></div>';
};

function dibujarMejoras() {
  const el = $('tab4');
  let h = '<div class="inf">⭐ Todo se compra con dinero <b>y</b> con los días de tu negocio (vas en el Día ' + EST.partida.day + ').</div>';
  h += '<div class="mj mj-up"><div class="mj-h"><b>⭐ MEJORAS</b><span>Se compran por niveles y se notan en todo el mercado</span></div>';
  GRUPOS_MEJORA.forEach(([g, ic, nombre]) => {
    h += '<div class="mj-s">' + ic + ' ' + nombre + '</div><div class="grid grid4">' + MEJORAS.filter(u => u[6] == g).map(tarjetaMejora).join('') + '</div>';
  });
  h += '</div><div class="mj mj-un"><div class="mj-h"><b>🔓 DESBLOQUEABLES</b><span>Se pagan una sola vez: productos nuevos y muebles</span></div>';
  CATEGORIAS_DESBLOQUEO.forEach(c => {
    h += '<div class="mj-s">' + c.icono + ' ' + c.titulo + ' <em>' + c.nota + '</em></div><div class="grid grid4">' + c.productos.map(tarjetaProducto).join('') + '</div>';
  });
  h += '<div class="mj-s">🪑 Muebles y decoración <em>Después de comprarlos aparecen en 🔨 Construir</em></div><div class="grid grid4">' + Object.keys(MUEBLES_BLOQUEADOS).map(tarjetaMueble).join('') + '</div></div>';
  el.innerHTML = h;
  el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const u = MEJORAS.find(x => x[0] == b.dataset.u),
      l = EST.partida.up[u[0]] || 0,
      c = u[5][l];
    if (EST.partida.day < diaParaNivel(l)) return mostrarMensaje('Aún no: necesitas llegar al día ' + diaParaNivel(l));
    if (EST.partida.m < c) return mostrarMensaje('Te falta dinero');
    EST.partida.m -= c;
    EST.partida.up[u[0]] = l + 1;
    aplicarMejoras();
    EST.reconstruirPendiente = 1;
    pitido(800);
    mostrarMensaje('¡Mejora comprada! ' + u[1] + ' ' + u[2]);
    dibujarPC();
  });
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const p = b.dataset.s,
      [d, c] = PRODUCTOS_ESPECIALES[p];
    if (EST.partida.day < d) return mostrarMensaje('Aún no: necesitas llegar al día ' + d);
    if (EST.partida.m < c) return mostrarMensaje('Te falta dinero');
    EST.partida.m -= c;
    EST.partida.unl[p] = 1;
    pitido(800);
    mostrarMensaje('¡Producto desbloqueado! ' + p + ' ' + PRODUCTOS[p][2]);
    dibujarPC();
  });
  el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    const t = b.dataset.f,
      [d, c] = MUEBLES_BLOQUEADOS[t];
    if (EST.partida.day < d) return mostrarMensaje('Aún no: necesitas llegar al día ' + d);
    if (EST.partida.m < c) return mostrarMensaje('Te falta dinero');
    EST.partida.m -= c;
    EST.partida.unl[claveMueble(t)] = 1;
    pitido(800);
    mostrarMensaje('¡Mueble desbloqueado! ' + MUEBLES[t][0] + ' ' + MUEBLES[t][3] + ' ya está en 🔨 Construir');
    dibujarPC();
  });
}

export function dibujarEnCamino() {
  const e = $('enr');
  if (!e) return;
  e.innerHTML = EST.partida.orders.length ? '<div class="inf"><b>🚚 En camino (' + EST.partida.orders.length + ')</b></div>' + EST.partida.orders.map(o => {
    const t = o.at - EST.partida.gt,
      pr = Math.max(0, Math.min(1, (EST.partida.gt - o.t0) / (o.at - o.t0)));
    return '<div class="eo"><img src="' + iconoURL(o.p) + '"><div><b>' + PRODUCTOS[o.p][2] + '</b><div class="bar2"><i style="width:' + pr * 100 + '%"></i></div></div><b>' + (t > 0 ? Math.ceil(t) + ' s' : '📦 Muelle lleno') + '</b></div>';
  }).join('') : '<div class="inf">Sin pedidos en camino.</div>';
}

function dibujarPedidos() {
  const el = $('tab2'),
    np = EST.partida.orders.length,
    nb = EST.partida.boxes.length,
    cap = p => Object.keys(PERMITIDOS).filter(t => PERMITIDOS[t].includes(p)).map(t => MUEBLES[t][0] + ' ' + CAPACIDAD[t]).join(' · ');
  el.innerHTML = '<div class="inf"><span>🚚 Los pedidos llegan al <b>muelle de descarga</b> (afuera, junto a la puerta trasera del almacén) en ~' + (20 - 4 * EST.partida.up.dl) + ' s.</span><b>Cajas: ' + (nb + np) + '/14</b></div><div class="grid grid4">' + productosDisponibles().map(p => {
    const q = EST.cantidadesPedido[p] || 1;
    return '<div class="pcard"><img src="' + iconoURL(p) + '"><b>' + PRODUCTOS[p][2] + '</b><div class="tag"><i>📦 ' + piezasPorCaja(PIEZAS_POR_CAJA[p], EST.partida.up) + ' pzas</i><i>💲 $' + costoCaja(PRODUCTOS[p][0], PIEZAS_POR_CAJA[p], EST.partida.up) + '</i></div><small>Vendes a $' + precioVenta(PRODUCTOS[p][1], EST.partida.up) + ' c/u (frío x2)</small><small>Cabe en: ' + cap(p) + '</small><div class="qt"><button data-m="' + p + '">−</button><b>' + q + '</b><button data-a="' + p + '">＋</button></div><button class="buy" data-o="' + p + '">Pedir · $' + costoCaja(PRODUCTOS[p][0], PIEZAS_POR_CAJA[p], EST.partida.up) * q + '</button></div>';
  }).join('') + '</div><div id="enr"></div>';
  dibujarEnCamino();
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    EST.cantidadesPedido[b.dataset.m] = Math.max(1, (EST.cantidadesPedido[b.dataset.m] || 1) - 1);
    dibujarPC();
  });
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    EST.cantidadesPedido[b.dataset.a] = Math.min(6, (EST.cantidadesPedido[b.dataset.a] || 1) + 1);
    dibujarPC();
  });
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const p = b.dataset.o,
      q = EST.cantidadesPedido[p] || 1,
      c = costoCaja(PRODUCTOS[p][0], PIEZAS_POR_CAJA[p], EST.partida.up) * q;
    if (EST.partida.m < c) return mostrarMensaje('No te alcanza el dinero');
    if (EST.partida.boxes.length + EST.partida.orders.length + q > 14) return mostrarMensaje('Máximo 14 cajas entre muelle, almacén y pedidos');
    EST.partida.m -= c;
    for (let i = 0; i < q; i++) EST.partida.orders.push({
      p,
      n: piezasPorCaja(PIEZAS_POR_CAJA[p], EST.partida.up),
      t0: EST.partida.gt,
      at: EST.partida.gt + 20 - 4 * EST.partida.up.dl + i * 1.5
    });
    EST.cantidadesPedido[p] = 1;
    pitido(500);
    mostrarMensaje('Pedido enviado 🚚 (' + q + ' caja' + (q > 1 ? 's' : '') + ')');
    dibujarPC();
  });
}

function dibujarAlmacen() {
  const el = $('tab3'),
    bs = EST.partida.boxes,
    dk = bs.filter(b => b.loc == 'dock').length,
    rk = bs.filter(b => b.loc == 'rack').length,
    sold = p => Object.values(EST.partida.cells).reduce((a, c) => a + ((buscarProducto(c, p) || {}).n || 0), 0);
  el.innerHTML = '<div class="inf">📦 Las cajas se abren en el <b>cuarto del almacén</b>: acércate a una caja y presiona E. Aquí solo ves el inventario.</div><div class="kp"><span>Muelle<b>' + dk + '/6</b></span><span>Estantes del almacén<b>' + rk + '/16</b></span><span>Cargando<b>' + cajasCargando().length + '/' + capacidadCarga() + '</b></span></div><table class="tb2"><tr><th></th><th>Producto</th><th>Pzas/caja</th><th>Cajas cerradas</th><th>Sueltas</th><th>En venta</th></tr>' + productosDisponibles().map(p => '<tr><td><img src="' + iconoURL(p) + '"></td><td>' + PRODUCTOS[p][2] + '</td><td>' + PIEZAS_POR_CAJA[p] + '</td><td>' + bs.filter(b => b.p == p).length + '</td><td>' + (EST.partida.inv[p] || 0) + '</td><td>' + sold(p) + '</td></tr>').join('') + '</table><div class="inf">Capacidad por mueble: 🗄️ Estante ' + CAPACIDAD.shelf + ' pzas · 🍞 Panadería ' + CAPACIDAD.bread + ' · 🧊 Refri ' + CAPACIDAD.fridge + '</div>';
}

export function entregarPedidos() {
  EST.partida.orders = EST.partida.orders.filter(o => {
    if (EST.partida.gt < o.at) return true;
    const i = ranuraMuelleLibre();
    if (i < 0) return true;
    EST.partida.boxes.push({
      p: o.p,
      n: o.n || PIEZAS_POR_CAJA[o.p],
      loc: 'dock',
      slot: i
    });
    EST.reconstruirPendiente = 1;
    mostrarMensaje('📦 ¡Llegó una caja de ' + o.p + ' al muelle!');
    pitido(700);
    return false;
  });
}

export function efectoBilletes(big) {
  const w = $('w'),
    W2 = w.clientWidth,
    H2 = w.clientHeight;
  for (let i = 0; i < (big ? 10 : 5); i++) {
    const b = document.createElement('div');
    b.className = 'bill';
    b.textContent = i % 3 ? '💵' : '💰';
    b.style.left = W2 / 2 - 15 + (Math.random() * 100 - 50) + 'px';
    b.style.top = H2 / 2 + (Math.random() * 40 - 20) + 'px';
    b.style.setProperty('--dx', -W2 / 2 + 70 + Math.random() * 60 + 'px');
    b.style.setProperty('--dy', -H2 / 2 + 40 + Math.random() * 40 + 'px');
    b.style.setProperty('--r', Math.random() * 720 - 360 + 'deg');
    b.style.animationDelay = i * .07 + 's';
    w.appendChild(b);
    setTimeout(() => b.remove(), 1900);
  }
}

export function cerrarCaja() {
  EST.cajaAbierta = null;
  $('pos').hidden = true;
}

export function arrancarComputadora() {
  // clic fuera del monitor (en el fondo oscuro) cierra la pantalla, igual que ✖ o Esc
  $('pos').addEventListener('pointerdown', e => {
    if (e.target === $('pos')) cerrarCaja();
  });
  [1, 2, 5, 10, 20, 50, 100, 200].forEach(d => {
    const b = document.createElement('button');
    b.textContent = '$' + d;
    b.className = 'mny c' + d;
    b.onclick = () => {
      if (EST.cajaAbierta && EST.cajaAbierta.c) {
        EST.cajaAbierta.g += d;
        EST.cajaAbierta.b.push(d);
        redibujarCaja();
      }
    };
    $('pk').appendChild(b);
  });
  $('pc').onclick = () => {
    if (EST.cajaAbierta) {
      EST.cajaAbierta.g = 0;
      EST.cajaAbierta.b = [];
      redibujarCaja();
    }
  };
  document.querySelectorAll('.task [data-tab]').forEach(b => b.onclick = () => {
    EST.pestana = +b.dataset.tab;
    if (EST.cajaAbierta) {
      EST.cajaAbierta.man = 1;
      dibujarPC();
    }
  });
  $('op').onclick = alternarLocal;
  $('px').onclick = cerrarCaja;
  $('po').onclick = () => {
    if (!EST.cajaAbierta || !EST.cajaAbierta.c) return;
    const c = EST.cajaAbierta.c,
      g = EST.cajaAbierta.g;
    EST.cajaAbierta.c = null;
    EST.cajaAbierta.g = 0;
    EST.cajaAbierta.b = [];
    terminarCompra(c, g);
    dibujarPC();
  };
}

