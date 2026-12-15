// @ts-nocheck
/**
 * Piezas — Piezas 3D básicas (bloques) y texturas dibujadas con canvas.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { CanvasTexture, Group, Mesh, RepeatWrapping } from 'three'
import { EST } from './nucleo'
import { PRODUCTOS } from './datos'
import { escena, geometriaCaja, materialLambert } from './escena'
import { DIBUJOS_ICONO, EMOJIS_ICONO } from './iconos'

EST.grupoTienda = new Group();

export const bloque = (w, h, d, c, x, y, z, g = EST.grupoTienda) => {
  const o = new Mesh(geometriaCaja(w, h, d), materialLambert(c));
  o.position.set(x, y, z);
  o.castShadow = y < 3 && h < 20;
  o.receiveShadow = true;
  g.add(o);
  return o;
};

export const cacheTexturas = {};

export function texturaCanvas(n, s, fn, rx = 1, ry = 1) {
  const k = n + rx + '_' + ry;
  if (cacheTexturas[k]) return cacheTexturas[k];
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d');
  fn(x, s);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return cacheTexturas[k] = t;
}

export const ruido = (x, s, col, a, n) => {
  for (let i = 0; i < n; i++) {
    x.fillStyle = col.replace('A', (Math.random() * a).toFixed(2));
    x.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }
};

export const texturaProducto = e => texturaCanvas('p' + e, 64, (x, s) => {
  if (e == '🥖') {
    x.fillStyle = '#c98a3d';
    x.fillRect(0, 0, s, s);
    x.strokeStyle = '#8a5a1f';
    x.lineWidth = 3;
    for (let i = -s; i < s * 2; i += 14) {
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i + 20, s);
      x.stroke();
    }
    ruido(x, s, 'rgba(255,230,160,A)', .6, 150);
    return;
  }
  if (EMOJIS_ICONO.includes(e)) {
    x.fillStyle = '#' + PRODUCTOS[e][3].toString(16).padStart(6, '0');
    x.fillRect(0, 0, s, s);
    x.fillStyle = 'rgba(255,255,255,.85)';
    x.fillRect(8, 14, s - 16, s - 28);
    DIBUJOS_ICONO[e](x);
    return;
  }
  x.fillStyle = '#f6f2ea';
  x.fillRect(0, 0, s, s);
  x.fillStyle = '#' + PRODUCTOS[e][3].toString(16).padStart(6, '0');
  x.fillRect(0, s - 12, s, 12);
  DIBUJOS_ICONO[e](x);
});

export const texturaPantallaPC = () => texturaCanvas('posscr', 128, (x, s) => {
  x.fillStyle = '#0a2468';
  x.fillRect(0, 0, s, s);
  x.fillStyle = '#e4e7ef';
  x.fillRect(4, 18, s - 8, s - 22);
  x.fillStyle = '#1f56b8';
  x.fillRect(4, 4, s - 8, 14);
  x.fillStyle = '#fff';
  x.font = 'bold 10px sans-serif';
  x.fillText('MercaPOS 2000', 8, 15);
  x.fillStyle = '#9aa4c8';
  for (let i = 0; i < 6; i++) {
    x.fillRect(8, 26 + i * 14, 52, 6);
    x.fillRect(64, 26 + i * 14, 16, 6);
  }
  x.fillStyle = '#0b1a0b';
  x.fillRect(86, 24, 34, 28);
  x.fillStyle = '#5dff7a';
  x.font = 'bold 11px monospace';
  x.fillText('$0.00', 90, 42);
  x.fillStyle = '#37b24d';
  x.fillRect(86, 58, 34, 18);
  x.fillStyle = '#fff';
  x.font = 'bold 9px sans-serif';
  x.fillText('COBRAR', 89, 70);
});

export const texturaTeclado = () => texturaCanvas('poskb', 128, (x, s) => {
  x.fillStyle = '#2c2c34';
  x.fillRect(0, 0, s, s);
  x.fillStyle = '#cfd3dc';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) x.fillRect(4 + c * 11, 6 + r * 29, 9, 24);
  x.fillStyle = '#8f96a8';
  x.fillRect(30, 98, 68, 22);
});

export function arrancarPiezas() {
  escena.add(EST.grupoTienda);
}

