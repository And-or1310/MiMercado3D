// @ts-nocheck
/**
 * Escena — Three.js: renderizador, cámara, luces, tamaño de pantalla, texturas y materiales base.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { AmbientLight, BoxGeometry, CanvasTexture, Color, DirectionalLight, Fog, MeshLambertMaterial, PerspectiveCamera, Scene, Sprite, SpriteMaterial, WebGLRenderer } from 'three'
import { EST } from './nucleo'
import { $ } from './datos'
import { DIBUJOS_ICONO } from './iconos'

export
// ---------- 3D ----------
const lienzo = $('cv');

export const renderizador = new WebGLRenderer({
  canvas: lienzo,
  antialias: (devicePixelRatio || 1) < 1.5,
  powerPreference: "high-performance"
});

export const escena = new Scene();

export const camara = new PerspectiveCamera(72, 1, .1, 120);

export const luzAmbiente = new AmbientLight(0xfff4e6, .8);

export const sol = new DirectionalLight(0xffffff, .6);

export const colorCielo = new Color(0x8fd3ff);

export const colorNoche = new Color(0x141432);

EST.resolucion = Math.min(devicePixelRatio || 1, 1.5);

export const RESOLUCION_MAX = EST.resolucion;

export function ajustarTamano() {
  renderizador.setPixelRatio(EST.resolucion);
  const w = $('w');
  renderizador.setSize(w.clientWidth, w.clientHeight, false);
  camara.aspect = w.clientWidth / w.clientHeight;
  camara.updateProjectionMatrix();
}

const cacheIconosTextura = {};

export function texturaEmoji(t) {
  if (cacheIconosTextura[t]) return cacheIconosTextura[t];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.font = '48px serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (DIBUJOS_ICONO[t]) DIBUJOS_ICONO[t](x);else x.fillText(t, 32, 36);
  return cacheIconosTextura[t] = new CanvasTexture(c);
}

export const sprite = (t, s = 1) => {
  const m = new Sprite(new SpriteMaterial({
    map: texturaEmoji(t),
    transparent: true
  }));
  m.scale.set(s, s, 1);
  return m;
};

export const materialLambert = c => c && c.isTexture ? new MeshLambertMaterial({
  map: c
}) : new MeshLambertMaterial({
  color: c
});

export function liberar(o) {
  if (!o) return;
  o.traverse(n => {
    if (n.geometry && !n.isSprite && !n.geometry._sh) n.geometry.dispose();
    const m = n.material;
    if (m) (Array.isArray(m) ? m : [m]).forEach(x => {
      if (!x._sh) x.dispose();
    });
  });
}

const cacheGeometrias = {};

export function geometriaCaja(w, h, d) {
  const k = w + '|' + h + '|' + d;
  let g = cacheGeometrias[k];
  if (!g) {
    g = cacheGeometrias[k] = new BoxGeometry(w, h, d);
    g._sh = 1;
  }
  return g;
}

export function arrancarEscena() {
  camara.rotation.order = 'YXZ';
  escena.add(camara);
  escena.fog = new Fog(0x8fd3ff, 30, 90);
  sol.position.set(25, 30, 20);
  sol.target.position.set(10, 0, 10);
  escena.add(luzAmbiente, sol, sol.target);
  renderizador.shadowMap.enabled = true;
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  renderizador.shadowMap.autoUpdate = false;
  renderizador.shadowMap.needsUpdate = true;
  sol.shadow.bias = -.0005;
  Object.assign(sol.shadow.camera, {
    left: -35,
    right: 35,
    top: 35,
    bottom: -35,
    far: 120
  });
  addEventListener('resize', ajustarTamano);
  ajustarTamano();
}

