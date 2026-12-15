// @ts-nocheck
/**
 * Marcas del piso — zona de cajas (lote B3). UN solo mesh con todas las celdas donde se forma la fila de
 * clientes (las que cumplen esFilaClientes), con material y textura compartidos. Se rehace en
 * reconstruirTienda y se libera con liberar(). Al elegir «Caja» se resalta cambiando solo la opacidad.
 */
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three'
import { EST } from './nucleo'
import { columnaPuerta, limitesActuales } from './estado'
import { clavesCajas } from './mundo'
import { texturaCanvas } from './piezas'
import { celdasZonaCajas } from './zonaCajas'

export const OPACIDAD_MARCAS = { normal: .4, resaltada: .9 };

let materialMarcas = null;

const dibujarMarca = (x, s) => {
  x.clearRect(0, 0, s, s);
  x.fillStyle = 'rgba(62,207,106,.38)';
  x.fillRect(5, 5, s - 10, s - 10);
  x.strokeStyle = 'rgba(20,130,60,.95)';
  x.lineWidth = 3;
  x.setLineDash([8, 5]);
  x.strokeRect(5, 5, s - 10, s - 10);
  x.setLineDash([]);
  // flecha hacia la caja (arriba en la textura = hacia −z, donde está el mostrador)
  x.fillStyle = 'rgba(15,110,50,.9)';
  x.beginPath();
  x.moveTo(s / 2, 16);
  x.lineTo(s / 2 + 12, 36);
  x.lineTo(s / 2 + 5, 36);
  x.lineTo(s / 2 + 5, 50);
  x.lineTo(s / 2 - 5, 50);
  x.lineTo(s / 2 - 5, 36);
  x.lineTo(s / 2 - 12, 36);
  x.closePath();
  x.fill();
};

export function materialDeMarcas() {
  if (!materialMarcas) {
    materialMarcas = new MeshBasicMaterial({
      map: texturaCanvas('marcaFila', 64, dibujarMarca),
      transparent: true,
      opacity: OPACIDAD_MARCAS.normal,
      depthWrite: false
    });
    materialMarcas._sh = 1;
  }
  return materialMarcas;
}

/** Geometría de una sola malla para N celdas (4 vértices por celda). */
export function geometriaMarcas(celdas) {
  const pos = [], uv = [], idx = [];
  const m = .9;
  celdas.forEach(([cx, cy], i) => {
    const x0 = 2 * cx - m, x1 = 2 * cx + m, z0 = 2 * cy - m, z1 = 2 * cy + m;
    pos.push(x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z1);
    uv.push(0, 1, 1, 1, 1, 0, 0, 0);
    const b = i * 4;
    idx.push(b, b + 3, b + 2, b, b + 2, b + 1);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export function construirMarcasFila() {
  EST.marcasFila = null;
  const cajas = clavesCajas();
  if (!cajas.length) return;
  const celdas = celdasZonaCajas({ columnaPuerta: columnaPuerta(), limites: limitesActuales(), cajas });
  if (!celdas.length) return;
  const mesh = new Mesh(geometriaMarcas(celdas), materialDeMarcas());
  mesh.position.y = .03;
  mesh.renderOrder = 1;
  EST.grupoTienda.add(mesh);
  EST.marcasFila = mesh;
}

/** Resalta la zona cuando se está eligiendo/moviendo una caja. Solo toca el material si cambió. */
export function resaltarMarcasFila(on) {
  const o = on ? OPACIDAD_MARCAS.resaltada : OPACIDAD_MARCAS.normal;
  const m = materialDeMarcas();
  if (m.opacity !== o) m.opacity = o;
}
