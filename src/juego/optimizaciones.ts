// @ts-nocheck
/**
 * Evita reescribir textContent con el mismo valor.
 * El HUD actualizaba ~15 textos por cuadro; esto evita que el navegador recalcule el layout sin necesidad.
 * Debe importarse antes que el resto del motor.
 */
const d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent')!
Object.defineProperty(Node.prototype, 'textContent', {
  get: d.get,
  set(v) {
    if (this.nodeType === 1 && this.childNodes.length === 1 && this.firstChild.nodeType === 3 && this.firstChild.data === String(v)) return
    d.set!.call(this, v)
  },
  configurable: true,
})
