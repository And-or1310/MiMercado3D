// @ts-nocheck
/**
 * Actualizar — Lógica por cuadro (actualizarJuego) e interfaz (actualizarInterfaz).
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $, COLORES_PARED, COLORES_PISO, MUEBLES, PRODUCTOS, contarMuebles, partidaNueva } from './datos'
import { dentroDelLocal, guardarLocal, limitesActuales, mostrarMensaje, pitido } from './estado'
import { camara, colorCielo, colorNoche, escena, liberar, luzAmbiente, sol, texturaEmoji } from './escena'
import { reconstruirTienda } from './tienda'
import { iconoURL } from './iconos'
import { cajasCargando } from './almacen'
import { actualizarCajasEnMano, actualizarMano } from './manoJugador'
import { actualizarMapache } from './mapache'
import { DURACION_DIA, TIEMPO_LIMPIEZA, accionPulsada, esTransitable, juegoPausado, textoInteraccion } from './mundo'
import { DURACION_NOCHE, oscuridad } from './cicloDia'
import { actualizarHud } from './hud'
import { actualizarCielo } from './cielo'
import { mostrarResumenDia, ocultarResumenDia } from './resumenDia'
import { textoPuerta } from './puerta'
import { COLORES_MUEBLE, esColoreable } from './coloresMuebles'
import { UP_POR_DEFECTO, muebleDesbloqueado, tiempoLimpiezaEfectivo, MUEBLES_BLOQUEADOS } from './catalogoMejoras'
import { aparecerCliente, pasoCliente } from './clientes'
import { actualizarPersonal, cerrarTurno, empleadosActivos } from './personal'
import { aplicarMejoras, entregarPedidos, sincronizarCaja } from './computadora'
import { bloquearAccionesTemporalmente, cancelarMovimiento, casillaMirada, direccionMirada, evaluarColocacion, objetivoMirada } from './interaccion'
import { resaltarMarcasFila } from './marcasPiso'
import { iniciarPrologo } from './prologo'
import { costoAmpliacion } from './ampliacion'
import { leerAjustes } from './ajustes'

export function actualizarJuego(dt) {
  // red de seguridad: con una pantalla abierta (compu, ampliación, tutorial, prólogo, menú) el ratón nunca queda capturado
  if (document.pointerLockElement && (juegoPausado() || EST.prologoActivo)) {
    try {
      document.exitPointerLock();
    } catch (e) {}
  }
  // cámara con las flechas (ajuste «Cámara con flechas»)
  const gt = EST.giroTeclas;
  if (gt && (gt.l || gt.r || gt.u || gt.d) && !EST.cajaAbierta) {
    const vc = 2.2 * leerAjustes().sens * dt;
    EST.giro += ((gt.l ? 1 : 0) - (gt.r ? 1 : 0)) * vc;
    EST.inclinacion = Math.max(-1.2, Math.min(1.2, EST.inclinacion + ((gt.u ? 1 : 0) - (gt.d ? 1 : 0)) * vc * .7));
  }
  const f = direccionMirada(),
    rt = [Math.cos(EST.giro), -Math.sin(EST.giro)];
  const fw = (EST.teclas.u ? 1 : 0) - (EST.teclas.d ? 1 : 0),
    sd = (EST.teclas.r ? 1 : 0) - (EST.teclas.l ? 1 : 0);
  if ((fw || sd) && !EST.cajaAbierta) {
    const vx = f[0] * fw + rt[0] * sd,
      vy = f[1] * fw + rt[1] * sd,
      n = Math.hypot(vx, vy),
      sp = 3.8 * (1 + .12 * EST.partida.up.sp) * (1 - .05 * Math.max(0, cajasCargando().length - 1)) * dt,
      nx = EST.partida.px + vx / n * sp,
      ny = EST.partida.py + vy / n * sp;
    if (esTransitable(Math.round(nx), Math.round(EST.partida.py), 1)) EST.partida.px = nx;
    if (esTransitable(Math.round(EST.partida.px), Math.round(ny), 1)) EST.partida.py = ny;
  }
  EST.partida.t += dt;
  EST.partida.gt += dt;
  entregarPedidos();
  actualizarMapache(dt);
  // 8:00 PM: cierre del día (se paga y se muestra el resumen). Empieza la NOCHE, que dura DURACION_NOCHE s.
  if (EST.partida.t >= DURACION_DIA && !EST.partida.nc) {
    EST.partida.nc = 1;
    cerrarTurno();
    const w = Math.round(EST.partida.wg);
    EST.partida.wg = 0;
    EST.partida.errs = 0;
    const pay = Math.min(EST.partida.m, w);
    EST.partida.m -= pay;
    const gd = EST.partida.today;
    EST.partida.today = 0;
    mostrarResumenDia({
      dia: EST.partida.day,
      ventas: gd,
      sueldos: pay,
      faltaron: pay < w ? w - pay : 0,
      rep: EST.partida.rep
    });
    guardarLocal();
  }
  // 8:00 AM: amanece, empieza el día siguiente
  if (EST.partida.t >= DURACION_DIA + DURACION_NOCHE) {
    EST.partida.t = 0;
    EST.partida.nc = 0;
    EST.partida.day++;
    ocultarResumenDia();
    mostrarMensaje('☀️ Amaneció · Día ' + EST.partida.day + ': ¡abre tu mercado!');
    guardarLocal();
  }
  EST.tiempoCliente -= dt;
  if (EST.tiempoCliente <= 0) {
    EST.tiempoCliente = Math.max(6, 16 - EST.partida.rep * 2) * (.7 + Math.random() * .6) * (1 - .12 * EST.partida.up.ad) * (1 - .06 * Math.min(2, contarMuebles('led')));
    if (EST.partida.open && EST.partida.t < DURACION_DIA * .75 && Math.random() < 1 - Object.keys(EST.partida.mess).length * .1) aparecerCliente();
  }
  EST.clientes.forEach(c => pasoCliente(c, dt));
  EST.clientes = EST.clientes.filter(c => {
    if (c.dead) {
      escena.remove(c.m);
      liberar(c.m);
    }
    return !c.dead;
  });
  actualizarPersonal(dt);
  sincronizarCaja();
  actualizarMano(dt);
  const tm = EST.tiempoAnimacion += dt;
  EST.clientes.forEach(c => {
    c.m.position.set(c.x * 2, 0, c.y * 2);
    const mv = c.path.length ? 1 : 0,
      s = Math.sin(tm * 9) * .6 * mv;
    c.m.legs[0].rotation.x = s;
    c.m.legs[1].rotation.x = -s;
    c.m.arms[0].rotation.x = -s;
    c.m.arms[1].rotation.x = s;
    if (c.m.sp.e != c.e) {
      c.m.sp.e = c.e;
      c.m.sp.material.map = texturaEmoji(c.e);
    }
  });
  const a = oscuridad(EST.partida.t, DURACION_DIA);
  actualizarCielo(a);
  escena.background = colorCielo.clone().lerp(colorNoche, a);
  if (escena.fog) escena.fog.color.copy(escena.background);
  luzAmbiente.intensity = .8 - .5 * a;
  sol.intensity = .6 - .45 * a;
  camara.position.set(EST.partida.px * 2, 2.9 * .55 + Math.sin(tm * 9) * .04 * (fw || sd ? 1 : 0), EST.partida.py * 2);
  camara.rotation.y = EST.giro;
  camara.rotation.x = EST.inclinacion;
  if (EST.reconstruirPendiente) reconstruirTienda();
  EST.fantasma.visible = !!EST.modoConstruir;
  if (EST.modoConstruir) {
    const m = EST.modoConstruir,
      [x, y] = casillaMirada(),
      k = x + ',' + y,
      sost = m == 'mover' && EST.moviendo ? EST.partida.cells[EST.moviendo.k] : null,
      tipo = sost ? sost.t : m,
      esCajaFantasma = tipo == 'counter' && m != 'del' && m != 'rot' && !(m == 'mover' && !sost);
    EST.fantasma.rotation.y = esCajaFantasma ? 0 : -EST.rotacionConstruir * Math.PI / 2;
    EST.fantasma.position.set(2 * x, .1, 2 * y);
    let ok;
    if (m == 'del' || m == 'rot' || m == 'pintar' || m == 'mover' && !sost) ok = dentroDelLocal(x, y) && !!EST.partida.cells[k];else ok = !!MUEBLES[tipo] && evaluarColocacion(x, y, tipo, sost ? EST.moviendo.k : undefined).ok;
    EST.fantasma.material.color.set(ok ? 0x00ff00 : 0xff0000);
    // franja de fila que crearía la caja
    const L = esCajaFantasma ? Math.max(0, limitesActuales().y1 - y) : 0;
    EST.filaFantasma.visible = L > 0;
    if (L > 0) {
      EST.filaFantasma.scale.set(1.8, 2 * L - .2, 1);
      EST.filaFantasma.position.z = 1 + L;
    }
    resaltarMarcasFila(esCajaFantasma || m == 'mover' && sost && sost.t == 'counter');
  } else resaltarMarcasFila(false);
  const g = objetivoMirada();
  if (EST.limpieza) {
    const ok = accionPulsada() && !juegoPausado() && g && g.t == 'mess' && g.k == EST.limpieza.k;
    if (!ok) {
      if (EST.limpieza.t > .05 && dt > 0) {
        mostrarMensaje('Mantén presionada E hasta terminar de limpiar 🧼');
        bloquearAccionesTemporalmente();
      }
      EST.limpieza = null;
    } else {
      EST.limpieza.t += dt;
      if (EST.limpieza.t >= tiempoLimpiezaEfectivo(TIEMPO_LIMPIEZA, EST.partida.up)) {
        delete EST.partida.mess[EST.limpieza.k];
        EST.partida.m += 1;
        EST.reconstruirPendiente = 1;
        pitido(300);
        mostrarMensaje('¡Limpio! 🧼');
        EST.limpieza = null;
        bloquearAccionesTemporalmente();
      }
    }
  }
  const cb = EST.limpieza ? Math.min(10, Math.round(EST.limpieza.t / tiempoLimpiezaEfectivo(TIEMPO_LIMPIEZA, EST.partida.up) * 10)) : 0;
  $('pr').textContent = EST.limpieza ? '🧼 Limpiando ' + '▰'.repeat(cb) + '▱'.repeat(10 - cb) : EST.modoConstruir ? EST.modoConstruir == 'mover' ? EST.moviendo ? '✋ Sostienes ' + MUEBLES[EST.moviendo.t][0] + ' · E: soltar · R: girar · Esc: cancelar' : '✋ Mover: apunta a un mueble y toca E' : 'Clic: colocar ' + (EST.modoConstruir == 'del' ? '❌' : EST.modoConstruir == 'rot' ? '🔄 rotar' : EST.modoConstruir == 'pintar' ? '🖌️ pintar de ' + COLORES_MUEBLE[EST.colorConstruir || 0].nombre : EST.modoConstruir == 'counter' ? MUEBLES.counter[0] + ' · la fila de clientes se forma hacia la puerta (zona verde)' : MUEBLES[EST.modoConstruir][0] + ' · R: girar (flecha verde = lado del cliente)') : textoInteraccion(g) || textoPuerta();
  actualizarCajasEnMano();
  actualizarHud();
}
// ---------- UI ----------

export
// ---------- UI ----------
function actualizarInterfaz() {
  const h = $('hot');
  h.innerHTML = '';
  const have = Object.keys(PRODUCTOS).filter(e => EST.partida.inv[e] > 0);
  if (!have.includes(EST.seleccion)) EST.seleccion = have[0] || null;
  if (!have.length) h.innerHTML = '<span style="padding:6px 10px;font-size:13px">📦 Sin productos · pide cajas en la 💻 del mostrador</span>';
  have.forEach(e => {
    const b = document.createElement('button');
    b.innerHTML = '<b><img src="' + iconoURL(e) + '" width=26 height=26></b>×' + EST.partida.inv[e];
    b.className = EST.seleccion == e ? 'on' : '';
    b.onclick = () => {
      EST.seleccion = e;
      actualizarInterfaz();
    };
    h.appendChild(b);
  });
  $('bld').className = EST.modoConstruir ? 'on' : '';
  $('pal').hidden = !EST.modoConstruir;
  if (EST.modoConstruir) {
    if (EST.modoConstruir != 'mover') EST.moviendo = null;
    const p = $('pal'),
      it = MUEBLES[EST.modoConstruir] || [],
      dsc = EST.modoConstruir == 'pintar' ? 'Elige un color y toca un mueble ya puesto para pintarlo. Es gratis y no cambia sus productos ni su lugar.' : EST.modoConstruir == 'mover' ? EST.moviendo ? 'Sostienes ' + MUEBLES[EST.moviendo.t][3] + '. Apunta a una celda libre y toca E para soltarlo · R lo gira · Esc o ✖ lo devuelve a su sitio.' : 'Toca un mueble para levantarlo y luego otra celda para soltarlo. Es gratis y conserva sus productos.' : EST.modoConstruir == 'rot' ? 'Toca un mueble ya colocado para girarlo. La franja verde marca el lado del cliente.' : EST.modoConstruir == 'del' ? 'Toca un objeto para demolerlo y recuperar el 50% de su precio.' : it[3] + ' ($' + it[1] + ') · ' + it[4].toUpperCase() + ': ' + it[5],
      GR = [['🗄️ MUEBLES · guardan productos para vender', ['shelf', 'bread', 'fridge', 'fruteria']], ['🛒 PASILLOS · dos caras, los clientes los usan por ambos lados', ['gondola', 'islaRefri']], ['🔧 ÚTILES · dan ventajas al negocio', ['counter', 'trash', 'seat', 'led']], ['🎨 DECORACIÓN · solo adorno', ['flower', 'balloon', 'art', 'bench', 'rug', 'planta', 'lampara']]];
    let h = '<div id="ph"><b>🔨 Construir</b><button id="pcl">✖ Cerrar</button></div><div id="pd">' + dsc + '</div><div class="pg pcol"><h4>🎨 COLOR DEL MUEBLE</h4><div class="pr swr" id="swm"></div><div class="pcn" id="pcn"></div><div class="pr"><button class="bi' + (EST.modoConstruir == 'pintar' ? ' on' : '') + '" data-k="pintar"><b>🖌️</b><span>Pintar mueble</span><small>gratis · toca uno puesto</small></button></div></div>';
    GR.forEach(([t, ks]) => {
      h += '<div class="pg"><h4>' + t + '</h4><div class="pr">' + ks.map(k => {
        const bloq = !muebleDesbloqueado(EST.partida.unl, k);
        return '<button class="bi' + (EST.modoConstruir == k ? ' on' : '') + (bloq ? ' lock' : '') + '" data-k="' + k + '"><b>' + MUEBLES[k][0] + '</b><span>' + MUEBLES[k][3] + '</span><small>' + (bloq ? '🔒 en Mejoras' : '$' + MUEBLES[k][1]) + '</small></button>';
      }).join('') + '</div></div>';
    });
    h += '<div class="pg"><h4>🛠️ HERRAMIENTAS</h4><div class="pr"><button class="bi' + (EST.modoConstruir == 'rot' ? ' on' : '') + '" data-k="rot"><b>🔄</b><span>Rotar mueble</span><small>toca uno puesto</small></button><button class="bi' + (EST.modoConstruir == 'del' ? ' on' : '') + '" data-k="del"><b>❌</b><span>Demoler</span><small>reembolsa 50%</small></button><button class="bi' + (EST.modoConstruir == 'mover' ? ' on' : '') + '" data-k="mover"><b>✋</b><span>Mover mueble</span><small>gratis</small></button><button class="bi" data-r="1"><b>↻</b><span>Girar al poner</span><small>tecla R</small></button></div>' + (EST.moviendo ? '<button class="bi" id="pmc" style="margin-top:4px"><b>↩</b><span>Cancelar movimiento</span></button>' : '') + '</div><div class="pg"><h4>🟫 COLOR DE PISO</h4><div class="pr swr" id="swf"></div></div><div class="pg"><h4>🧱 COLOR DE PARED</h4><div class="pr swr" id="sww"></div></div>';
    p.innerHTML = h;
    $('pcl').onclick = () => {
      EST.modoConstruir = null;
      actualizarInterfaz();
    };
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (MUEBLES_BLOQUEADOS[k] && !muebleDesbloqueado(EST.partida.unl, k)) return mostrarMensaje('🔒 Aún no lo tienes: desbloquéalo en 💻 Mejoras (día ' + MUEBLES_BLOQUEADOS[k][0] + ' · $' + MUEBLES_BLOQUEADOS[k][1] + ')');
      EST.modoConstruir = k;
      actualizarInterfaz();
    });
    {
      const box = $('swm'),
        nota = () => {
          const ic = EST.colorConstruir || 0,
            m = EST.modoConstruir,
            sinColor = MUEBLES[m] && !esColoreable(m);
          $('pcn').textContent = 'Color: ' + COLORES_MUEBLE[ic].nombre + (sinColor ? ' · este mueble no se pinta' : ic ? '' : ' (el de fábrica)');
        },
        mark = () => {
          [...box.children].forEach((x, n) => x.classList.toggle('on', n == (EST.colorConstruir || 0)));
          nota();
        };
      COLORES_MUEBLE.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'sw';
        b.style.background = c.css;
        b.title = c.nombre;
        b.onclick = () => {
          EST.colorConstruir = i;
          mark();
        };
        box.appendChild(b);
      });
      mark();
    }
    if ($('pmc')) $('pmc').onclick = cancelarMovimiento;
    p.querySelector('[data-r]').onclick = () => {
      EST.rotacionConstruir = (EST.rotacionConstruir + 1) % 4;
      mostrarMensaje('La flecha verde marca el lado del cliente 👥');
    };
    [['floor', COLORES_PISO, 'swf'], ['wall', COLORES_PARED, 'sww']].forEach(([key, arr, id]) => {
      const box = $(id),
        mark = () => [...box.children].forEach((x, n) => x.classList.toggle('on', n == EST.partida[key]));
      arr.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'sw';
        b.style.background = c;
        b.onclick = () => {
          EST.partida[key] = i;
          EST.reconstruirPendiente = 1;
          mark();
        };
        box.appendChild(b);
      });
      mark();
    });
  }
  $('exp').textContent = '📐 Ampliar $' + costoAmpliacion(EST.partida.sw, EST.partida.sh);
}

export function arrancarActualizar() {
  $('bld').onclick = () => {
    EST.modoConstruir = EST.modoConstruir ? null : 'shelf';
    $('mp').classList.remove('o');
    actualizarInterfaz();
  };
  $('zz').onclick = () => {
    $('mp').classList.remove('o');
    if (EST.partida.t >= DURACION_DIA) {
      EST.partida.t = DURACION_DIA + DURACION_NOCHE - .01;
      mostrarMensaje('😴 Dormiste hasta el amanecer');
    } else mostrarMensaje('Solo puedes dormir de noche 🌙 (después de las 8 PM)');
  };
  $('rst').onclick = () => {
    if (!confirm('¿Reiniciar todo? Perderás tu progreso y empezarás desde cero.')) return;
    reiniciarPartida();
  };
}

/** Empieza una partida desde cero (la usan el botón oculto «Reiniciar» y el menú de inicio → Ajustes → Reiniciar). */
export function reiniciarPartida() {
    if (EST.mapache) {
      escena.remove(EST.mapache.m);
      liberar(EST.mapache.m);
      EST.mapache = null;
    }
    EST.clientes.forEach(c => {
      escena.remove(c.m);
      liberar(c.m);
    });
    EST.clientes = [];
    EST.partida = partidaNueva();
    EST.partida.up = {
      ...UP_POR_DEFECTO
    };
    EST.colorConstruir = 0;
    ocultarResumenDia();
    EST.partida.unl = {};
    Object.values(EST.ayudantes).forEach(a => {
      escena.remove(a.m);
      liberar(a.m);
    });
    EST.ayudantes = {};
    aplicarMejoras();
    EST.modoConstruir = null;
    EST.moviendo = null;
    EST.ampliarAbierto = null;
    $('amp').hidden = true;
    EST.cajaAbierta = null;
    EST.teclas = {};
    EST.cantidadesPedido = {};
    EST.tiempoCliente = 2;
    EST.tiempoLimpieza = 0;
    EST.tiempoMapache = 40;
    EST.esperaMapache = 0;
    EST.giro = Math.PI;
    EST.inclinacion = 0;
    EST.rotacionConstruir = 0;
    $('pos').hidden = true;
    $('mp').classList.remove('o');
    ['rcw', 'cy'].forEach(i => {
      const e = $(i);
      if (e) e.hidden = true;
    });
    EST.reconstruirPendiente = 1;
    guardarLocal();
    actualizarInterfaz();
    try {
      localStorage.removeItem('mm6t');
    } catch (e) {}
  iniciarPrologo(1);
}

