import { forwardRef } from 'react'

/** El motor del juego (Three.js) corre aislado en su propio documento: al desmontarlo el navegador libera TODA su memoria. */
const GameFrame = forwardRef<HTMLIFrameElement>(function GameFrame(_p, ref) {
  return (
    <iframe
      ref={ref}
      src="/legacy/index.html"
      title="Mi Mercadito 3D"
      allow="fullscreen"
      style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
})
export default GameFrame
