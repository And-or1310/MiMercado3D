// @ts-nocheck
/**
 * HUD — Paneles de dinero, reloj/día, reputación y el estado del negocio (limpieza, cajas, personal).
 * Se llama una vez por cuadro; solo escribe en el DOM cuando el valor cambia (ver optimizaciones.ts).
 */
import { EST } from './nucleo'
import { $ } from './datos'
import { DURACION_DIA } from './mundo'
import { empleadosActivos } from './personal'
import { cajasCargando } from './almacen'
import { DURACION_NOCHE, esNoche, formatoHora, fraccionCiclo, minutosReloj, oscuridad } from './cicloDia'

let barraLista = false;

const marcar = (id, estado) => {
  const e = $(id);
  e.classList.toggle('ok', estado == 'ok');
  e.classList.toggle('warn', estado == 'warn');
  e.classList.toggle('bad', estado == 'bad');
};

export function actualizarHud() {
  const p = EST.partida,
    o = oscuridad(p.t, DURACION_DIA),
    noche = esNoche(p.t, DURACION_DIA);
  if (!barraLista) {
    // la barra del reloj muestra el día (amarillo) y la noche (azul) con su proporción real
    $('cb').parentElement.style.setProperty('--dn', DURACION_DIA / (DURACION_DIA + DURACION_NOCHE) * 100 + '%');
    barraLista = true;
  }
  $('m').textContent = p.m;
  $('td').textContent = p.today;
  $('tp2').textContent = p.tips;
  $('r').textContent = p.rep.toFixed(1);
  const n = Math.max(0, Math.min(5, Math.round(p.rep)));
  $('rs').textContent = '★'.repeat(n) + '☆'.repeat(5 - n);
  $('ct').textContent = formatoHora(minutosReloj(p.t, DURACION_DIA));
  $('ci').textContent = noche ? o > .6 ? '🌙' : '🌅' : o > .1 ? '🌇' : '☀️';
  $('cb').style.width = fraccionCiclo(p.t, DURACION_DIA) * 100 + '%';
  $('cd').textContent = 'Día ' + p.day + (noche ? ' · noche' : '');
  // estado del negocio
  const sucio = Object.keys(p.mess).length;
  $('hlv').textContent = sucio ? '💩 ' + sucio + ' por limpiar' : '✨ Limpio';
  marcar('hl', sucio == 0 ? 'ok' : sucio < 3 ? 'warn' : 'bad');
  let muelle = 0,
    almacen = 0;
  for (const b of p.boxes) b.loc == 'dock' ? muelle++ : almacen++;
  const carga = cajasCargando().length;
  $('hcv').textContent = 'Muelle ' + muelle + ' · Almacén ' + almacen + (carga ? ' · 🎒 ' + carga : '');
  marcar('hc', muelle ? 'warn' : 'ok');
  $('st').textContent = empleadosActivos('cash').length + '💳 ' + empleadosActivos('clean').length + '🧹 ' + empleadosActivos('stock').length + '📦';
  $('op').textContent = p.open ? '🟢 ABIERTO' : '🔴 CERRADO';
  $('op').className = 'opn ' + (p.open ? 'g' : 'r');
  $('pcclk').textContent = $('ct').textContent;
  $('pcm').textContent = '💰 $' + p.m;
}
