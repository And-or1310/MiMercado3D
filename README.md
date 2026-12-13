# Mi Mercadito 3D

React + Vite + TypeScript + Three.js r128 + Supabase + Vercel.

## 1. Probar local
```bash
npm install
npm run dev        # http://localhost:5173  (sin Supabase = modo local, como antes)
npm test           # tests de la lógica de sincronización
npm run build
```

## 2. Supabase (cuentas + guardado en la nube)
1. Crea un proyecto en https://supabase.com.
2. SQL Editor → pega y ejecuta `supabase/schema.sql` (tabla `games` + RLS + control de revisiones).
3. Authentication → Providers → Email activado. (Para probar rápido, desactiva "Confirm email".)
4. Project Settings → API: copia **Project URL** y la clave **anon public**.
5. Copia `.env.example` a `.env.local` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. **Nunca uses la clave service_role.**
6. Authentication → URL Configuration: agrega tu URL de Vercel como Site URL.

## 3. Vercel
- Framework Preset: **Vite** · Build: `npm run build` · Output: `dist` (ya está en `vercel.json`).
- Settings → Environment Variables: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Production y Preview). Redeploy después de agregarlas.

## Cómo funciona
- **Motor del juego**: `public/legacy/index.html` (+ `three.min.js` local, sin CDN). Corre en un iframe: al cerrar sesión o salir, el navegador libera toda su memoria.
- **Arreglo del rendimiento**: `rebuild()` ya no deja geometrías/materiales huérfanos (`disp()`), las geometrías de cajas y productos se comparten en caché (`BG`, `PG`) y los NPC se liberan al salir. Original sin parche en `public/legacy/original.html` para comparar.
- **Nube**: `src/hooks/useCloudSync.ts` lee la partida que el juego ya guarda (`mm6`) y la sube a Supabase como máximo cada 30 s, solo si cambió y es válida; también al ocultar/cerrar la pestaña. Usa `revision` para detectar conflictos entre dispositivos. Sin conexión sigue jugando con la copia local y reintenta.
- **Partidas existentes**: al iniciar sesión por primera vez, la partida `mm6` de ese dispositivo se sube a tu cuenta (o te deja elegir si ya había una en la nube).

## Medir rendimiento
Abre `/legacy/index.html`, pega `scripts/metrics-snippet.js` en la consola y juega 10 min. `geom` debe quedarse plano.
