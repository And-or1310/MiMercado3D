// @ts-nocheck
/**
 * Personal — Empleados: roles, sueldos, turnos, tareas y sus pantallas.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, CAPACIDAD, buscarProducto, totalPiezas } from './datos'
import { columnaPuerta, filaPuerta, limitesActuales, mostrarMensaje, pitido } from './estado'
import { escena, liberar, texturaEmoji } from './escena'
import { crearPersona } from './persona'
import { ESTANTES_ALMACEN, nivelEstanteLibre } from './almacen'
import { DURACION_DIA, buscarCamino, clavesCajas, clavesEstantes, esTransitable } from './mundo'
import { dibujarPC } from './computadora'
import { actualizarInterfaz } from './actualizar'

// ---------- PERSONAL ----------
const DIA_DESBLOQUEO_PERSONAL = 10;

const FRACCION_TURNO = .8;

const HORAS_JORNADA = 12;

const ROLES = {
  cash: ['Cajero/a', ['Velocidad', 'Precisión'], 'Atiende una caja sin ayuda. La precisión reduce errores de cambio (multas).'],
  clean: ['Conserje', ['Velocidad', 'Orden'], 'Limpia la basura y ayuda a que se ensucie menos.'],
  stock: ['Almacenista', ['Velocidad', 'Habilidad'], 'Pasa cajas del muelle al almacén. Hab. 4: abre cajas que hacen falta. Hab. 7: resurte muebles.'],
  multi: ['Multiusos', ['Velocidad', 'Destreza'], 'Trabaja donde tú le digas. La destreza cuenta como precisión (caja), orden (limpieza) o habilidad (almacén).']
};

const PUESTOS = {
  cash: ['💳', 'Caja'],
  clean: ['🧹', 'Limpieza'],
  stock: ['📦', 'Almacén']
};

const EMPLEADOS = [{
  id: 'a1',
  role: 'multi',
  n: 'Andy',
  em: '🛠️',
  d: 'Hace de todo, pero cobra por hora.',
  sk: [4, 3],
  w: 3,
  sh: 0x8e24aa,
  u: 1,
  fee: 40
}, {
  id: 'c1',
  role: 'cash',
  n: 'Lupita',
  em: '👩‍💼',
  d: 'Rápida, pero se confunde con el cambio.',
  sk: [6, 2],
  w: 14,
  sh: 0xe91e63,
  u: DIA_DESBLOQUEO_PERSONAL,
  fee: 80
}, {
  id: 'c2',
  role: 'cash',
  n: 'Beto',
  em: '👨‍💼',
  d: 'Lento, pero muy cuidadoso.',
  sk: [3, 6],
  w: 14,
  sh: 0x1e88e5,
  u: DIA_DESBLOQUEO_PERSONAL,
  fee: 80
}, {
  id: 'l1',
  role: 'clean',
  n: 'Doña Mary',
  em: '🧹',
  d: 'Barre sin parar.',
  sk: [4, 4],
  w: 10,
  sh: 0x43a047,
  u: DIA_DESBLOQUEO_PERSONAL,
  fee: 80
}, {
  id: 's1',
  role: 'stock',
  n: 'Tomás',
  em: '📦',
  d: 'Fuerte, ayuda con las cajas.',
  sk: [4, 3],
  w: 12,
  sh: 0xfb8c00,
  u: DIA_DESBLOQUEO_PERSONAL,
  fee: 80
}];

EST.ayudantes = {};

const datosEmpleado = f => EST.partida.staff[f.id];

const rolEmpleado = f => f.role == 'multi' ? datosEmpleado(f) && datosEmpleado(f).post || 'clean' : f.role;

export const habilidad = (f, i) => Math.min(10, f.sk[i] + datosEmpleado(f).lv - 1);

const sueldo = (f, l) => Math.round(f.w * (1 + .6 * ((l || datosEmpleado(f).lv) - 1)));

const unidadSueldo = f => f.role == 'multi' ? '/hora' : '/día';

const sueldoPorSegundo = f => f.role == 'multi' ? sueldo(f) / (DURACION_DIA / HORAS_JORNADA) : sueldo(f) / (DURACION_DIA * FRACCION_TURNO);

export const empleadosActivos = r => EMPLEADOS.filter(f => datosEmpleado(f) && datosEmpleado(f).on && rolEmpleado(f) == r);

export const cajeroEn = i => empleadosActivos('cash')[i] || null;

const finDeTurno = () => !EST.partida.open || EST.partida.t >= DURACION_DIA * FRACCION_TURNO;

export function cerrarTurno(m) {
  let n = 0;
  EMPLEADOS.forEach(f => {
    if (datosEmpleado(f) && datosEmpleado(f).on) {
      datosEmpleado(f).on = 0;
      n++;
    }
  });
  if (n && m) mostrarMensaje(m);
}

function moverAyudante(A, dt, sp) {
  if (!A.path.length) return 0;
  const [tx, ty] = A.path[0],
    d = Math.hypot(tx - A.x, ty - A.y);
  if (d <= sp * dt) {
    A.x = tx;
    A.y = ty;
    A.path.shift();
  } else {
    A.x += (tx - A.x) / d * sp * dt;
    A.y += (ty - A.y) / d * sp * dt;
    A.m.rotation.y = Math.atan2(tx - A.x, ty - A.y);
  }
  return 1;
}

/** Siguiente punto de la ronda del conserje: una celda libre del local, lejos de donde está y fuera del paso de la puerta. */
function caminoDePatrulla(A) {
  const L = limitesActuales(),
    ax = Math.round(A.x),
    ay = Math.round(A.y),
    c = [];
  for (let x = L.x0; x <= L.x1; x++) for (let y = L.y0; y <= L.y1; y++) {
    if (!esTransitable(x, y) || x == columnaPuerta() && y >= L.y1 - 1) continue;
    if (Math.abs(x - ax) + Math.abs(y - ay) >= 3) c.push([x, y]);
  }
  for (let i = 0; i < 4 && c.length; i++) {
    const j = Math.floor(Math.random() * c.length),
      p = buscarCamino([ax, ay], c[j], true);
    if (p && p.length) return p;
    c.splice(j, 1);
  }
  return [];
}

function tareaAlmacenista(f) {
  const h = habilidad(f, 1),
    d = EST.partida.boxes.find(b => b.loc == 'dock');
  if (d) for (let i = 0; i < ESTANTES_ALMACEN.length; i++) {
    const l = nivelEstanteLibre(i);
    if (l >= 0) {
      d.loc = 'rack';
      d.slot = i * 2 + l;
      EST.reconstruirPendiente = 1;
      pitido(450, .05);
      return 1;
    }
  }
  if (h >= 7) for (const k of clavesEstantes()) {
    const c = EST.partida.cells[k],
      cp = CAPACIDAD[c.t];
    for (const it of c.it || []) {
      if (it.n <= cp * .5 && EST.partida.inv[it.p] > 0 && totalPiezas(c) < cp) {
        const q = Math.min(cp - totalPiezas(c), EST.partida.inv[it.p]);
        EST.partida.inv[it.p] -= q;
        it.n += q;
        EST.reconstruirPendiente = 1;
        pitido(660, .05);
        actualizarInterfaz();
        return 1;
      }
    }
  }
  if (h >= 4) {
    const low = p => clavesEstantes().some(k => {
        const c = EST.partida.cells[k],
          i = buscarProducto(c, p);
        return i && i.n <= CAPACIDAD[c.t] * .5;
      }),
      b = EST.partida.boxes.find(b => b.loc == 'rack' && low(b.p) && !(EST.partida.inv[b.p] > 0));
    if (b) {
      EST.partida.boxes.splice(EST.partida.boxes.indexOf(b), 1);
      EST.partida.inv[b.p] = (EST.partida.inv[b.p] || 0) + b.n;
      EST.reconstruirPendiente = 1;
      pitido(600, .05);
      actualizarInterfaz();
      return 1;
    }
  }
  return 0;
}

export function actualizarPersonal(dt) {
  if (finDeTurno()) cerrarTurno(EST.partida.open ? '🌙 El personal terminó su turno' : '🔴 Cerraste: el personal se fue a casa');
  EMPLEADOS.forEach(f => {
    const s = datosEmpleado(f);
    if (s && s.on) EST.partida.wg += sueldoPorSegundo(f) * dt;
  });
  EMPLEADOS.forEach(f => {
    const on = datosEmpleado(f) && datosEmpleado(f).on,
      r = on ? rolEmpleado(f) : null;
    let a = EST.ayudantes[f.id];
    if (a && (!on || a.r != r)) {
      escena.remove(a.m);
      liberar(a.m);
      delete EST.ayudantes[f.id];
      a = null;
    }
    if (!on) return;
    if (!a) {
      const m = crearPersona(f.sh, 0xffd9b3);
      m.sp.material.map = texturaEmoji(f.em);
      escena.add(m);
      a = EST.ayudantes[f.id] = {
        m,
        r,
        x: r == 'stock' ? -3 : columnaPuerta(),
        y: r == 'stock' ? 2 : filaPuerta(),
        path: [],
        tm: 0,
        wk: 0,
        k: null
      };
    }
    const A = a,
      M = A.m;
    let mv = 0;
    if (r == 'cash') {
      const c = clavesCajas()[empleadosActivos('cash').indexOf(f)];
      M.visible = !!c;
      if (c) {
        A.x = c[0];
        A.y = c[1] - .55;
        M.rotation.y = 0;
      }
    } else if (r == 'clean') {
      const dd = k => {
          const [x, y] = k.split(',').map(Number);
          return Math.hypot(x - A.x, y - A.y);
        },
        ms = Object.keys(EST.partida.mess).sort((a, b) => dd(a) - dd(b));
      if (A.k && !EST.partida.mess[A.k]) {
        A.k = null;
        A.path = [];
      }
      if (!A.k && ms.length) {
        A.k = ms[0];
        const [x, y] = A.k.split(',').map(Number);
        A.path = buscarCamino([Math.round(A.x), Math.round(A.y)], [x, y]);
        A.tm = 0;
      }
      if (!A.k) {
        // sin basura que limpiar: recorre el local barriendo, para que no se quede parado en la puerta
        if (A.path.length) mv = moverAyudante(A, dt, 1.2 + .1 * habilidad(f, 0));else {
          A.tm += dt;
          if (A.tm < A.espera - 1.2) A.wk = .2;
          if (A.tm >= (A.espera || 0)) {
            A.tm = 0;
            A.espera = 1.5 + Math.random() * 3;
            A.path = caminoDePatrulla(A);
          }
        }
      }
      if (A.k) {
        if (A.path.length) mv = moverAyudante(A, dt, 1.8 + .15 * habilidad(f, 0));else {
          A.tm += dt;
          A.wk = .2;
          if (A.tm >= Math.max(.8, 3.2 - .25 * habilidad(f, 0))) {
            delete EST.partida.mess[A.k];
            A.k = null;
            EST.reconstruirPendiente = 1;
            pitido(300, .05);
          }
        }
      }
    } else {
      A.tm += dt;
      if (A.tm >= Math.max(3, 17 - 1.3 * habilidad(f, 0))) {
        A.tm = 0;
        if (tareaAlmacenista(f)) A.wk = .9;
      }
    }
    M.position.set(A.x * 2, 0, A.y * 2);
    const w = Math.sin(EST.tiempoAnimacion * 9) * .6 * mv;
    M.legs[0].rotation.x = w;
    M.legs[1].rotation.x = -w;
    M.arms[0].rotation.x = A.wk > 0 ? -1.5 : -w;
    M.arms[1].rotation.x = w;
    A.wk = Math.max(0, A.wk - dt);
  });
}

EST.personalAbierto = null;

EST.gerenteScroll = null;

export function dibujarPersonal() {
  const el = $('tab5'),
    F = id => EMPLEADOS.find(x => x.id == id),
    noCash = () => empleadosActivos('cash').length >= clavesCajas().length,
    nOn = EMPLEADOS.filter(f => datosEmpleado(f) && datosEmpleado(f).on).length;
  // Cada persona es una tarjeta siempre abierta: quién es, en qué estado está y UN botón grande con lo siguiente que hay que hacer.
  const card = f => {
    const s = datosEmpleado(f),
      R = ROLES[f.role],
      ok = EST.partida.day >= f.u,
      r = s ? rolEmpleado(f) : f.role,
      est = !s ? ok ? ['hire', '💼 SIN CONTRATAR'] : ['lock', '🔒 DÍA ' + f.u] : s.on ? ['on', '🟢 TRABAJANDO · ' + PUESTOS[r][0] + ' ' + PUESTOS[r][1]] : ['idle', '⚪ DESCANSANDO'];
    let h = '<div class="pc ' + est[0] + '" title="' + R[2].replace(/"/g, '') + '"><div class="pt"><div class="em">' + f.em + '</div><div class="nm"><b>' + f.n + '</b><small>' + R[0] + (s ? ' · Nivel ' + s.lv : '') + '</small></div></div><div class="pe">' + est[1] + '</div><div class="pdd">' + f.d + '</div>';
    [0, 1].forEach(i => {
      const v = s ? habilidad(f, i) : f.sk[i];
      h += '<div class="sk"><span>' + R[1][i] + '</span><div class="bar2"><i style="width:' + v * 10 + '%"></i></div><b>' + v + '</b></div>';
    });
    h += '<div class="pw">💲 Sueldo: <b>$' + (s ? sueldo(f) : sueldo(f, 1)) + unidadSueldo(f) + '</b></div>';
    if (!s) h += '<button class="buy big" data-h="' + f.id + '"' + (ok ? '' : ' disabled') + '>' + (ok ? '✋ Contratar · $' + f.fee : '🔒 Se desbloquea el día ' + f.u) + '</button>';else {
      if (f.role == 'multi') h += '<div class="pp"><small>Puesto:</small>' + Object.keys(PUESTOS).map(k => '<button class="' + (r == k ? 'on' : '') + '" data-po="' + f.id + '|' + k + '">' + PUESTOS[k][0] + ' ' + PUESTOS[k][1] + '</button>').join('') + '</div>';
      h += '<button class="buy big' + (s.on ? ' off' : '') + '" data-as="' + f.id + '">' + (s.on ? '⏹️ Quitar de su puesto' : '▶️ Asignar a ' + PUESTOS[r][1]) + '</button><div class="pp"><button data-lo="' + f.id + '"' + (s.lv <= 1 ? ' disabled' : '') + ' title="Bajar sueldo">⬇️</button><button data-up="' + f.id + '"' + (s.lv >= 5 ? ' disabled' : '') + ' title="Más sueldo = trabaja mejor">⬆️ Subir sueldo' + (s.lv < 5 ? ' a $' + sueldo(f, s.lv + 1) : '') + '</button><button class="fi" data-fi="' + f.id + '">Despedir</button></div>';
    }
    return h + '</div>';
  };
  el.innerHTML = '<div class="pguia"><b>¿Cómo funciona?</b><span><i>1</i> Contrata</span><span><i>2</i> Asígnale un puesto con ▶️ cada día</span><span><i>3</i> Trabaja hasta cerrar (o las 5:30 PM)</span></div><div class="pres"><span>👥 Trabajando ahora: <b>' + nOn + '</b></span><span>💲 Sueldos de hoy: <b>$' + Math.round(EST.partida.wg) + '</b></span><span>💳 Cajas libres para cajeros: <b>' + Math.max(0, clavesCajas().length - empleadosActivos('cash').length) + '</b></span></div>' + (EST.partida.day < DIA_DESBLOQUEO_PERSONAL ? '<div class="inf">🔒 El resto del equipo se desbloquea el <b>día ' + DIA_DESBLOQUEO_PERSONAL + '</b> (vas en el día ' + EST.partida.day + '). ¡Andy ya está disponible!</div>' : '') + '<div class="pgrid">' + EMPLEADOS.map(card).join('') + '</div>';
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const f = F(b.dataset.h);
    if (EST.partida.day < f.u) return mostrarMensaje('Disponible desde el día ' + f.u);
    if (EST.partida.m < f.fee) return mostrarMensaje('Te falta dinero');
    EST.partida.m -= f.fee;
    EST.partida.staff[f.id] = {
      lv: 1,
      on: 0
    };
    pitido(800);
    mostrarMensaje('Contrataste a ' + f.n + ' ' + f.em);
    dibujarPC();
  });
  el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
    const f = F(b.dataset.up);
    if (datosEmpleado(f).lv < 5) {
      datosEmpleado(f).lv++;
      pitido(700);
      mostrarMensaje('Subiste el sueldo de ' + f.n + ': $' + sueldo(f) + unidadSueldo(f));
    }
    dibujarPC();
  });
  el.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => {
    const f = F(b.dataset.lo);
    if (datosEmpleado(f).lv > 1) {
      datosEmpleado(f).lv--;
      mostrarMensaje('Bajaste el sueldo de ' + f.n + ': $' + sueldo(f) + unidadSueldo(f));
    }
    dibujarPC();
  });
  el.querySelectorAll('[data-fi]').forEach(b => b.onclick = () => {
    const f = F(b.dataset.fi);
    if (!confirm('¿Despedir a ' + f.n + '? Perderás lo que pagaste por contratarle.')) return;
    delete EST.partida.staff[f.id];
    EST.personalAbierto = null;
    dibujarPC();
  });
  el.querySelectorAll('[data-po]').forEach(b => b.onclick = () => {
    const [id, k] = b.dataset.po.split('|'),
      f = F(id),
      s = datosEmpleado(f);
    if (s.on && k == 'cash' && rolEmpleado(f) != 'cash' && noCash()) return mostrarMensaje('Sin caja libre: construye otra 💳 caja');
    s.post = k;
    mostrarMensaje(f.n + ' ahora va a ' + PUESTOS[k][1]);
    dibujarPC();
  });
  el.querySelectorAll('[data-as]').forEach(b => b.onclick = () => {
    const f = F(b.dataset.as),
      s = datosEmpleado(f);
    if (s.on) {
      s.on = 0;
      mostrarMensaje(f.n + ' se retiró de su puesto');
    } else {
      if (!EST.partida.open) return mostrarMensaje('No se puede asignar: el local está cerrado');
      if (EST.partida.t >= DURACION_DIA * FRACCION_TURNO) return mostrarMensaje('No se puede asignar: ya es de noche');
      if (rolEmpleado(f) == 'cash' && noCash()) return mostrarMensaje('Sin caja libre: construye otra 💳 caja para otro cajero');
      s.on = 1;
      pitido(600);
      mostrarMensaje(f.n + ' ya está en su puesto ✅');
    }
    dibujarPC();
  });
}

const datosGerente = () => {
  const pr = p => Math.round((.32 - .03 * p) * 100) + '%',
    hr = Math.round(DURACION_DIA / HORAS_JORNADA);
  return [{
    i: '🚀',
    t: 'Empieza aquí',
    s: 'Tu rutina de cada día',
    b: [['h', 'Rutina del día'], ['n', ['Abre el local con el botón 🟢 de arriba a la izquierda, o con F junto a la puerta de cristal.', 'Pide cajas en 🛒 Pedidos (en esta compu). Llegan al muelle, afuera de la puerta trasera del almacén.', 'Llévalas al almacén, ábrelas con E y acomoda los productos en tus muebles.', 'Cuando alguien llegue al frente de la fila, cobra aquí en 💳. La pantalla se actualiza sola.', 'Si ves 💩, límpiala manteniendo E.', 'Al anochecer mira cuánto ganaste y cuánto pagaste de sueldos.']], ['tip', '¿Mucho trabajo? Contrata a <b>Andy</b> desde el día 1: hace de todo y solo cobra por hora.'], ['h', 'Lo que más importa'], ['l', ['⭐ <b>Reputación</b>: más estrellas = más clientes.', '💳 <b>Cambio exacto</b>: propina y estrellas.', '🧹 <b>Tienda limpia</b>: la basura espanta clientes.']]]
  }, {
    i: '🚪',
    t: 'Puerta, noche y mejoras',
    s: 'Abrir, cerrar, dormir y crecer',
    b: [['h', 'La puerta de cristal'], ['l', ['Junto a la puerta presiona <b>F</b> para abrir o cerrar el local. El letrero cambia entre ABIERTO y CERRADO.', 'Cerrado: nadie entra, pero tú siempre puedes salir. Para volver a entrar ábrelo con F desde afuera.', 'No puedes cerrar si estás parado dentro del marco de la puerta.']], ['h', 'La noche'], ['p', 'A las <b>8:00 PM</b> cierra el día: se pagan sueldos y ves tu resumen. La noche dura un buen rato: no llegan clientes, así que aprovecha para surtir, limpiar y construir. El botón <b>😴 Dormir</b> (arriba a la derecha) te lleva al amanecer.'], ['h', 'Mejoras y desbloqueables'], ['l', ['En 💻 <b>⭐ Mejoras</b>, arriba (azul) están las mejoras por niveles: mayorista, marcas premium, cajas grandes, escoba, caja veloz…', 'Abajo (verde) pagas una sola vez para desbloquear frutas, verduras, más panes, refrigerados y muebles como la 🥬 Frutería o los pasillos.', 'Los muebles desbloqueados aparecen en 🔨 Construir. Ahí también puedes elegir su 🎨 color o usar 🖌️ Pintar.']]]
  }, {
    i: '💳',
    t: 'Cobrar y dar cambio',
    s: 'Qué pasa si te equivocas',
    b: [['h', 'Cómo se cobra'], ['l', ['<b>RECIBIDO</b>: lo que pagó el cliente.', '<b>CAMBIO</b>: lo que le debes devolver.', '<b>ENTREGADO</b>: lo que llevas puesto con los botones de monedas y billetes.']], ['p', 'Cuando ENTREGADO sea igual a CAMBIO, presiona <b>Cobrar ✅</b> (F10). Si te equivocas, <b>Borrar</b> (F2).'], ['h', 'Los 3 resultados posibles'], ['r', [['✅ Cambio exacto', '+propina y +0.06 ⭐', 'up'], ['😅 Diste de más', 'pierdes la diferencia y −0.02 ⭐', 'dn'], ['😠 Diste de menos', 'multa, queja y −0.3 ⭐', 'dn']]], ['ok', '<b>Exacto:</b> cobras la venta completa, recibes propina y subes tu reputación.'], ['no', '<b>De más:</b> regalas dinero al cliente. No hay propina ni multa, pero sí pierdes esa plata.'], ['no', '<b>De menos:</b> devuelves lo que faltó <b>más una multa</b> ($3 + la mitad de lo que faltó), el cliente se va furioso y cuenta como <b>queja</b>.'], ['h', 'Las quejas'], ['p', 'A la <b>3ª queja del día</b> llega la inspección: <b>−$25 y −0.5 ⭐</b>. Las quejas se reinician cada mañana.'], ['tip', 'A veces (más o menos 1 de cada 8) el cliente paga exacto: no hay cambio, solo presiona Cobrar.'], ['h', 'Si el cliente se cansa'], ['p', 'Si tardas demasiado, se va de la fila y pierdes <b>0.15 ⭐</b>. Revisa la compu de vez en cuando.']]
  }, {
    i: '🫙',
    t: 'Propinas',
    s: 'Cómo ganarlas',
    b: [['h', '¿Cuándo hay propina?'], ['ok', 'Solo cuando <b>tú</b> cobras con <b>cambio exacto</b>.'], ['r', [['Compra de hasta $30', '+$1 de propina', 'up'], ['Compra de más de $30', '+$2 de propina', 'up']]], ['h', '¿A dónde va?'], ['l', ['Se suma <b>directo a tu dinero</b> 💰.', 'Llena el <b>frasco 🫙</b> del mostrador y el contador de arriba.']], ['h', '¿Cuándo NO hay?'], ['l', ['Si diste de más o de menos.', 'Si cobró un <b>cajero empleado</b> (ellos no generan propina).']], ['tip', 'Una propina parece poca, pero cada cobro perfecto también te da <b>+0.06 ⭐</b>, el doble que un cobro normal.']]
  }, {
    i: '⭐',
    t: 'Reputación',
    s: 'El estatus de tu mercado',
    b: [['h', '¿Qué es?'], ['p', 'Es tu calificación de <b>1 a 5 ⭐</b> (empiezas con 3). La ves arriba, junto al reloj.'], ['h', '¿Para qué sirve?'], ['r', [['1 ⭐', 'un cliente cada ~14 s', 'dn'], ['3 ⭐', 'un cliente cada ~10 s', ''], ['5 ⭐', 'un cliente cada ~6 s', 'up']]], ['p', 'Con 5 ⭐ llegan más del <b>doble</b> de clientes que con 1 ⭐.'], ['h', 'Lo que la sube'], ['r', [['Cobro con cambio exacto', '+0.06', 'up'], ['Venta cobrada por un cajero', '+0.03', 'up'], ['Cobro con cambio exacto a tiempo', '+propina', 'up']]], ['h', 'Lo que la baja'], ['r', [['Cliente no encuentra nada', '−0.12', 'dn'], ['Producto del pedido agotado', '−0.05 c/u', 'dn'], ['Cliente se cansa de esperar', '−0.15', 'dn'], ['Error de tu cajero', '−0.15', 'dn'], ['Mapache se escapa', '−0.2', 'dn'], ['Faltó cambio (tú)', '−0.3', 'dn'], ['Inspección (3 quejas)', '−0.5', 'dn'], ['Diste cambio de más', '−0.02', 'dn']]], ['no', 'Con pocas estrellas casi nadie llega. Cuidar la reputación vale más que ahorrar unos pesos.'], ['tip', 'Mantén los estantes <b>surtidos</b>: es lo que más estrellas te protege.']]
  }, {
    i: '👥',
    t: 'Tu equipo',
    s: 'Quién es quién',
    b: [['h', 'Los empleados'], ['l', EMPLEADOS.map(f => '<b>' + f.em + ' ' + f.n + '</b> · ' + ROLES[f.role][0] + ' · desde el día ' + f.u + '<br>' + f.d)], ['h', 'Estadísticas'], ['p', 'Cada uno tiene 2 barras del 1 al 10. <b>Subir el sueldo</b> sube su nivel y <b>+1 a cada barra</b> (máx. nivel 5). Bajarlo las baja.'], ['h', '💳 Cajeros'], ['l', ['Cada cajero necesita <b>su propia caja</b>. Construye más en 🔨.', '<b>Precisión</b> baja los errores: con 2 se equivoca ' + pr(2) + ' de las veces, con 6 ' + pr(6) + ' y con 10 ' + pr(10) + '.', 'Un error cuesta multa ($2 + 10% de la venta) y −0.15 ⭐.']], ['h', '🧹 Conserje'], ['l', ['<b>Velocidad</b>: limpia más rápido.', '<b>Orden</b>: la tienda se ensucia menos.']], ['h', '📦 Almacenista'], ['l', ['Siempre pasa cajas del muelle al almacén.', '<b>Habilidad 4+</b>: abre cajas que hacen falta.', '<b>Habilidad 7+</b>: resurte los muebles.', 'No hace pedidos: eso lo haces tú.']], ['h', '🛠️ Andy'], ['l', ['Tú eliges su puesto: <b>Caja, Limpieza o Almacén</b>.', 'Lo activas y desactivas cuando quieras.', 'Su <b>Destreza</b> cuenta como precisión, orden o habilidad.']]]
  }, {
    i: '💰',
    t: 'Sueldos y turnos',
    s: 'Cuánto cuesta cada uno',
    b: [['h', 'Turnos'], ['l', ['Debes <b>asignarlos cada mañana</b>. No se quedan de un día a otro.', 'Se van solos a las <b>5:30 PM</b> o cuando <b>cierras</b> el local.', 'No se puede asignar con el local cerrado ni de noche.']], ['h', '¿Cómo se paga?'], ['l', ['Solo pagas el <b>tiempo que trabajan</b>.', 'Se descuenta al terminar el día.', 'Si no te alcanza, se paga lo que haya y verás cuánto faltó.', '<b>Andy cobra por hora</b> (1 hora de juego = ' + hr + ' s reales). Los demás, por día.']], ['h', 'Sueldo por nivel (1 → 5)'], ['r', EMPLEADOS.map(f => [f.em + ' ' + f.n, '$' + sueldo(f, 1) + ' → $' + sueldo(f, 5) + unidadSueldo(f), ''])], ['no', 'Gente activa con el local vacío = pagas sin ganar nada.'], ['tip', 'Actívalos cuando haya muchos clientes. Si "Hoy $" no sube, desactívalos.'], ['tip', 'Despedir cuesta lo que pagaste al contratar. Si solo quieres descansar a alguien, <b>desactívalo</b>.']]
  }, {
    i: '🧹',
    t: 'Basura y mapaches',
    s: 'Limpieza y ladrones',
    b: [['h', 'Basura 💩'], ['l', ['Aparece sola después de algunas ventas (los botes 🗑️ y el conserje la reducen).', 'Para limpiarla <b>mantén presionada E</b> unos 0.7 s. Ganas $1.', 'Cada 💩 en el piso espanta cerca de <b>10%</b> de los clientes nuevos.']], ['h', 'Mapaches 🦝'], ['l', ['Entran cada 1 o 2 minutos si el local está abierto y hay productos.', 'Golpéalos con <b>Enter</b> (5 de vida). El bate 🏏 pega más fuerte.', 'Roban hasta 3 productos de tus muebles.']], ['r', [['Lo derrotas', '+$20 y recuperas lo robado', 'up'], ['Se escapa', '−0.2 ⭐ y pierdes lo robado', 'dn']]]]
  }, {
    i: '📦',
    t: 'Cajas y almacén',
    s: 'Pedidos y muebles',
    b: [['h', 'El camino de una caja'], ['n', ['La pides en 🛒 Pedidos (tarda ~20 s).', 'Llega al <b>muelle</b>, afuera de la puerta trasera del almacén.', 'La cargas con E y la llevas al <b>almacén</b>.', 'La guardas en un estante o la abres con E.', 'Acomodas los productos en tus muebles.']], ['l', ['Máximo <b>14 cajas</b> entre muelle, almacén y pedidos.', 'Mejora 💪 Fuerza de carga para llevar varias (cada una te hace 5% más lento).']], ['h', 'Tus muebles'], ['r', [['🗄️ Estante', 'hasta 3 productos · 16 pzas', ''], ['🍞 Panadería', 'hasta 2 productos · 10 pzas', ''], ['🧊 Refri', 'hasta 3 productos · 12 pzas', ''], ['🛒 Góndola doble', 'hasta 4 productos · 24 pzas · dos caras', ''], ['❄️ Refri isla', 'hasta 4 productos · 24 pzas · dos caras · x2', '']]], ['tip', 'La capacidad es total para todos los productos del mueble. Lo del refri se vende al <b>doble</b>.']]
  }, {
    i: '🧾',
    t: 'Cajas y fila',
    s: 'Dónde se forma la fila',
    b: [['h', '¿Hacia dónde crece la fila?'], ['p', 'Los clientes se forman <b>frente a la caja, hacia la puerta</b> (en el piso verás cuadros verdes con flechas). Esa zona debe quedar libre de muebles.'], ['h', 'Dónde conviene agregar más cajas'], ['l', ['Cada caja extra permite un cajero más.', 'Ponla con espacio libre <b>hacia la puerta</b>: su fila crece en su misma columna.', 'Deja <b>una o dos columnas</b> entre cajas para que las filas no se mezclen.', 'Las cajas no giran: la pantalla de la compu siempre mira hacia ti, detrás del mostrador.', 'Al ampliar el local hacia el frente, la fila de cada caja se alarga.']], ['tip', 'En 🔨 elige 💳 Caja: verás la fila que crearía antes de colocarla. Con ✋ Mover puedes cambiarla de lugar cuando no haya clientes.']]
  }, {
    i: '❓',
    t: 'Dudas rápidas',
    s: 'Respuestas cortas',
    b: [['q', [['¿Por qué mi empleado no trabaja?', 'Revisa tres cosas: que esté <b>asignado</b>, que el local esté <b>abierto</b> y que sean antes de las 5:30 PM.'], ['¿Por qué no puedo asignar otro cajero?', 'Cada cajero necesita una caja libre. Construye otra 💳 en 🔨 Construir.'], ['¿Puedo cobrar si tengo cajero?', 'Solo en las cajas que no tienen cajero. Tu cajero atiende la suya.'], ['¿Qué pasa si cierro el local?', 'Todo el personal se va a casa y no cobra lo que no trabajó. Tendrás que asignarlos otra vez.'], ['¿Y si no alcanza para los sueldos?', 'Se paga lo que haya y el día termina avisándote cuánto faltó.'], ['¿Dónde veo mis propinas?', 'En el contador 🫙 de arriba y en el frasco del mostrador.'], ['¿Se pierde algo al despedir?', 'Sí: lo que pagaste por contratar. Desactivar no cuesta nada.'], ['¿Cómo subo mi reputación?', 'Cambio exacto, estantes surtidos, fila corta y tienda limpia.']]]]
  }];
};

export function dibujarGerente() {
  const el = $('tab6'),
    T = datosGerente(),
    mb = b => {
      const k = b[0],
        v = b[1];
      return k == 'h' ? '<h4>' + v + '</h4>' : k == 'p' ? '<p>' + v + '</p>' : k == 'l' ? '<ul>' + v.map(x => '<li>' + x + '</li>').join('') + '</ul>' : k == 'n' ? v.map((x, i) => '<div class="stp"><i>' + (i + 1) + '</i><span>' + x + '</span></div>').join('') : k == 'r' ? '<div class="rr">' + v.map(x => '<div><span>' + x[0] + '</span><em class="rv ' + (x[2] || '') + '">' + x[1] + '</em></div>').join('') + '</div>' : k == 'q' ? v.map(x => '<details class="fq"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>').join('') : '<div class="cl ' + k + '">' + v + '</div>';
    };
  if (EST.gerenteScroll == null || !T[EST.gerenteScroll]) el.innerHTML = '<div class="inf"><span>📖 <b>Manual del dueño</b> · elige un tema</span></div><div class="mh">' + T.map((t, i) => '<div class="mt" data-mt="' + i + '"><div class="ic">' + t.i + '</div><b>' + t.t + '</b><small>' + t.s + '</small></div>').join('') + '</div>';else {
    const t = T[EST.gerenteScroll];
    el.innerHTML = '<div class="nv"><button data-mt="-1">← Todos los temas</button><b>' + (EST.gerenteScroll + 1) + ' / ' + T.length + '</b></div><div class="mp"><h3>' + t.i + ' ' + t.t + '</h3>' + t.b.map(mb).join('') + '</div><div class="nv"><button data-mt="' + (EST.gerenteScroll - 1) + '"' + (EST.gerenteScroll < 1 ? ' disabled' : '') + '>◀ Anterior</button><button data-mt="' + (EST.gerenteScroll + 1) + '"' + (EST.gerenteScroll >= T.length - 1 ? ' disabled' : '') + '>Siguiente ▶</button></div>';
  }
  el.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
    const v = +b.dataset.mt;
    EST.gerenteScroll = v < 0 ? null : v;
    dibujarGerente();
    if (el.parentElement) el.parentElement.scrollTop = 0;
  });
}
