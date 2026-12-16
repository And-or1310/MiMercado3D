import { forwardRef, useCallback, useEffect, useRef } from 'react'

/** ¿El foco está en algo de la app (campo de texto o diálogo) que no debemos robar? */
function focoEnLaApp(): boolean {
  const a = document.activeElement as HTMLElement | null
  if (!a || a === document.body) return false
  if (a.tagName === 'IFRAME') return false
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(a.tagName) || a.isContentEditable) return true
  return !!a.closest('[role="dialog"], [aria-modal="true"], dialog')
}

/** El motor del juego (Three.js) corre aislado en su propio documento: al desmontarlo el navegador libera TODA su memoria. */
const GameFrame = forwardRef<HTMLIFrameElement, { onExit?: () => void }>(function GameFrame({ onExit }, ref) {
  const interno = useRef<HTMLIFrameElement | null>(null)

  const asignar = useCallback((el: HTMLIFrameElement | null) => {
    interno.current = el
    if (typeof ref === 'function') ref(el)
    else if (ref) (ref as React.MutableRefObject<HTMLIFrameElement | null>).current = el
  }, [ref])

  // Sin foco en el iframe, WASD no llega al juego hasta hacer clic. Lo enfocamos al cargar,
  // al recuperar el foco la ventana y al volver a ser visible la pestaña (salvo input/diálogo de la app).
  const enfocar = useCallback(() => {
    if (focoEnLaApp()) return
    const el = interno.current
    if (!el) return
    try {
      el.focus()
      el.contentWindow?.focus()
    } catch { /* ignorar */ }
  }, [])

  useEffect(() => {
    const alVolver = () => { if (document.visibilityState === 'visible') enfocar() }
    window.addEventListener('focus', enfocar)
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      window.removeEventListener('focus', enfocar)
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [enfocar])

  // «Guardar y salir» del menú del juego avisa con un mensaje: volvemos al menú de inicio
  useEffect(() => {
    if (!onExit) return
    const alMensaje = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data && e.data.mm === 'salir') onExit()
    }
    window.addEventListener('message', alMensaje)
    return () => window.removeEventListener('message', alMensaje)
  }, [onExit])

  return (
    <iframe
      ref={asignar}
      src="/juego.html"
      title="Mi Mercadito 3D"
      allow="fullscreen"
      onLoad={enfocar}
      style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
})
export default GameFrame
