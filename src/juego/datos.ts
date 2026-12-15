// @ts-nocheck
/**
 * Datos — Datos del juego: productos, muebles, capacidades, colores y la partida inicial.
 * (Generado a partir del motor original; ver LEEME.md para el glosario de nombres.)
 */
import { EST } from './nucleo'

export const ANCHO_MAPA = 22;

export const ALTO_MAPA = 18;

export const $ = id => document.getElementById(id);

export const PRODUCTOS = {
  '🥤': [8, 12, 'Refresco', 0xe53935],
  '🍪': [5, 8, 'Galletas', 0xc8955a],
  '🥖': [6, 10, 'Pan', 0xf0a030],
  '🧃': [7, 11, 'Jugo', 0xffd400],
  '🍫': [6, 10, 'Chocolate', 0x5d3a1a],
  '🍿': [7, 12, 'Papitas', 0xfafafa],
  '🥛': [10, 15, 'Leche', 0x90caf9],
  '🍦': [9, 16, 'Helado', 0xf48fb1],
  '🧁': [14, 28, 'Pastelito', 0xf8bbd0],
  '🥩': [22, 40, 'Carne fría', 0xe57373],
  '🍷': [45, 90, 'Vino', 0x7b1fa2],
  // ---- desbloqueables (Mejoras → Desbloqueables) ----
  '🥐': [5, 10, 'Croissant', 0xe0a248],
  '🍩': [4, 9, 'Dona', 0xf48fb1],
  '🥨': [4, 8, 'Pretzel', 0xc98a3d],
  '🍎': [4, 7, 'Manzana', 0xe53935],
  '🍌': [3, 6, 'Plátano', 0xffd54a],
  '🍇': [8, 14, 'Uvas', 0x7b1fa2],
  '🍊': [4, 7, 'Naranja', 0xfb8c00],
  '🥕': [3, 5, 'Zanahoria', 0xef6c00],
  '🍅': [4, 7, 'Jitomate', 0xd32f2f],
  '🥬': [4, 8, 'Lechuga', 0x66bb6a],
  '🌽': [3, 6, 'Elote', 0xfdd835],
  '🧀': [12, 22, 'Queso', 0xffca28],
  '🥚': [8, 14, 'Huevo', 0xf5f0e1]
};

export const MUEBLES = {
  shelf: ['🗄️', 45, 1, 'Estante', 'mueble', 'Guarda hasta 3 productos distintos (galletas, chocolates, papitas, vino). Los clientes lo usan por el lado de la franja verde.'],
  bread: ['🍞', 52, 1, 'Panadería', 'mueble', 'Vitrina para hasta 2 productos distintos (pan, galletas, pastelitos).'],
  fridge: ['🧊', 90, 1, 'Refri', 'mueble', 'Refrescos, jugos, leche, helado y carne: hasta 3 productos distintos. Todo se vende al doble.'],
  gondola: ['🛒', 90, 1, 'Góndola doble', 'mueble', 'Pasillo de dos caras: 24 pzas y hasta 4 productos distintos (galletas, chocolates, papitas, vino). Los clientes la usan por ambos lados.'],
  islaRefri: ['❄️', 170, 1, 'Refri isla', 'mueble', 'Refri de dos caras: 24 pzas y hasta 4 productos distintos. Todo se vende al doble. Se usa por ambos lados.'],
  counter: ['💳', 40, 1, 'Caja', 'útil', 'Donde cobras. Los clientes hacen fila frente a ella. Cada caja extra permite un cajero más.'],
  trash: ['🗑️', 25, 1, 'Bote de basura', 'útil', 'Reduce 12% la basura que dejan los clientes (hasta 3 botes cuentan).'],
  seat: ['🪑', 35, 1, 'Banca de espera', 'útil', 'Los clientes aguantan 10 s más en la fila (hasta 2 bancas cuentan).'],
  led: ['💡', 55, 1, 'Letrero LED', 'útil', 'Atrae clientes: llegan ~6% más seguido (hasta 2 cuentan).'],
  flower: ['💐', 12, 1, 'Florero', 'deco', 'Solo adorno, no cambia nada.'],
  balloon: ['🎈', 10, 1, 'Globos', 'deco', 'Solo adorno para alegrar la tienda.'],
  art: ['🖼️', 18, 1, 'Cuadro', 'deco', 'Solo adorno.'],
  bench: ['🍎', 25, 1, 'Puesto de frutas', 'deco', 'Solo adorno (no vende nada).'],
  rug: ['🟫', 8, 0, 'Tapete', 'deco', 'Se puede pisar. Solo adorno.'],
  fruteria: ['🥬', 60, 1, 'Frutería', 'mueble', 'Puesto de frutas y verduras: 20 pzas y hasta 4 productos distintos. Se desbloquea en 💻 Mejoras.'],
  planta: ['🪴', 20, 1, 'Planta grande', 'deco', 'Solo adorno, le da vida a la tienda. Se desbloquea en 💻 Mejoras.'],
  lampara: ['🏮', 30, 1, 'Lámpara de pie', 'deco', 'Brilla con luz cálida de noche. Solo adorno. Se desbloquea en 💻 Mejoras.']
};

export const contarMuebles = t => Object.values(EST.partida.cells).filter(c => c.t == t).length;

export const PERMITIDOS = {
  shelf: ['🍪', '🍫', '🍿', '🍷'],
  bread: ['🥖', '🍪', '🧁', '🥐', '🍩', '🥨'],
  fridge: ['🥤', '🧃', '🥛', '🍦', '🥩', '🧀', '🥚'],
  gondola: ['🍪', '🍫', '🍿', '🍷'],
  islaRefri: ['🥤', '🧃', '🥛', '🍦', '🥩', '🧀', '🥚'],
  fruteria: ['🍎', '🍌', '🍇', '🍊', '🥕', '🍅', '🥬', '🌽']
};

export const PIEZAS_POR_CAJA = {
  '🥤': 12,
  '🍪': 10,
  '🥖': 8,
  '🧃': 12,
  '🍫': 15,
  '🍿': 10,
  '🥛': 6,
  '🍦': 6,
  '🧁': 8,
  '🥩': 6,
  '🍷': 6,
  '🥐': 8,
  '🍩': 8,
  '🥨': 10,
  '🍎': 12,
  '🍌': 12,
  '🍇': 8,
  '🍊': 12,
  '🥕': 12,
  '🍅': 12,
  '🥬': 8,
  '🌽': 10,
  '🧀': 6,
  '🥚': 12
};

export const CAPACIDAD = {
  shelf: 16,
  bread: 10,
  fridge: 12,
  gondola: 24,
  islaRefri: 24,
  fruteria: 20
};

/** Capacidad base sin mejoras (CAPACIDAD se recalcula en aplicarMejoras). */
export const CAPACIDAD_BASE = { ...CAPACIDAD };

export const costoPedido = p => Math.round(PRODUCTOS[p][0] * .85 * PIEZAS_POR_CAJA[p]);

export const dondeSeGuarda = p => Object.keys(PERMITIDOS).filter(t => PERMITIDOS[t].includes(p)).map(t => MUEBLES[t][0]).join('');

export const RANURAS = {
  shelf: 3,
  bread: 2,
  fridge: 3,
  gondola: 4,
  islaRefri: 4,
  fruteria: 4
};

export const totalPiezas = c => (c.it || []).reduce((a, i) => a + i.n, 0);

export const buscarProducto = (c, p) => (c.it || []).find(i => i.p == p);

export const COLORES_PISO = ['#fde2ee', '#fff3c4', '#d6f0d8', '#d4e6fb', '#e8dcf5', '#f5e1c8', '#cfcfcf'];

export const COLORES_PARED = ['#e85d9b', '#f2a93b', '#4fae6b', '#4a86d8', '#8a63c9', '#c9824a', '#6b6b6b'];

export const partidaNueva = () => ({
  m: 250,
  day: 1,
  t: 0,
  gt: 0,
  rep: 3,
  sw: 8,
  sh: 6,
  x0: 1,
  y0: 1,
  floor: 0,
  wall: 0,
  cash: 0,
  clean: 0,
  mess: {},
  px: 4,
  py: 6,
  open: true,
  today: 0,
  tips: 0,
  inv: {},
  boxes: [{
    p: '🍿',
    n: 10,
    loc: 'rack',
    slot: 0
  }],
  name: 'Mi Mercadito',
  orders: [],
  staff: {},
  wg: 0,
  errs: 0,
  cells: {
    '1,1': {
      t: 'shelf',
      it: [{
        p: '🍫',
        n: 10
      }]
    },
    '2,1': {
      t: 'shelf',
      it: [{
        p: '🍪',
        n: 10
      }]
    },
    '3,1': {
      t: 'bread',
      it: [{
        p: '🥖',
        n: 10
      }]
    },
    '4,1': {
      t: 'fridge',
      it: [{
        p: '🥤',
        n: 10
      }]
    },
    '6,4': {
      t: 'counter'
    }
  }
});

// ---------- helpers por tipo de mueble (lote C): evitan literales 'shelf' / 'bread' / 'fridge' ----------

/** ¿Guarda productos para vender? (estante, panadería, refri, góndola, refri isla) */
export const esMuebleDeProductos = t => !!PERMITIDOS[t];

/** ¿Es refrigerado? Todo lo que se vende ahí vale el doble. */
export const esMuebleFrio = t => t == 'fridge' || t == 'islaRefri';

/** ¿Tiene dos caras útiles (pasillo)? Los clientes y el jugador lo usan por ambos lados. */
export const esDobleCara = t => t == 'gondola' || t == 'islaRefri';
