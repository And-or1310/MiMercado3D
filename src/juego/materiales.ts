// @ts-nocheck
/**
 * Materiales — Texturas procedurales (canvas) para que muebles, pisos y paredes se vean como un material real
 * (madera con veta, esmalte, metal cepillado, baldosa con junta, yeso, concreto…) en vez de un color plano.
 * Todas se cachean por color (texturaCanvas) y se comparten: no se liberan al reconstruir la tienda.
 */
import { texturaCanvas } from './piezas'

const ch = (h, s) => (h >> s) & 255
const lim = v => Math.max(0, Math.min(255, Math.round(v)))
/** rgba() del color `h` multiplicado por `f` (f<1 oscurece, f>1 aclara). */
const rgba = (h, f = 1, a = 1) => 'rgba(' + lim(ch(h, 16) * f) + ',' + lim(ch(h, 8) * f) + ',' + lim(ch(h, 0) * f) + ',' + a + ')'
/** '#rrggbb' → número (los pisos y paredes se guardan como cadena CSS). */
export const hexANumero = s => typeof s == 'number' ? s : parseInt(String(s).replace('#', ''), 16)
const r = (a, b) => a + Math.random() * (b - a)

/** Madera con tablas, veta ondulada, nudos y juntas. `h` = color base (hex numérico). */
export function texMadera(h) {
  return texturaCanvas('mad' + h, 128, (x, s) => {
    const n = 4, ph = s / n
    for (let i = 0; i < n; i++) {
      x.fillStyle = rgba(h, r(.9, 1.1))
      x.fillRect(0, i * ph, s, ph)
      for (let k = 0; k < 9; k++) {
        const y0 = i * ph + r(2, ph - 2), amp = r(.6, 2), fr = r(.04, .12), ph0 = r(0, 6)
        x.strokeStyle = rgba(h, r(.55, .8), r(.25, .5))
        x.lineWidth = r(.5, 1.3)
        x.beginPath()
        for (let px = 0; px <= s; px += 4) {
          const y = y0 + Math.sin(px * fr + ph0) * amp
          px ? x.lineTo(px, y) : x.moveTo(px, y)
        }
        x.stroke()
      }
      if (Math.random() < .5) {
        const kx = r(16, s - 16), ky = i * ph + ph / 2
        for (let q = 3; q > 0; q--) {
          x.strokeStyle = rgba(h, .5 + q * .08, .55)
          x.lineWidth = 1
          x.beginPath()
          x.ellipse(kx, ky, q * 3.2, q * 1.6, 0, 0, 6.3)
          x.stroke()
        }
      }
      x.fillStyle = 'rgba(0,0,0,.35)'
      x.fillRect(0, i * ph, s, 1.5)
      x.fillStyle = 'rgba(255,255,255,.12)'
      x.fillRect(0, i * ph + 1.5, s, 1)
    }
  })
}

/** Esmalte liso (refris, pintura brillante): degradado suave, franja de brillo y borde marcado. */
export function texEsmalte(h) {
  return texturaCanvas('esm' + h, 64, (x, s) => {
    const g = x.createLinearGradient(0, 0, s, 0)
    g.addColorStop(0, rgba(h, 1.06))
    g.addColorStop(.5, rgba(h, .98))
    g.addColorStop(1, rgba(h, .88))
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
    x.fillStyle = 'rgba(255,255,255,.16)'
    x.fillRect(s * .12, 0, s * .07, s)
    x.fillStyle = 'rgba(255,255,255,.07)'
    x.fillRect(s * .24, 0, s * .03, s)
    for (let i = 0; i < 40; i++) {
      x.fillStyle = 'rgba(0,0,0,' + r(0, .05).toFixed(2) + ')'
      x.fillRect(r(0, s), r(0, s), 1, 1)
    }
    x.strokeStyle = rgba(h, .6, .5)
    x.lineWidth = 2
    x.strokeRect(0, 0, s, s)
  })
}

/** Metal cepillado (zócalos, repisas, manijas). */
export function texMetal(h = 0x90a4ae) {
  return texturaCanvas('met' + h, 64, (x, s) => {
    x.fillStyle = rgba(h, 1)
    x.fillRect(0, 0, s, s)
    for (let i = 0; i < 90; i++) {
      x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,' + r(.04, .16).toFixed(2) + ')' : 'rgba(0,0,0,' + r(.03, .12).toFixed(2) + ')'
      x.fillRect(0, r(0, s), s, r(.5, 1.4))
    }
    const g = x.createLinearGradient(0, 0, s, s)
    g.addColorStop(0, 'rgba(255,255,255,.22)')
    g.addColorStop(.5, 'rgba(255,255,255,0)')
    g.addColorStop(1, 'rgba(0,0,0,.18)')
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
  })
}

/** Cerámica esmaltada (macetas): degradado horizontal y aros. */
export function texCeramica(h) {
  return texturaCanvas('cer' + h, 64, (x, s) => {
    const g = x.createLinearGradient(0, 0, s, 0)
    g.addColorStop(0, rgba(h, .85))
    g.addColorStop(.35, rgba(h, 1.12))
    g.addColorStop(1, rgba(h, .78))
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
    x.fillStyle = rgba(h, .65, .6)
    x.fillRect(0, s * .12, s, 2)
    x.fillRect(0, s * .85, s, 2)
    for (let i = 0; i < 50; i++) {
      x.fillStyle = 'rgba(0,0,0,' + r(0, .07).toFixed(2) + ')'
      x.fillRect(r(0, s), r(0, s), 2, 2)
    }
  })
}

/** Baldosa de piso: 2×2 piezas con tono propio, junta oscura, granito fino y brillo. */
export function texBaldosa(css, rx, ry) {
  const h = hexANumero(css)
  return texturaCanvas('bal' + h, 128, (x, s) => {
    const t = s / 2
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      x.fillStyle = rgba(h, r(.95, 1.05))
      x.fillRect(i * t, j * t, t, t)
      const g = x.createLinearGradient(i * t, j * t, i * t + t, j * t + t)
      g.addColorStop(0, 'rgba(255,255,255,.18)')
      g.addColorStop(.5, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(0,0,0,.08)')
      x.fillStyle = g
      x.fillRect(i * t, j * t, t, t)
    }
    for (let i = 0; i < 260; i++) {
      x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,' + r(.1, .35).toFixed(2) + ')' : 'rgba(60,50,40,' + r(.05, .2).toFixed(2) + ')'
      x.fillRect(r(0, s), r(0, s), 1.5, 1.5)
    }
    x.strokeStyle = rgba(h, .55, .85)
    x.lineWidth = 3
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.strokeRect(i * t, j * t, t, t)
  }, rx, ry)
}

/** Pared: yeso rugoso pintado arriba, moldura, y azulejo brillante abajo (lambrín). */
export function dibujarParedMaterial(x, s, css) {
  const h = hexANumero(css)
  const alto = s * .55
  const g = x.createLinearGradient(0, 0, 0, alto)
  g.addColorStop(0, rgba(h, 1.05))
  g.addColorStop(1, rgba(h, .93))
  x.fillStyle = g
  x.fillRect(0, 0, s, alto)
  for (let i = 0; i < s * 2.2; i++) {
    x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,' + r(.05, .16).toFixed(2) + ')' : 'rgba(0,0,0,' + r(.03, .1).toFixed(2) + ')'
    x.fillRect(r(0, s), r(0, alto), r(1, 3), r(1, 2.5))
  }
  x.fillStyle = 'rgba(255,255,255,.55)'
  x.fillRect(0, alto, s, s * .02)
  x.fillStyle = 'rgba(0,0,0,.28)'
  x.fillRect(0, alto + s * .02, s, s * .03)
  const y0 = s * .6, th = s * .4 / 3, tw = s / 4
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    const gr = x.createLinearGradient(i * tw, y0 + j * th, i * tw + tw, y0 + j * th + th)
    gr.addColorStop(0, (i + j) % 2 ? '#f7f1e2' : '#fffaf0')
    gr.addColorStop(1, (i + j) % 2 ? '#e4dac4' : '#efe6d2')
    x.fillStyle = gr
    x.fillRect(i * tw, y0 + j * th, tw, th)
    x.fillStyle = 'rgba(255,255,255,.5)'
    x.fillRect(i * tw + 1, y0 + j * th + 1, tw - 2, 1.5)
    x.strokeStyle = 'rgba(120,100,80,.55)'
    x.lineWidth = 1
    x.strokeRect(i * tw, y0 + j * th, tw, th)
  }
  x.fillStyle = 'rgba(0,0,0,.35)'
  x.fillRect(0, s * .97, s, s * .03)
}

/** Piso de concreto pulido (almacén): grano, manchas y juntas de dilatación. */
export function texConcreto(rx = 4, ry = 4) {
  return texturaCanvas('conc', 128, (x, s) => {
    x.fillStyle = '#b3b0a7'
    x.fillRect(0, 0, s, s)
    for (let i = 0; i < 18; i++) {
      x.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,255,255' : '60,55,50') + ',' + r(.03, .09).toFixed(2) + ')'
      x.beginPath()
      x.arc(r(0, s), r(0, s), r(8, 26), 0, 6.3)
      x.fill()
    }
    for (let i = 0; i < 420; i++) {
      x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,' + r(.1, .3).toFixed(2) + ')' : 'rgba(40,40,40,' + r(.08, .25).toFixed(2) + ')'
      x.fillRect(r(0, s), r(0, s), 1.4, 1.4)
    }
    x.strokeStyle = 'rgba(40,40,40,.45)'
    x.lineWidth = 2
    x.strokeRect(0, 0, s, s)
  }, rx, ry)
}

/** Muro del almacén: lámina acanalada de metal pintado. */
export function texLamina(rx, ry) {
  return texturaCanvas('lam', 128, (x, s) => {
    const n = 8, w = s / n
    for (let i = 0; i < n; i++) {
      const g = x.createLinearGradient(i * w, 0, i * w + w, 0)
      g.addColorStop(0, '#7d858e')
      g.addColorStop(.4, '#aab2ba')
      g.addColorStop(1, '#6b737b')
      x.fillStyle = g
      x.fillRect(i * w, 0, w, s)
    }
    for (let i = 0; i < 200; i++) {
      x.fillStyle = 'rgba(0,0,0,' + r(.02, .1).toFixed(2) + ')'
      x.fillRect(r(0, s), r(0, s), 1, r(4, 14))
    }
    x.fillStyle = 'rgba(0,0,0,.25)'
    x.fillRect(0, s - 3, s, 3)
  }, rx, ry)
}
