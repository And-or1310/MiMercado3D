// @ts-nocheck
/**
 * TamanoInterfaz — Tamaño de la interfaz (chica/normal/grande).
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $ } from './datos'
import { mostrarMensaje } from './estado'

const TAMANOS_INTERFAZ = [['Chica', .8], ['Normal', 1], ['Grande', 1.25], ['Muy grande', 1.5]];

EST.indiceTamanoInterfaz = 1;

function aplicarTamanoInterfaz() {
  document.documentElement.style.setProperty('--ui', TAMANOS_INTERFAZ[EST.indiceTamanoInterfaz][1]);
  $('uz').textContent = '🔍 Interfaz: ' + TAMANOS_INTERFAZ[EST.indiceTamanoInterfaz][0];
}

export function arrancarTamanoInterfaz() {
  try {
    const v = localStorage.getItem('mmui');
    EST.indiceTamanoInterfaz = v === null ? 1 : +v;
  } catch (e) {}
  $('uz').onclick = () => {
    EST.indiceTamanoInterfaz = (EST.indiceTamanoInterfaz + 1) % 4;
    try {
      localStorage.setItem('mmui', EST.indiceTamanoInterfaz);
    } catch (e) {}
    aplicarTamanoInterfaz();
    mostrarMensaje('Tamaño de interfaz: ' + TAMANOS_INTERFAZ[EST.indiceTamanoInterfaz][0]);
  };
  aplicarTamanoInterfaz();
}

