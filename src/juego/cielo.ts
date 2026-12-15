// @ts-nocheck
/**
 * Cielo — Estrellas y luna que aparecen de noche. Un solo objeto que sigue a la cámara (no se libera nunca).
 */
import { BufferGeometry, Float32BufferAttribute, Group, Points, PointsMaterial } from 'three'
import { escena, camara, sprite } from './escena'

let cielo = null,
  estrellas = null,
  luna = null;

function crear() {
  cielo = new Group();
  const g = new BufferGeometry(),
    pos = [];
  for (let i = 0; i < 140; i++) {
    // semiesfera de radio 85 (la cámara ve hasta 120), nada por debajo del horizonte
    const a = Math.random() * Math.PI * 2,
      e = .12 + Math.random() * 1.3,
      r = 85;
    pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
  }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  estrellas = new Points(g, new PointsMaterial({
    color: 0xffffff,
    size: 2.2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false
  }));
  estrellas.frustumCulled = false;
  cielo.add(estrellas);
  luna = sprite('🌙', 14);
  luna.material.fog = false;
  luna.material.depthWrite = false;
  luna.position.set(-35, 52, -55);
  cielo.add(luna);
  escena.add(cielo);
}

/** `a` = oscuridad 0…1. */
export function actualizarCielo(a) {
  if (!cielo) crear();
  const v = a > .25;
  cielo.visible = v;
  if (!v) return;
  cielo.position.copy(camara.position);
  const o = Math.min(1, (a - .25) / .5);
  estrellas.material.opacity = o;
  luna.material.opacity = o;
}
