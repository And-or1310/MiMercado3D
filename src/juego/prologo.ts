// @ts-nocheck
/**
 * Prologo — Escena de prólogo y su arranque.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'
import { $ } from './datos'
import { mostrarPasoTutorial } from './tutorial'

const ESCENAS_PROLOGO = [{
  bg: 'linear-gradient(#070b24,#1d1b52 55%,#17406b)',
  art: ['🌙', '🏘️', '🌊'],
  t: 'Hace mucho tiempo, en un pueblito junto al mar…'
}, {
  bg: 'linear-gradient(#ffb36b,#ffd98a 55%,#8fd3ff)',
  art: ['👴', '🏪', '🍬'],
  t: 'Ahí vivía tu abuelo, Don Chuy, dueño del único mercadito del barrio.\nPor 40 años nadie salió de su tienda sin una sonrisa… ni sin un dulce de cortesía.'
}, {
  bg: 'linear-gradient(#7fd0ff,#d8f3ff 60%,#ffe9a8)',
  art: ['🏖️', '😎', '🌴'],
  t: 'Hasta que un día Don Chuy se jubiló para descansar en la playa.\nCerró la puerta, colgó el letrero… y el mercadito quedó en silencio.'
}, {
  bg: 'linear-gradient(#3b3550,#58506a 60%,#2a2536)',
  art: ['🕸️', '📦', '🏚️'],
  t: 'Pasaron los meses. Los estantes se llenaron de polvo y telarañas,\ny en el barrio ya no había pan caliente, ni refrescos fríos.'
}, {
  bg: 'linear-gradient(#10112b,#26214a 60%,#0b0b1a)',
  art: ['🌑', '🦝', '🦝', '🦝'],
  t: 'Para colmo, una banda de mapaches ladrones empezó a rondar por las noches, buscando qué robar…'
}, {
  bg: 'linear-gradient(#ffcf9e,#ffe8c8 60%,#f6c58a)',
  art: ['✉️', '🔑'],
  t: 'Una mañana llegó una carta con una llave dentro:\n\n«Mi niña: el mercadito es tuyo. Cuídalo, trata bien a la gente y recuerda: el cliente siempre es lo primero.\n— Tu abuelo»'
}, {
  bg: 'linear-gradient(#ff9ac8,#ffd0e6 55%,#fff1a8)',
  art: ['💰', '🏪', '✨'],
  t: 'Tienes $250 de ahorros, un local pequeñito y muchísimas ganas.\n\nEs hora de levantar la cortina…\n¡y abrir tu propio Mercadito!'
}];

EST.escenaPrologo = 0;

EST.timerTextoPrologo = 0;

EST.timerAvancePrologo = 0;

EST.prologoActivo = 0;

EST.prologoIr = 0;

function mostrarEscenaPrologo() {
  const s = ESCENAS_PROLOGO[EST.escenaPrologo];
  $('pbg').style.background = s.bg;
  const a = $('part');
  a.className = '';
  a.innerHTML = s.art.map((e, i) => '<span class="pe" style="animation-delay:' + i * .35 + 's">' + e + '</span>').join('');
  void a.offsetWidth;
  a.className = 'kb';
  $('pdots').innerHTML = ESCENAS_PROLOGO.map((_, i) => '<i' + (i == EST.escenaPrologo ? ' class="on"' : '') + '></i>').join('');
  clearInterval(EST.timerTextoPrologo);
  clearTimeout(EST.timerAvancePrologo);
  const ch = Array.from(s.t),
    c = $('pcap');
  c.textContent = '';
  let n = 0;
  EST.timerTextoPrologo = setInterval(() => {
    c.textContent = ch.slice(0, ++n).join('');
    if (n >= ch.length) {
      clearInterval(EST.timerTextoPrologo);
      EST.timerTextoPrologo = 0;
      EST.timerAvancePrologo = setTimeout(siguienteEscenaPrologo, 3500);
    }
  }, 32);
}

function siguienteEscenaPrologo() {
  if (!EST.prologoActivo) return;
  clearTimeout(EST.timerAvancePrologo);
  if (EST.timerTextoPrologo) {
    clearInterval(EST.timerTextoPrologo);
    EST.timerTextoPrologo = 0;
    $('pcap').textContent = ESCENAS_PROLOGO[EST.escenaPrologo].t;
    EST.timerAvancePrologo = setTimeout(siguienteEscenaPrologo, 3500);
    return;
  }
  if (++EST.escenaPrologo < ESCENAS_PROLOGO.length) mostrarEscenaPrologo();else terminarPrologo();
}

function terminarPrologo() {
  clearInterval(EST.timerTextoPrologo);
  clearTimeout(EST.timerAvancePrologo);
  EST.timerTextoPrologo = EST.timerAvancePrologo = 0;
  EST.prologoActivo = 0;
  $('pro').hidden = true;
  if (EST.prologoIr) {
    EST.pasoTutorial = 0;
    mostrarPasoTutorial();
  } else {
    EST.tutorialActivo = 0;
    try {
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      window.focus();
    } catch (e) {}
    EST.teclas = {};
  }
}

export function iniciarPrologo(go) {
  EST.escenaPrologo = 0;
  EST.prologoIr = go;
  EST.prologoActivo = 1;
  EST.tutorialActivo = 1;
  $('pro').hidden = false;
  try {
    document.exitPointerLock();
  } catch (e) {}
  mostrarEscenaPrologo();
}

EST.tutorialVisto = 0;

export function arrancarPrologo() {
  $('pro').onclick = siguienteEscenaPrologo;
  $('pskip').onclick = e => {
    e.stopPropagation();
    terminarPrologo();
  };
  $('pl').onclick = () => {
    $('mp').classList.remove('o');
    iniciarPrologo(0);
  };
  addEventListener('keydown', e => {
    if (!EST.prologoActivo) return;
    if (e.key == 'Escape') terminarPrologo();else if (e.key == 'Enter' || e.key == ' ' || e.key == 'ArrowRight') siguienteEscenaPrologo();
  });
  try {
    EST.tutorialVisto = localStorage.getItem('mm6t');
  } catch (e) {}
  if (!EST.tutorialVisto) iniciarPrologo(1);
}

