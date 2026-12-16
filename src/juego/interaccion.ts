// @ts-nocheck
/**
 * Interaccion — Qué mira el jugador, acciones con E, colocar y borrar muebles.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { COLORES_MUEBLE, esColoreable } from './coloresMuebles'
import { muebleDesbloqueado } from './catalogoMejoras'
import { EST } from './nucleo'
import { CAPACIDAD, MUEBLES, PERMITIDOS, RANURAS, buscarProducto, dondeSeGuarda, totalPiezas } from './datos'
import { columnaPuerta, dentroDelLocal, limitesActuales, mostrarMensaje, pitido } from './estado'
import { ESTANTES_ALMACEN, cajasCargando, capacidadCarga, nivelEstanteLibre, posicionCaja, posicionMuelle, ranuraMuelleLibre, ultimaCajaCargada } from './almacen'
import { golpearMapache } from './mapache'
import { clavesCajas, clavesEstantes, iniciarLimpieza, juegoPausado } from './mundo'
import { cercaDeCaja, clienteEnCaja, invalidarCaminos } from './clientes'
import { abrirCaja } from './computadora'
import { actualizarInterfaz } from './actualizar'
import { AJUSTES_INTERACCION, accionBloqueada, resolverObjetivo } from './objetivoInteraccion'
import { esFilaClientes as esFilaPura } from './zonaCajas'
import { MENSAJES_COLOCACION, validarColocacion } from './validarColocacion'

export function direccionMirada() {
  const f = [-Math.sin(EST.giro), -Math.cos(EST.giro)];
  return f;
}

export function objetivoMirada() {
  const mapache = EST.mapache ? { x: EST.mapache.x, y: EST.mapache.y } : null,
    llevando = !!ultimaCajaCargada(),
    mu = posicionMuelle();
  return resolverObjetivo({
    px: EST.partida.px,
    py: EST.partida.py,
    f: direccionMirada(),
    mapache,
    basuras: Object.keys(EST.partida.mess),
    llevandoCaja: llevando,
    cajasPiso: EST.partida.boxes.map(b => {
      const [x, y] = posicionCaja(b);
      return { x, y, enMuelle: b.loc == 'dock', ref: b };
    }),
    estantesAlmacen: llevando ? ESTANTES_ALMACEN.map((r, i) => ({ x: r[0], y: r[1], indice: i, nivelLibre: nivelEstanteLibre(i) })) : [],
    puedeCargarMas: cajasCargando().length < capacidadCarga(),
    muelle: { x: mu[0], y: mu[1] },
    ranuraMuelleLibre: ranuraMuelleLibre() >= 0,
    muebles: clavesEstantes(),
    cajas: clavesCajas().map(c => ({ x: c[0], y: c[1] })),
    clienteEsperando: !!clienteEnCaja()
  });
}

function accionar() {
  const g = objetivoMirada();
  if (g && (g.t == 'mapache' || g.t == 'mapacheFuera')) return;
  if (!g && cercaDeCaja()) return mostrarMensaje('Mira la computadora del mostrador 💻 para cobrar (acércate de frente)');
  if (!g) return mostrarMensaje(ultimaCajaCargada() ? 'Lleva la caja al 📦 almacén (cuarto contiguo al mostrador) y ponla en un estante' : 'Acércate y mira un estante 🗄️ o una caja 📦');
  if (g.t == 'caja') return abrirCaja();
  if (g.t == 'mess') return iniciarLimpieza(g.k);
  if (g.t == 'box') {
    const b = g.b;
    if (b.loc == 'dock') {
      if (cajasCargando().length >= capacidadCarga()) return mostrarMensaje('No puedes cargar más cajas (máx. ' + capacidadCarga() + '). Mejora tu 💪 en Mejoras');
      b.loc = 'carry';
      EST.reconstruirPendiente = 1;
      pitido(450);
      return mostrarMensaje('Cargas la caja de ' + b.p + ' 📦 (' + cajasCargando().length + '/' + capacidadCarga() + ') → llévala al almacén');
    }
    EST.partida.boxes.splice(EST.partida.boxes.indexOf(b), 1);
    EST.partida.inv[b.p] = (EST.partida.inv[b.p] || 0) + b.n;
    EST.reconstruirPendiente = 1;
    pitido(600);
    mostrarMensaje('Abriste la caja ✅ ' + b.n + ' ' + b.p + ' · acomódalas en: ' + dondeSeGuarda(b.p));
    return actualizarInterfaz();
  }
  if (g.t == 'rack') {
    const b = ultimaCajaCargada();
    b.loc = 'rack';
    b.slot = g.r * 2 + g.lv;
    EST.reconstruirPendiente = 1;
    pitido(500);
    return mostrarMensaje('Caja guardada en el estante 📦');
  }
  if (g.t == 'dockput') {
    const b = ultimaCajaCargada();
    b.loc = 'dock';
    b.slot = ranuraMuelleLibre();
    EST.reconstruirPendiente = 1;
    return pitido(400);
  }
  const c = EST.partida.cells[g.k],
    cp = CAPACIDAD[c.t];
  if (!EST.seleccion || !(EST.partida.inv[EST.seleccion] > 0)) return mostrarMensaje('No tienes productos 📦 Abre cajas en el almacén');
  if (!PERMITIDOS[c.t].includes(EST.seleccion)) return mostrarMensaje('Ahí solo van: ' + PERMITIDOS[c.t].join(' '));
  let it = buscarProducto(c, EST.seleccion);
  if (!it && (c.it || []).length >= RANURAS[c.t]) return mostrarMensaje('Ya tiene ' + RANURAS[c.t] + ' productos distintos. Espera a que se agote uno');
  const need = cp - totalPiezas(c);
  if (need <= 0) return mostrarMensaje('Mueble lleno (' + cp + ' pzas)');
  const q = Math.min(need, EST.partida.inv[EST.seleccion]);
  EST.partida.inv[EST.seleccion] -= q;
  if (!it) {
    it = {
      p: EST.seleccion,
      n: 0
    };
    (c.it = c.it || []).push(it);
  }
  it.n += q;
  EST.reconstruirPendiente = 1;
  pitido(660);
  mostrarMensaje('Acomodaste ' + q + ' ' + EST.seleccion);
  actualizarInterfaz();
}

export function casillaMirada() {
  const f = direccionMirada();
  return [Math.round(EST.partida.px + f[0] * 2), Math.round(EST.partida.py + f[1] * 2)];
}

export const esFilaClientes = (x, y) => esFilaPura(x, y, {
  columnaPuerta: columnaPuerta(),
  limites: limitesActuales(),
  cajas: clavesCajas()
});

/** Celdas 'x,y' con clientes o empleados caminando (las cajeras NPC solo se ven, no caminan). */
function celdasConPersonas() {
  const s = new Set();
  EST.clientes.forEach(c => s.add(Math.round(c.x) + ',' + Math.round(c.y)));
  Object.values(EST.ayudantes || {}).forEach(a => {
    if (a.r != 'cash') s.add(Math.round(a.x) + ',' + Math.round(a.y));
  });
  return s;
}

/** Aplica las reglas de colocación (validarColocacion) a la celda (x, y) para un mueble de tipo `tipo`. */
export function evaluarColocacion(x, y, tipo, claveOrigen) {
  const k = x + ',' + y;
  return validarColocacion({
    x,
    y,
    limites: limitesActuales(),
    columnaPuerta: columnaPuerta(),
    solido: !!MUEBLES[tipo][2],
    esCaja: tipo == 'counter',
    ocupada: !!EST.partida.cells[k] && k != claveOrigen,
    enFila: esFilaClientes(x, y),
    jugador: {
      x: EST.partida.px,
      y: EST.partida.py
    },
    personas: celdasConPersonas()
  });
}

const hayClientesDentro = () => EST.clientes.some(c => c.st != 'leave');

function moverMueble(x, y, k, c) {
  const m = EST.moviendo;
  if (!m) {
    if (!c) return mostrarMensaje('Ahí no hay nada que mover');
    if (c.t == 'counter' && hayClientesDentro()) return mostrarMensaje('No puedes mover la caja con clientes dentro 🚫 Espera a que se vayan');
    EST.moviendo = {
      k,
      t: c.t
    };
    EST.rotacionConstruir = c.rot || 0;
    EST.reconstruirPendiente = 1;
    pitido(500);
    actualizarInterfaz();
    return mostrarMensaje('Levantaste ' + MUEBLES[c.t][3] + ' · apunta a otra celda y toca E para soltarlo');
  }
  const o = EST.partida.cells[m.k];
  if (!o) {
    EST.moviendo = null;
    EST.reconstruirPendiente = 1;
    return actualizarInterfaz();
  }
  if (o.t == 'counter' && hayClientesDentro()) return mostrarMensaje('No puedes mover la caja con clientes dentro 🚫 Espera a que se vayan');
  const r = evaluarColocacion(x, y, o.t, m.k);
  if (!r.ok) return mostrarMensaje(MENSAJES_COLOCACION[r.motivo]);
  if (k != m.k) {
    delete EST.partida.cells[m.k];
    EST.partida.cells[k] = o;
    EST.clientes.forEach(cl => {
      if (cl.k == m.k) cl.k = k;
    });
    if (EST.mapache && EST.mapache.k == m.k) EST.mapache.k = k;
  }
  o.rot = o.t == 'counter' ? 0 : EST.rotacionConstruir;
  EST.moviendo = null;
  invalidarCaminos();
  EST.reconstruirPendiente = 1;
  pitido(440);
  actualizarInterfaz();
  mostrarMensaje('Mueble movido ✅');
}

/** Devuelve el mueble levantado a su sitio (no cuesta nada y no cambió la partida). */
export function cancelarMovimiento() {
  if (!EST.moviendo) return false;
  EST.moviendo = null;
  EST.reconstruirPendiente = 1;
  actualizarInterfaz();
  mostrarMensaje('Mueble devuelto a su sitio');
  return true;
}

function colocarMueble() {
  const [x, y] = casillaMirada(),
    k = x + ',' + y,
    c = EST.partida.cells[k];
  if (!dentroDelLocal(x, y) || x == columnaPuerta() && y == limitesActuales().y1) return mostrarMensaje('Ahí no');
  if (EST.modoConstruir == 'rot') {
    if (c && c.t != 'counter') {
      c.rot = ((c.rot || 0) + 1) % 4;
      EST.reconstruirPendiente = 1;
      pitido(500);
    }
    return;
  }
  if (EST.modoConstruir == 'del') {
    if (c) {
      EST.partida.m += MUEBLES[c.t][1] >> 1;
      (c.it || []).forEach(i => EST.partida.inv[i.p] = (EST.partida.inv[i.p] || 0) + i.n);
      delete EST.partida.cells[k];
      EST.reconstruirPendiente = 1;
      actualizarInterfaz();
    }
    return;
  }
  if (EST.modoConstruir == 'mover') return moverMueble(x, y, k, c);
  if (EST.modoConstruir == 'pintar') {
    // Pintar es gratis y no toca productos ni posición: solo cambia el color del cuerpo del mueble.
    if (!c || !esColoreable(c.t)) return mostrarMensaje(c ? 'Ese mueble no se puede pintar' : 'Apunta a un mueble para pintarlo 🖌️');
    const ic = EST.colorConstruir || 0;
    if (ic) c.col = ic;else delete c.col;
    EST.reconstruirPendiente = 1;
    pitido(620);
    return mostrarMensaje('🖌️ ' + MUEBLES[c.t][3] + ' pintado: ' + COLORES_MUEBLE[ic].nombre);
  }
  if (!muebleDesbloqueado(EST.partida.unl, EST.modoConstruir)) return mostrarMensaje('🔒 Aún no lo tienes: desbloquéalo en 💻 Mejoras');
  const r = evaluarColocacion(x, y, EST.modoConstruir);
  if (!r.ok) return mostrarMensaje(MENSAJES_COLOCACION[r.motivo]);
  if (EST.partida.m < MUEBLES[EST.modoConstruir][1]) return mostrarMensaje('No te alcanza');
  EST.partida.m -= MUEBLES[EST.modoConstruir][1];
  EST.partida.cells[k] = {
    t: EST.modoConstruir,
    it: [],
    rot: EST.modoConstruir == 'counter' ? 0 : EST.rotacionConstruir
  };
  // el color elegido en el menú se aplica al mueble nuevo (sin color = aspecto original)
  if (EST.colorConstruir && esColoreable(EST.modoConstruir)) EST.partida.cells[k].col = EST.colorConstruir;
  EST.reconstruirPendiente = 1;
  pitido(440);
}

export function ejecutarAccion() {
  if (juegoPausado()) return 0;
  // Tras limpiar (o cancelar) se ignora el «soltar» que llega justo después (lote A3c).
  if (accionBloqueada(performance.now(), EST.bloqueoAccionHasta || 0)) return 0;
  // El mapache manda sobre cualquier acción de muebles (lote A3a).
  if (EST.mapache) {
    const g = objetivoMirada();
    if (g && g.t == 'mapache') return golpearMapache();
    if (g && g.t == 'mapacheFuera') return mostrarMensaje('Mírala de frente 🦝');
  }
  return EST.modoConstruir ? colocarMueble() : accionar();
}

/** Bloquea nuevas acciones ~350 ms y descarta el pointerup pendiente. */
export function bloquearAccionesTemporalmente() {
  EST.bloqueoAccionHasta = performance.now() + AJUSTES_INTERACCION.bloqueoTrasAccionMs;
  if (EST.toquePuntero) EST.toquePuntero.ms = 1;
}
