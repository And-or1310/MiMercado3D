// Pega esto en la consola (F12) con el juego abierto y juega ~10 min.
// En el juego original (iframe) cambia el contexto de consola a "legacy/index.html" (menú desplegable "top").
// Anota cómo crecen geometries y textures: es la línea base para comparar.
setInterval(() => {
  const i = R.info
  console.log(new Date().toLocaleTimeString(), 'geom', i.memory.geometries, 'tex', i.memory.textures, 'calls', i.render.calls, 'tris', i.render.triangles)
}, 5000)
