// @ts-nocheck
/**
 * Persona — Modelo 3D de las personas (clientes y empleados).
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { sprite } from './escena'
import { bloque, texturaCanvas } from './piezas'

export function crearPersona(sh, sk) {
  const g = new Group();
  bloque(.7, .9, .4, sh, 0, 1.15, 0, g);
  bloque(.55, .55, .55, sk, 0, 1.9, 0, g);
  bloque(.6, .2, .6, [0x2b1b0e, 0x6b3e1a, 0xd4a017][Math.random() * 3 | 0], 0, 2.22, 0, g);
  const fc = new Mesh(new PlaneGeometry(.45, .45), new MeshBasicMaterial({
    map: texturaCanvas('face', 64, (x, s) => {
      x.fillStyle = '#222';
      x.fillRect(16, 20, 8, 10);
      x.fillRect(40, 20, 8, 10);
      x.fillRect(20, 42, 24, 4);
      x.fillRect(18, 38, 4, 4);
      x.fillRect(42, 38, 4, 4);
    }),
    transparent: true
  }));
  fc.position.set(0, 1.9, .28);
  g.add(fc);
  g.legs = [-.18, .18].map(x => {
    const p = new Group();
    p.position.set(x, .7, 0);
    bloque(.3, .7, .3, 0x37474f, 0, -.35, 0, p);
    g.add(p);
    return p;
  });
  g.arms = [-.5, .5].map(x => {
    const p = new Group();
    p.position.set(x, 1.5, 0);
    bloque(.25, .75, .25, sk, 0, -.35, 0, p);
    g.add(p);
    return p;
  });
  g.sp = sprite('🙂', .8);
  g.sp.position.y = 2.7;
  g.add(g.sp);
  return g;
}
