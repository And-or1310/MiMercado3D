// @ts-nocheck
/**
 * Iconos — Íconos de productos, letreros, carteles y formas 3D de cada producto.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { CanvasTexture, Sprite, SpriteMaterial } from 'three'

export const DIBUJOS_ICONO = {
  '🥤': x => {
    x.fillStyle = '#d32f2f';
    x.fillRect(20, 12, 24, 44);
    x.fillStyle = '#cfd8dc';
    x.fillRect(19, 8, 26, 6);
    x.fillRect(19, 54, 26, 5);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(20, 30);
    x.quadraticCurveTo(32, 22, 44, 32);
    x.lineTo(44, 42);
    x.quadraticCurveTo(32, 32, 20, 40);
    x.fill();
    x.fillStyle = '#ffcdd2';
    x.fillRect(23, 14, 4, 38);
  },
  '🍪': x => {
    x.fillStyle = '#c8955a';
    x.beginPath();
    x.arc(32, 34, 22, 0, 7);
    x.fill();
    x.fillStyle = '#6b3f1d';
    [[24, 28], [38, 26], [30, 40], [42, 40], [22, 42], [34, 32]].forEach(([a, b]) => {
      x.beginPath();
      x.arc(a, b, 3.2, 0, 7);
      x.fill();
    });
  },
  '🥖': x => {
    x.save();
    x.translate(32, 34);
    x.rotate(-.6);
    x.fillStyle = '#e0a248';
    x.beginPath();
    x.ellipse(0, 0, 27, 10, 0, 0, 7);
    x.fill();
    x.strokeStyle = '#a56a1f';
    x.lineWidth = 2;
    for (let i = -16; i <= 16; i += 11) {
      x.beginPath();
      x.moveTo(i - 3, -7);
      x.lineTo(i + 3, 7);
      x.stroke();
    }
    x.restore();
  },
  '🧃': x => {
    x.fillStyle = '#ffd400';
    x.fillRect(18, 16, 28, 42);
    x.fillStyle = '#fb8c00';
    x.beginPath();
    x.arc(32, 38, 9, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.fillRect(31, 29, 2, 18);
    x.fillRect(23, 37, 18, 2);
    x.strokeStyle = '#e53935';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(38, 16);
    x.lineTo(44, 5);
    x.stroke();
  },
  '🍫': x => {
    x.fillStyle = '#e53935';
    x.fillRect(10, 20, 44, 26);
    x.fillStyle = '#5d3a1a';
    x.fillRect(10, 24, 32, 18);
    x.strokeStyle = '#3b2410';
    x.lineWidth = 1.5;
    for (let i = 10; i < 42; i += 8) x.strokeRect(i, 24, 8, 18);
    x.fillStyle = '#ffd54f';
    x.fillRect(42, 28, 12, 10);
  },
  '🍿': x => {
    x.fillStyle = '#e53935';
    x.beginPath();
    x.moveTo(14, 22);
    x.lineTo(50, 22);
    x.lineTo(46, 58);
    x.lineTo(18, 58);
    x.fill();
    x.fillStyle = '#fff';
    [22, 32, 42].forEach(a => x.fillRect(a - 3, 24, 6, 34));
    x.fillStyle = '#fff7d6';
    [[18, 18], [28, 14], [38, 17], [46, 20], [33, 20], [24, 21]].forEach(([a, b]) => {
      x.beginPath();
      x.arc(a, b, 6, 0, 7);
      x.fill();
    });
  },
  '🥛': x => {
    x.fillStyle = '#fff';
    x.fillRect(18, 24, 28, 34);
    x.beginPath();
    x.moveTo(18, 24);
    x.lineTo(32, 10);
    x.lineTo(46, 24);
    x.fill();
    x.fillStyle = '#42a5f5';
    x.fillRect(18, 34, 28, 14);
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(32, 41, 4, 0, 7);
    x.fill();
    x.strokeStyle = '#90a4ae';
    x.strokeRect(18, 24, 28, 34);
  },
  '🍦': x => {
    x.fillStyle = '#d7a86e';
    x.beginPath();
    x.moveTo(20, 32);
    x.lineTo(44, 32);
    x.lineTo(32, 60);
    x.fill();
    x.strokeStyle = '#a9783c';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(24, 36);
    x.lineTo(40, 36);
    x.moveTo(27, 44);
    x.lineTo(37, 44);
    x.stroke();
    x.fillStyle = '#f48fb1';
    x.beginPath();
    x.arc(32, 26, 13, 0, 7);
    x.fill();
    x.fillStyle = '#fff3e0';
    x.beginPath();
    x.arc(32, 15, 8, 0, 7);
    x.fill();
    x.fillStyle = '#c62828';
    x.beginPath();
    x.arc(32, 6, 3, 0, 7);
    x.fill();
  }
};

const cacheIconosURL = {};

export const iconoURL = p => cacheIconosURL[p] || (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  DIBUJOS_ICONO[p](c.getContext('2d'));
  return cacheIconosURL[p] = c.toDataURL();
})();

const cacheLetreros = {};

export function letrero(t, w = 1.5, col = 'rgba(20,10,30,.8)') {
  const kk = t + col;
  if (!cacheLetreros[kk]) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = col;
    x.fillRect(0, 4, 256, 56);
    x.strokeStyle = '#fff';
    x.lineWidth = 4;
    x.strokeRect(2, 6, 252, 52);
    x.fillStyle = '#fff';
    let f = 40;
    do {
      x.font = 'bold ' + f + 'px system-ui,sans-serif';
      f -= 2;
    } while (x.measureText(t).width > 228 && f > 12);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(t, 128, 34);
    cacheLetreros[kk] = new CanvasTexture(c);
  }
  const m = new Sprite(new SpriteMaterial({
    map: cacheLetreros[kk],
    transparent: true
  }));
  m.scale.set(w, w / 4, 1);
  return m;
}

const cacheCarteles = {};

export function texturaCartel(n) {
  if (cacheCarteles[n]) return cacheCarteles[n];
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 300;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 1024, 300);
  g.addColorStop(0, '#ff4f9a');
  g.addColorStop(.5, '#ff8a4c');
  g.addColorStop(1, '#ffc247');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 1024, 300);
  x.fillStyle = g;
  x.fillRect(14, 14, 996, 272);
  x.strokeStyle = '#7a1747';
  x.lineWidth = 6;
  x.strokeRect(26, 26, 972, 248);
  for (let i = 0; i < 34; i++) {
    x.fillStyle = i % 2 ? '#fff6a8' : '#fff';
    x.beginPath();
    x.arc(36 + i * 29.5, 14, 6, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(36 + i * 29.5, 286, 6, 0, 7);
    x.fill();
  }
  let f = 150;
  do {
    x.font = '900 ' + f + 'px "Trebuchet MS",Verdana,sans-serif';
    f -= 6;
  } while (x.measureText(n).width > 760 && f > 36);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  x.lineWidth = 18;
  x.strokeStyle = '#7a1747';
  x.strokeText(n, 512, 160);
  x.fillStyle = '#fff';
  x.fillText(n, 512, 160);
  x.font = '70px serif';
  x.fillText('🛒', 110, 150);
  x.fillText('🏪', 914, 150);
  x.font = '36px serif';
  x.fillText('✨', 200, 70);
  x.fillText('✨', 830, 250);
  return cacheCarteles[n] = new CanvasTexture(c);
}

export const FORMAS_PRODUCTO = {
  '🥤': ['c', .11, .32],
  '🍪': ['c', .15, .12],
  '🥖': ['b', .5, .13, .15],
  '🧃': ['b', .2, .3, .13],
  '🍫': ['b', .3, .05, .15],
  '🍿': ['b', .26, .34, .08],
  '🥛': ['b', .18, .32, .18],
  '🍦': ['c', .15, .2]
};

export const EMOJIS_ICONO = ['🍫', '🍪', '🍿', '🧃', '🥛', '🍦', '🧁', '🥩', '🍷', '🥐', '🍩', '🥨', '🍎', '🍌', '🍇', '🍊', '🥕', '🍅', '🥬', '🌽', '🧀', '🥚'];

/** Formas de los productos nuevos: ['s', radio, alto] esfera · ['c', radio, alto] cilindro · ['b', ancho, alto, fondo] caja. */
const FORMAS_NUEVAS = {
  '🥐': ['b', .4, .14, .22],
  '🍩': ['c', .17, .08],
  '🥨': ['b', .3, .1, .26],
  '🍎': ['s', .14, .28],
  '🍌': ['b', .4, .1, .14],
  '🍇': ['s', .15, .3],
  '🍊': ['s', .14, .28],
  '🥕': ['b', .12, .38, .12],
  '🍅': ['s', .13, .26],
  '🥬': ['s', .18, .36],
  '🌽': ['c', .1, .38],
  '🧀': ['b', .3, .16, .22],
  '🥚': ['b', .26, .14, .18]
};

export function arrancarIconos() {
  EMOJIS_ICONO.forEach(e => {
    DIBUJOS_ICONO[e] = x => {
      x.font = '48px serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(e, 32, 36);
    };
    FORMAS_PRODUCTO[e] = FORMAS_NUEVAS[e] || ['b', .3, .3, .3];
  });
}

