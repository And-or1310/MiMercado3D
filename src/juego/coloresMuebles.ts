/**
 * Colores de muebles — lógica PURA. Cada mueble colocado puede traer `col` (índice en COLORES_MUEBLE).
 * Sin `col` (o col 0) el mueble conserva su aspecto original, así las partidas viejas no cambian.
 */
export interface ColorMueble { nombre: string; hex: number | null; css: string }

export const COLORES_MUEBLE: ColorMueble[] = [
  { nombre: 'Original', hex: null, css: 'linear-gradient(135deg,#b07a4a 50%,#e8f1f5 50%)' },
  { nombre: 'Rosa', hex: 0xf06fa6, css: '#f06fa6' },
  { nombre: 'Rojo', hex: 0xdb4455, css: '#db4455' },
  { nombre: 'Naranja', hex: 0xf08a3c, css: '#f08a3c' },
  { nombre: 'Amarillo', hex: 0xf2c94c, css: '#f2c94c' },
  { nombre: 'Verde', hex: 0x4fae6b, css: '#4fae6b' },
  { nombre: 'Celeste', hex: 0x6ec6ee, css: '#6ec6ee' },
  { nombre: 'Azul', hex: 0x4a86d8, css: '#4a86d8' },
  { nombre: 'Morado', hex: 0x8a63c9, css: '#8a63c9' },
  { nombre: 'Madera oscura', hex: 0x6b4426, css: '#6b4426' },
  { nombre: 'Negro', hex: 0x3a3a44, css: '#3a3a44' },
  { nombre: 'Blanco', hex: 0xf4f4f4, css: '#f4f4f4' },
]

/** Tipos de mueble cuyo cuerpo se puede pintar. */
export const MUEBLES_COLOREABLES = ['shelf', 'bread', 'fridge', 'gondola', 'islaRefri', 'fruteria', 'counter', 'seat', 'planta']

export const esColoreable = (t: string) => MUEBLES_COLOREABLES.includes(t)

export const indiceColorValido = (i: unknown): i is number =>
  Number.isInteger(i) && (i as number) > 0 && (i as number) < COLORES_MUEBLE.length

/** Color (hex) del mueble o null si conserva el original. Tolera índices raros de partidas dañadas. */
export function colorDe(c: { col?: unknown } | null | undefined): number | null {
  if (!c || !indiceColorValido(c.col)) return null
  return COLORES_MUEBLE[c.col].hex
}

/** Multiplica cada canal por f (f < 1 oscurece, f > 1 aclara, tope 255). */
export function oscurecer(hex: number, f: number): number {
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((hex >> s) & 255) * f)))
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}
