import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      // Dos páginas: la app (React: cuentas y nube) y el motor del juego (se carga en un iframe)
      input: { main: 'index.html', juego: 'juego.html' },
      output: {
        // three.js en su propio archivo: si cambias el código del juego, los jugadores no vuelven a bajar three
        manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : undefined),
      },
    },
  },
})
