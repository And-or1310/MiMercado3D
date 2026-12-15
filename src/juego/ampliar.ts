// @ts-nocheck
/**
 * Ampliar — Panel «Ampliar el local»: elegir lado, ver la franja nueva en el piso y mover los muebles
 * pegados a la pared (lotes B2 y D). La lógica de cálculo es pura y vive en `ampliacion.ts`.
 */
import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { EST } from './nucleo'
import { $, MUEBLES } from './datos'
import { escena } from './escena'
import { mostrarMensaje, pitido } from './estado'
import { clavesCajas } from './mundo'
import { invalidarCaminos } from './clientes'
import { LADOS, NOMBRE_LADO, aplicarAmpliacion, costoAmpliacion, planificarAmpliacion } from './ampliacion'
import { actualizarInterfaz } from './actualizar'

/** El lado «atrás» (−y) se activa en el lote D: el mundo admite filas con y < 1 (Y_MIN_MAPA). */
export const HABILITAR_ATRAS = true;

/** { lado, mover } mientras el panel está abierto; null si no. */
EST.ampliarAbierto = null;

let vista = null;

function mallaVista() {
  if (!vista) {
    const g = new PlaneGeometry(1, 1);
    g._sh = 1;
    const m = new MeshBasicMaterial({
      color: 0x3ecf6a,
      transparent: true,
      opacity: .45,
      depthWrite: false
    });
    m._sh = 1;
    vista = new Mesh(g, m);
    vista.rotation.x = -Math.PI / 2;
    vista.position.y = .07;
    vista.renderOrder = 2;
    vista.visible = false;
    escena.add(vista);
  }
  return vista;
}

const hayClientesDentro = () => EST.clientes.some(c => c.st != 'leave');

export function planDeAmpliacion(lado, mover) {
  const p = EST.partida;
  return planificarAmpliacion({
    lado,
    sw: p.sw,
    sh: p.sh,
    x0: p.x0,
    y0: p.y0,
    cajas: clavesCajas(),
    celdas: p.cells,
    esSolido: t => !!(MUEBLES[t] && MUEBLES[t][2]),
    mover,
    habilitarAtras: HABILITAR_ATRAS
  });
}

function mostrarFranja(plan) {
  const v = mallaVista();
  if (!plan || !plan.ok) {
    v.visible = false;
    return;
  }
  const f = plan.franja,
    w = (f.x1 - f.x0 + 1) * 2,
    d = (f.y1 - f.y0 + 1) * 2;
  v.scale.set(w, d, 1);
  v.position.set(f.x0 + f.x1, .07, f.y0 + f.y1);
  v.visible = true;
}

export function cerrarPanelAmpliar() {
  EST.ampliarAbierto = null;
  $('amp').hidden = true;
  mostrarFranja(null);
}

function dibujarPanel() {
  const a = EST.ampliarAbierto,
    p = EST.partida,
    el = $('amp');
  if (!a) return;
  const planes = {};
  LADOS.forEach(l => planes[l] = planDeAmpliacion(l, a.mover));
  const plan = planes[a.lado];
  let h = '<div class="ph"><b>📐 Ampliar el local</b><button id="amx">✖ Cerrar</button></div>';
  h += '<div class="amt">Elige hacia qué lado crece. Se ve la franja nueva en verde en el piso. Tienes $' + Math.round(p.m) + '.</div><div class="aml">';
  LADOS.forEach(l => {
    const pl = planes[l];
    h += '<button class="bi' + (a.lado == l ? ' on' : '') + (pl.ok ? '' : ' no') + '" data-lado="' + l + '"><b>' + ({
      derecha: '➡️',
      frente: '⬇️',
      atras: '⬆️',
      izquierda: '⬅️'
    })[l] + '</b><span>' + NOMBRE_LADO[l] + '</span><small>' + (pl.ok ? '$' + pl.costo : pl.motivo) + '</small></button>';
  });
  h += '</div>';
  h += '<div class="amt">' + ({
    derecha: 'Más ancho: cabe más pared para estantes. La puerta puede correrse al centro del frente nuevo.',
    frente: 'Más largo hacia la calle: la fila de cada caja se alarga hacia la puerta.',
    atras: 'Más fondo: los estantes pegados a la pared del fondo se mueven con ella. Conviene poner más cajas con fila hacia la puerta.',
    izquierda: 'Bloqueado mientras el almacén esté de ese lado.'
  })[a.lado] + '</div>';
  h += '<label class="amc"><input type="checkbox" id="amm"' + (a.mover ? ' checked' : '') + '> Mover los muebles pegados a la pared que se desplaza</label>';
  if (plan.ok) {
    h += '<div class="amr">Local: <b>' + p.sw + '×' + p.sh + '</b> → <b>' + plan.nuevo.sw + '×' + plan.nuevo.sh + '</b>' + (a.mover ? ' · se mueven <b>' + plan.movimientos.length + '</b> mueble(s)' + (plan.noMovidos.length ? ' · ' + plan.noMovidos.length + ' se quedan (cajas o sin espacio)' : '') : '') + '</div>';
    h += '<button id="amok" class="buy">✅ Ampliar por $' + plan.costo + '</button>';
  } else h += '<div class="amr bad">' + plan.motivo + '</div>';
  el.innerHTML = h;
  mostrarFranja(plan);
  $('amx').onclick = cerrarPanelAmpliar;
  el.querySelectorAll('[data-lado]').forEach(b => b.onclick = () => {
    a.lado = b.dataset.lado;
    dibujarPanel();
  });
  $('amm').onchange = e => {
    a.mover = e.target.checked;
    dibujarPanel();
  };
  if ($('amok')) $('amok').onclick = confirmarAmpliacion;
}

export function confirmarAmpliacion() {
  const a = EST.ampliarAbierto;
  if (!a) return;
  const p = EST.partida,
    plan = planDeAmpliacion(a.lado, a.mover);
  if (!plan.ok) return mostrarMensaje(plan.motivo);
  if (hayClientesDentro()) return mostrarMensaje('Espera a que no haya clientes dentro para ampliar 🕐');
  if (p.m < plan.costo) return mostrarMensaje('Te falta dinero');
  p.m -= plan.costo;
  aplicarAmpliacion(p, plan);
  invalidarCaminos();
  EST.reconstruirPendiente = 1;
  pitido(700);
  cerrarPanelAmpliar();
  mostrarMensaje('¡Local ampliado! 🎉' + (plan.movimientos.length ? ' Moviste ' + plan.movimientos.length + ' mueble(s)' : ''));
  actualizarInterfaz();
}

export function abrirPanelAmpliar() {
  if (EST.ampliarAbierto) return cerrarPanelAmpliar();
  if (hayClientesDentro()) return mostrarMensaje('Espera a que no haya clientes dentro para ampliar 🕐');
  EST.modoConstruir = null;
  EST.moviendo = null;
  $('mp').classList.remove('o');
  try {
    document.exitPointerLock();
  } catch (e) {}
  const lado = LADOS.find(l => planDeAmpliacion(l, true).ok);
  if (!lado) return mostrarMensaje('¡Ya es enorme! 🏬');
  EST.ampliarAbierto = {
    lado,
    mover: true
  };
  $('amp').hidden = false;
  actualizarInterfaz();
  dibujarPanel();
}

export function arrancarAmpliar() {
  $('exp').onclick = abrirPanelAmpliar;
  addEventListener('keydown', e => {
    if (e.key == 'Escape' && EST.ampliarAbierto) cerrarPanelAmpliar();
  });
}
