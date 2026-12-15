// @ts-nocheck
/**
 * Tutorial — Tutorial paso a paso.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $ } from './datos'
import { guardarLocal } from './estado'

EST.tutorialActivo = 0;

EST.pasoTutorial = 0;

const PASOS_TUTORIAL = [['¡Bienvenida a tu mercado! 🏪', 'Primero ponle nombre: aparecerá en un cartel gigante sobre tu tienda.'], ['Moverte y mirar 👀', 'Compu: WASD para caminar y mouse para mirar (clic en la pantalla).\nCelular: botones ⬆️⬇️ para caminar y arrastra el dedo para mirar.'], ['Pedir y recibir 📦', 'Pide cajas en la 💻 del mostrador (E frente a la caja). Llegan al muelle de descarga, afuera junto al mercado. Acércate a una caja y presiona E para cargarla, llévala al almacén (cuarto de la izquierda) y guárdala en un estante.'], ['Abrir y surtir 🗄️', 'En el almacén acércate a una caja y presiona E para abrirla. Luego mira un mueble y presiona E para acomodar. Cada mueble acepta solo ciertos productos, guarda varios tipos a la vez y tiene capacidad limitada. Gira los muebles para que la franja verde mire a los clientes.'], ['Cobrar, limpiar y... ¡mapaches! 🦝', 'Frente a la caja presiona E para abrir la compu: se actualiza sola con cada cliente. Si ves basura 💩 mantén presionada E un momento. Si llega un mapache ladrón, ¡golpéalo con Enter antes de que escape!'], ['Remodela a tu gusto 🔨', 'En ☰ Menú puedes Construir (muebles, objetos útiles, decoración, pisos y paredes), Ampliar el local. Desde el día 1 puedes contratar a Andy y desde el día 10 al resto del personal en la 💻 del mostrador (ahí también está el 📖 Manual). ¡Mucha suerte!']];

export function mostrarPasoTutorial() {
  const t = PASOS_TUTORIAL[EST.pasoTutorial];
  $('th').textContent = t[0];
  $('tp').textContent = t[1];
  $('nmw').hidden = EST.pasoTutorial != 0;
  if (EST.pasoTutorial == 0) $('nm').value = EST.partida.name;
  $('tn').textContent = EST.pasoTutorial < PASOS_TUTORIAL.length - 1 ? 'Siguiente ➡️' : '¡A jugar! 🎮';
  $('tut').hidden = false;
  EST.tutorialActivo = 1;
  try {
    document.exitPointerLock();
  } catch (e) {}
}

function terminarTutorial() {
  EST.tutorialActivo = 0;
  $('tut').hidden = true;
  // Sin esto, si el foco se quedó en el campo de nombre, WASD se ignora (lote A1).
  try {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    window.focus();
  } catch (e) {}
  EST.teclas = {};
  try {
    localStorage.setItem('mm6t', '1');
  } catch (e) {}
}

export function arrancarTutorial() {
  $('tn').onclick = () => {
    if (EST.pasoTutorial == 0) {
      EST.partida.name = ($('nm').value.trim() || 'Mi Mercadito').slice(0, 22);
      EST.reconstruirPendiente = 1;
      guardarLocal();
    }
    if (++EST.pasoTutorial < PASOS_TUTORIAL.length) mostrarPasoTutorial();else terminarTutorial();
  };
  $('nm').onkeydown = e => {
    if (e.key == 'Enter') $('tn').click();
  };
  $('ts').onclick = terminarTutorial;
  $('hq').onclick = () => {
    EST.pasoTutorial = 0;
    $('mp').classList.remove('o');
    mostrarPasoTutorial();
  };
  $('mb').onclick = () => {
    $('mp').classList.toggle('o');
    try {
      document.exitPointerLock();
    } catch (e) {}
  };
}

