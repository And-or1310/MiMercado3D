# Motor del juego (`src/juego/`)

Cada archivo es un sistema. Para cambiar algo, normalmente solo se toca **un archivo** (y a veces `datos.ts`).
Todos tienen `// @ts-nocheck` por ahora: los tipos estrictos se activarán archivo por archivo (empezando por `datos.ts`).

| Quiero cambiar… | Archivo |
|---|---|
| Productos, precios, muebles, capacidades, colores, dinero inicial | `datos.ts` |
| Cargar/guardar partida local, mensajes, sonido | `estado.ts` |
| Cámara, luces, sombras, resolución | `escena.ts` |
| Cómo se ve la tienda / reconstrucción 3D | `tienda.ts`, `muebles.ts`, `almacen.ts` |
| Íconos y letreros de productos | `iconos.ts` |
| Personas 3D (cliente/empleado) | `persona.ts` |
| Mano y bate del jugador, cajas en mano | `manoJugador.ts` |
| Mapache ladrón | `mapache.ts` |
| Caminos, pausa, limpieza, pared, árboles | `mundo.ts` |
| Clientes: aparecer, comprar, pagar | `clientes.ts` |
| Empleados, sueldos, turnos | `personal.ts` |
| Computadora: cobro, pedidos, almacén, mejoras | `computadora.ts` |
| Qué hace la tecla E, colocar/mover/borrar muebles | `interaccion.ts` |
| Prioridad, radios y conos de las interacciones (lote A3) | `objetivoInteraccion.ts` (`AJUSTES_INTERACCION`) |
| Reglas de colocación de muebles (puras) | `validarColocacion.ts` |
| Límites del local, puerta, origen `x0/y0` | `limites.ts` (+ `estado.ts`) |
| Zona de fila de cada caja (lógica / marcas del piso) | `zonaCajas.ts` / `marcasPiso.ts` |
| Ampliar el local: costos, lados, plan (lógica / panel) | `ampliacion.ts` / `ampliar.ts` |
| Medidas de paredes y piso a partir de los límites | `geometriaLocal.ts` |
| Casillas de acceso a muebles (una o dos caras) | `accesoMuebles.ts` |
| Migración de partidas guardadas (pura) | `migracion.ts` |
| Lógica por cuadro e interfaz (HUD) | `actualizar.ts` |
| Teclado / táctil / ratón | `controles.ts`, `raton.ts` |
| Tutorial / prólogo | `tutorial.ts`, `prologo.ts` |
| FPS, calidad adaptativa, panel F3 | `rendimiento.ts`, `bucle.ts` |
| Tamaño de la interfaz | `tamanoInterfaz.ts` |
| Puente con React, autoguardado, arranque | `arranque.ts` |
| Aspecto (CSS) | `estilos.css` y el HTML de `/juego.html` |

## Cómo está armado
- `principal.ts` importa todos los módulos y llama a `arrancarXxx()` en el mismo orden que tenía el script original.
- `nucleo.ts` exporta `EST`, el estado mutable compartido (antes variables globales: `S`, `C`, `G`, `pos`, `tab`…). Ej.: `EST.partida` = la partida guardada (antes `S`).
- `optimizaciones.ts` evita reescrituras innecesarias del DOM.
- `datos.test.ts` y los demás `*.test.ts`: reglas que los datos y la lógica pura nunca deben romper (`npm test`).
- Lógica **pura** (sin DOM ni THREE, con pruebas): `objetivoInteraccion`, `validarColocacion`, `limites`, `zonaCajas`, `ampliacion`, `geometriaLocal`, `accesoMuebles`, `migracion`.
- Guardado compatible: las claves de la partida (`m`, `day`, `cells`…) **no cambiaron**; las partidas existentes siguen funcionando.

## Glosario (nombre original → nombre actual)
Lo marcado con `EST.` es una variable mutable compartida.

### `datos.ts`
Datos del juego: productos, muebles, capacidades, colores y la partida inicial.

| Antes | Ahora |
|---|---|
| `$` | `$` |
| `W` | `ANCHO_MAPA` |
| `H` | `ALTO_MAPA` |
| `P` | `PRODUCTOS` |
| `IT` | `MUEBLES` |
| `cnt` | `contarMuebles` |
| `ALLOW` | `PERMITIDOS` |
| `UP` | `PIEZAS_POR_CAJA` |
| `CAP` | `CAPACIDAD` |
| `ocost` | `costoPedido` |
| `where` | `dondeSeGuarda` |
| `SL` | `RANURAS` |
| `tot` | `totalPiezas` |
| `itOf` | `buscarProducto` |
| `FL` | `COLORES_PISO` |
| `WL` | `COLORES_PARED` |
| `def` | `partidaNueva` |

### `estado.ts`
Carga de la partida guardada, variables de control, guardado local, mensajes y sonido.

| Antes | Ahora |
|---|---|
| `S` | `EST.partida` |
| `sel` | `EST.seleccion` |
| `build` | `EST.modoConstruir` |
| `keys` | `EST.teclas` |
| `C` | `EST.clientes` |
| `FX` | `efectos` |
| `spawnT` | `EST.tiempoCliente` |
| `cleanT` | `EST.tiempoLimpieza` |
| `dirty` | `EST.reconstruirPendiente` |
| `yaw` | `EST.giro` |
| `pitch` | `EST.inclinacion` |
| `AC` | `EST.contextoAudio` |
| `brot` | `EST.rotacionConstruir` |
| `oq` | `EST.cantidadesPedido` |
| `RC` | `EST.mapache` |
| `rcT` | `EST.tiempoMapache` |
| `rcW` | `EST.esperaMapache` |
| `dx` | `columnaPuerta` |
| `inI` | `dentroDelLocal` |
| `save` | `guardarLocal` |
| `msg` | `mostrarMensaje` |
| `beep` | `pitido` |

### `escena.ts`
Three.js: renderizador, cámara, luces, tamaño de pantalla, texturas y materiales base.

| Antes | Ahora |
|---|---|
| `cv` | `lienzo` |
| `R` | `renderizador` |
| `sc` | `escena` |
| `cam` | `camara` |
| `amb` | `luzAmbiente` |
| `sun` | `sol` |
| `sky` | `colorCielo` |
| `night` | `colorNoche` |
| `PR` | `EST.resolucion` |
| `PRMAX` | `RESOLUCION_MAX` |
| `size` | `ajustarTamano` |
| `tc` | `cacheIconosTextura` |
| `tex` | `texturaEmoji` |
| `spr` | `sprite` |
| `mat` | `materialLambert` |
| `disp` | `liberar` |
| `GC` | `cacheGeometrias` |
| `BG` | `geometriaCaja` |

### `piezas.ts`
Piezas 3D básicas (bloques) y texturas dibujadas con canvas.

| Antes | Ahora |
|---|---|
| `G` | `EST.grupoTienda` |
| `bx` | `bloque` |
| `TX` | `cacheTexturas` |
| `ct` | `texturaCanvas` |
| `noise` | `ruido` |
| `pt` | `texturaProducto` |
| `posTex` | `texturaPantallaPC` |
| `kbTex` | `texturaTeclado` |

### `tienda.ts`
Reconstrucción completa de la tienda 3D, computadora del mostrador y mueble fantasma de construcción.

| Antes | Ahora |
|---|---|
| `posPC` | `modeloComputadora` |
| `rebuild` | `reconstruirTienda` |
| `ghost` | `EST.fantasma` |
| `BXG` | `bloqueMueble` |

### `persona.ts`
Modelo 3D de las personas (clientes y empleados).

| Antes | Ahora |
|---|---|
| `human` | `crearPersona` |

### `iconos.ts`
Íconos de productos, letreros, carteles y formas 3D de cada producto.

| Antes | Ahora |
|---|---|
| `IC` | `DIBUJOS_ICONO` |
| `IM` | `cacheIconosURL` |
| `ico` | `iconoURL` |
| `LT` | `cacheLetreros` |
| `lt` | `letrero` |
| `SG` | `cacheCarteles` |
| `sgT` | `texturaCartel` |
| `PM` | `FORMAS_PRODUCTO` |
| `EM` | `EMOJIS_ICONO` |

### `muebles.ts`
Modelos 3D de estante, panadería, refri y cartel de la tienda.

| Antes | Ahora |
|---|---|
| `PGC` | `cacheGeomProducto` |
| `PMC` | `cacheMatProducto` |
| `PG` | `geometriaProducto` |
| `pmat` | `materialProducto` |
| `pm` | `mallaProducto` |
| `stk` | `apilarProductos` |
| `hdr` | `rotuloMueble` |
| `mk` | `franjasMueble` |
| `shelfB` | `construirEstante` |
| `breadB` | `construirPanaderia` |
| `fridgeB` | `construirRefri` |
| `billboard` | `construirCartelTienda` |

### `almacen.ts`
Almacén, muelle de descarga, cajas y estantes de cajas.

| Antes | Ahora |
|---|---|
| `RK` | `ESTANTES_ALMACEN` |
| `carryL` | `cajasCargando` |
| `carryB` | `ultimaCajaCargada` |
| `carryCap` | `capacidadCarga` |
| `dock` | `posicionMuelle` |
| `freeDock` | `ranuraMuelleLibre` |
| `rkFree` | `nivelEstanteLibre` |
| `bgp` | `posicionCaja` |
| `bt` | `texturaCaja` |
| `boxM` | `mallaCaja` |
| `whouse` | `construirAlmacen` |
| `dockB` | `construirMuelle` |

### `manoJugador.ts`
Mano y bate en primera persona, cajas que el jugador carga.

| Antes | Ahora |
|---|---|
| `SWT` | `EST.tiempoGolpe` |
| `SWD` | `DURACION_GOLPE` |
| `fpm` | `materialMano` |
| `HAND` | `mano` |
| `BAT` | `bate` |
| `fpb` | `bloqueMano` |
| `fpc` | `cilindroMano` |
| `swing` | `golpear` |
| `fpUp` | `actualizarMano` |
| `cM` | `EST.cajasEnMano` |
| `cK` | `EST.claveCajasMano` |
| `carryUp` | `actualizarCajasEnMano` |

### `mapache.ts`
Mapache ladrón: aparición, robo, huida y golpes.

| Antes | Ahora |
|---|---|
| `rcMake` | `crearMapache` |
| `rcSpawn` | `aparecerMapache` |
| `rcPick` | `elegirBotin` |
| `rcFlee` | `mapacheHuye` |
| `rcEnd` | `terminarMapache` |
| `rcNear` | `mapacheCerca` |
| `hitFx` | `efectoGolpe` |
| `hit` | `golpearMapache` |
| `rcStep` | `pasoMapache` |
| `rcUpd` | `actualizarMapache` |

### `mundo.ts`
Rejilla del mapa, caminos (BFS), pausa, limpieza, pared y árboles.

| Antes | Ahora |
|---|---|
| `PRM` | `textoInteraccion` |
| `shelves` | `clavesEstantes` |
| `counters` | `clavesCajas` |
| `inWH` | `dentroDelAlmacen` |
| `walk` | `esTransitable` |
| `bfs` | `buscarCamino` |
| `go` | `irA` |
| `leave` | `salirDelLocal` |
| `pos` | `EST.cajaAbierta` |
| `GT` | `EST.tiempoAnimacion` |
| `DAY` | `DURACION_DIA` |
| `HD` | `pulsado` |
| `CL` | `EST.limpieza` |
| `CLT` | `TIEMPO_LIMPIEZA` |
| `held` | `accionPulsada` |
| `startClean` | `iniciarLimpieza` |
| `paused` | `juegoPausado` |
| `simPaused` | `simulacionPausada` |
| `WALLFN` | `dibujarPared` |
| `wt` | `texturaPared` |
| `tree` | `arbol` |

### `clientes.ts`
Clientes: aparecer, comprar, hacer fila y pagar.

| Antes | Ahora |
|---|---|
| `frontC` | `clienteEnCaja` |
| `total` | `totalCompra` |
| `stockedP` | `productosEnExhibicion` |
| `spawn` | `aparecerCliente` |
| `ftile` | `casillaAdyacente` |
| `nextItem` | `siguienteProducto` |
| `step` | `pasoCliente` |
| `badFx` | `efectoError` |
| `finish` | `terminarCompra` |
| `nearC` | `cercaDeCaja` |

### `personal.ts`
Empleados: roles, sueldos, turnos, tareas y sus pantallas.

| Antes | Ahora |
|---|---|
| `STD` | `DIA_DESBLOQUEO_PERSONAL` |
| `SHIFT` | `FRACCION_TURNO` |
| `HRS` | `HORAS_JORNADA` |
| `ROLE` | `ROLES` |
| `POST` | `PUESTOS` |
| `STF` | `EMPLEADOS` |
| `SA` | `EST.ayudantes` |
| `sv` | `datosEmpleado` |
| `rl` | `rolEmpleado` |
| `stat` | `habilidad` |
| `wage` | `sueldo` |
| `unit` | `unidadSueldo` |
| `rate` | `sueldoPorSegundo` |
| `onL` | `empleadosActivos` |
| `cashAt` | `cajeroEn` |
| `shiftOff` | `finDeTurno` |
| `clockOut` | `cerrarTurno` |
| `mvA` | `moverAyudante` |
| `stkTask` | `tareaAlmacenista` |
| `staffUpd` | `actualizarPersonal` |
| `stOpen` | `EST.personalAbierto` |
| `mTop` | `EST.gerenteScroll` |
| `drawStaff` | `dibujarPersonal` |
| `MN` | `datosGerente` |
| `drawMan` | `dibujarGerente` |

### `computadora.ts`
Computadora del mostrador: cobro, pedidos, almacén, mejoras y entregas.

| Antes | Ahora |
|---|---|
| `tab` | `EST.pestana` |
| `payFor` | `prepararPago` |
| `openPos` | `abrirCaja` |
| `posSync` | `sincronizarCaja` |
| `pcDraw` | `dibujarPC` |
| `posDraw` | `redibujarCaja` |
| `drawCobro` | `dibujarCobro` |
| `UPG` | `MEJORAS` |
| `SPC` | `PRODUCTOS_ESPECIALES` |
| `PL` | `productosDisponibles` |
| `applyUp` | `aplicarMejoras` |
| `drawUp` | `dibujarMejoras` |
| `enr` | `dibujarEnCamino` |
| `drawPed` | `dibujarPedidos` |
| `drawAlm` | `dibujarAlmacen` |
| `deliver` | `entregarPedidos` |
| `billFx` | `efectoBilletes` |
| `closePos` | `cerrarCaja` |

### `interaccion.ts`
Qué mira el jugador, acciones con E, colocar y borrar muebles.

| Antes | Ahora |
|---|---|
| `facing` | `direccionMirada` |
| `target` | `objetivoMirada` |
| `act` | `accionar` |
| `gtile` | `casillaMirada` |
| `lane` | `esFilaClientes` |
| `place` | `colocarMueble` |
| `doAct` | `ejecutarAccion` |

### `actualizar.ts`
Lógica por cuadro (actualizarJuego) e interfaz (actualizarInterfaz).

| Antes | Ahora |
|---|---|
| `update` | `actualizarJuego` |
| `ui` | `actualizarInterfaz` |

### `controles.ts`
Teclado y botones táctiles.

| Antes | Ahora |
|---|---|
| `km` | `MAPA_TECLAS` |
| `KK` | `teclaDe` |
| `isE` | `esTeclaAccion` |

### `tutorial.ts`
Tutorial paso a paso.

| Antes | Ahora |
|---|---|
| `tut` | `EST.tutorialActivo` |
| `ti` | `EST.pasoTutorial` |
| `TUT` | `PASOS_TUTORIAL` |
| `tshow` | `mostrarPasoTutorial` |
| `tend` | `terminarTutorial` |

### `prologo.ts`
Escena de prólogo y su arranque.

| Antes | Ahora |
|---|---|
| `PRO` | `ESCENAS_PROLOGO` |
| `pri` | `EST.escenaPrologo` |
| `prT` | `EST.timerTextoPrologo` |
| `prA` | `EST.timerAvancePrologo` |
| `prOn` | `EST.prologoActivo` |
| `prGo` | `EST.prologoIr` |
| `prShow` | `mostrarEscenaPrologo` |
| `prNext` | `siguienteEscenaPrologo` |
| `prEnd` | `terminarPrologo` |
| `prologo` | `iniciarPrologo` |
| `seen` | `EST.tutorialVisto` |

### `raton.ts`
Ratón/táctil sobre el lienzo (mirar con el puntero).

| Antes | Ahora |
|---|---|
| `dn` | `EST.toquePuntero` |
| `mv` | `EST.movimientoPuntero` |

### `rendimiento.ts`
Métricas de FPS, calidad adaptativa y panel de rendimiento (F3).

| Antes | Ahora |
|---|---|
| `PF` | `metricasFrame` |
| `AQ` | `calidadAdaptativa` |
| `FIV` | `INTERVALO_FRAME` |
| `adapt` | `adaptarCalidad` |

### `bucle.ts`
Bucle principal de animación.

| Antes | Ahora |
|---|---|


### `tamanoInterfaz.ts`
Tamaño de la interfaz (chica/normal/grande).

| Antes | Ahora |
|---|---|
| `UZ` | `TAMANOS_INTERFAZ` |
| `uzi` | `EST.indiceTamanoInterfaz` |
| `uzApply` | `aplicarTamanoInterfaz` |

### `arranque.ts`
Puente con React (window.MM), autoguardado y arranque final.

| Antes | Ahora |
|---|---|



### Archivos nuevos (lotes A–D)

| Nombre | Qué es |
|---|---|
| `AJUSTES_INTERACCION` | radios, conos y tiempo de bloqueo de las acciones (balance) |
| `resolverObjetivo(estado)` | decide qué hace E: mapache > cajas/estantes del almacén/muelle > (basura, muebles y caja registradora compiten por puntuación) |
| `elegirMejor`, `puntuar` | elige el candidato mejor alineado con la mirada (alineación − distancia·peso + bono) |
| `AJUSTES_INTERACCION.puntuacion` | `pesoDistancia`, `bonoCajaConCliente`, `bonoBasura` |
| `bloquearAccionesTemporalmente` | ignora acciones ~350 ms tras limpiar o cancelar (en `interaccion.ts`) |
| `EST.bloqueoAccionHasta` | marca de tiempo hasta la que se ignoran acciones |
| `validarColocacion(entrada)` / `MENSAJES_COLOCACION` | reglas de colocar/mover un mueble |
| `evaluarColocacion(x, y, tipo, claveOrigen)` | arma la entrada desde `EST` y valida (en `interaccion.ts`) |
| `EST.moviendo` | `{k, t}` del mueble levantado en modo «Mover». **Nunca se guarda** |
| `cancelarMovimiento()` | devuelve el mueble a su sitio |
| `invalidarCaminos()` (`clientes.ts`) | rehace caminos de clientes, mapache y empleados tras mover/ampliar |
| `limitesLocal(partida)` → `{x0,x1,y0,y1}` | límites del local; `limitesActuales()` es su versión en caché sobre `EST.partida` |
| `columnaPuertaDe`, `filaPuerta()`, `filaCalle()` | puerta (columna central del frente), fila de la puerta (`y1+1`) y fila de la calle (`y1+2`) |
| `esFilaClientes` (pura, en `zonaCajas.ts`), `celdasZonaCajas` | zona de fila de cada caja |
| `construirMarcasFila`, `resaltarMarcasFila` | un solo mesh con las marcas verdes de la fila |
| `planificarAmpliacion`, `aplicarAmpliacion`, `costoAmpliacion` | plan y aplicación de una ampliación |
| `HABILITAR_ATRAS` (`ampliar.ts`) | interruptor del lado «atrás» |
| `paredesLocal`, `pisoLocal`, `Y_MIN_MAPA` | medidas del local a partir de los límites |
| `casillasAcceso`, `elegirCasilla` | acceso por uno o dos lados a un mueble |
| `esMuebleDeProductos`, `esMuebleFrio`, `esDobleCara` (`datos.ts`) | reemplazan los literales `'shelf'/'bread'/'fridge'` |
| `CAPACIDAD_BASE` | capacidad sin mejoras (`CAPACIDAD` se recalcula en `aplicarMejoras`) |
| `construirGondola`, `construirIslaRefri` | modelos 3D de doble cara |
| `migrarPartida` | migración pura de guardados |

## Decisiones y cambios por lote

### Lote A
- **A1 (foco):** `GameFrame.tsx` enfoca el iframe al cargar, al recuperar el foco la ventana y al volver visible la pestaña (salvo input/diálogo/`role=dialog`). En el motor: `window.focus()` en `pointerdown` (captura) y al volver visible; se limpian `EST.teclas`, `pulsado.e/p` al enfocar/ocultar; el tutorial y el prólogo sueltan el foco de inputs al terminar (si no, el campo de nombre se tragaba WASD). `reiniciarRelojBucle()` reinicia `reloj` y `calidadAdaptativa.e` al volver visible. El botón «Saltar» del prólogo ahora es opaco, con borde y respeta safe-area.
- **A2 (pantalla):** `modeloComputadora` espejado en z; pantalla y teclado giran 180° (teclado con `rotation.order = 'YXZ'`). El cajero NPC se para detrás del mostrador (`y - .55`, mirando a +z). El frasco de propinas y el sprite 💳 se dejan del lado del cliente (es donde se usan). Las cajas se colocan siempre con `rot = 0` y la migración normaliza cajas viejas con `rot ≠ 0`.
- **A3 (interacciones):** `resolverObjetivo` con `AJUSTES_INTERACCION` (mapache 3.2/0.2; basura 1.4/0.45; cajas de producto 2.4/0.2; estantes del almacén 2.4/0.2; muebles 2.3/0.35; computadora 2.6/0.1; bloqueo 350 ms). Con el mapache cerca y fuera del cono sale «Mírala de frente» y no se acomoda nada. Tras limpiar o cancelar se ignora el siguiente evento y se marca `toquePuntero.ms`. La causa exacta del «siguiente evento al soltar» no se pudo reproducir solo leyendo el código; el bloqueo cubre `keydown`, botón E y `pointerup`.

### Lote B
- **B1 (Mover):** modo `'mover'` (botón ✋ en HERRAMIENTAS, botón «Cancelar movimiento», R gira, Esc cancela primero el movimiento y luego sale). El mueble levantado sigue en su celda en `partida` (así un guardado a mitad de movimiento es seguro) pero se oculta del 3D mientras se sostiene. Las cajas no se mueven con clientes dentro. Se rechaza soltar sobre clientes/empleados (también al colocar). Tras mover: `invalidarCaminos()` y reconstrucción.
- **B2 (ampliar):** panel con lados, costo, vista previa verde en el piso, casilla «mover muebles pegados a la pared» y bloqueo si hay clientes dentro. Ampliar a la derecha puede correr la puerta (columna central): si un mueble taparía la puerta nueva, la ampliación se desactiva con un mensaje.
- **B3 (zona de cajas):** un solo mesh con material y textura compartidos (`marcasPiso.ts`), se resalta al elegir «Caja» (solo cambia la opacidad) y el fantasma de la caja estira una franja con la fila que crearía. Pista nueva en el Manual («Cajas y fila»).

### Lote C
- `gondola` (90, 24 pzas, 4 productos) e `islaRefri` (170, 24 pzas, 4 productos, precio doble). Reparten los productos en dos caras; el rótulo es un sprite (visible por ambos lados). Clientes, mapache y almacenista usan los helpers `esMuebleDeProductos` / `esMuebleFrio`. La paleta de construcción agrega el grupo «PASILLOS». Las mejoras de capacidad suben todas las capacidades por igual (`CAPACIDAD_BASE`). No se hizo panadería doble (opcional).

### Lote D
- **Modelo:** `partida.x0/y0` (opcionales; la partida nueva trae 1,1). **Un guardado viejo no recibe `x0/y0`** al cargar (así queda idéntico); `limitesLocal` asume 1,1 si faltan. Todo uso de `sw/sh` pasó a los límites (auditoría en el informe). El mundo admite filas negativas (`Y_MIN_MAPA = -4`) en vez de desplazar coordenadas: es lo más seguro porque nada se reubica y los guardados no cambian.
- **Lados:** derecha y frente sin reubicar; atrás baja `y0` (el frente y la calle no se mueven; las paredes laterales se alargan); izquierda bloqueada («El almacén está de ese lado»). Máximo 14×9 y fórmula de costo sin cambios.
- **Árboles:** los del fondo se corren con `y0` para no quedar dentro de la pared nueva.

### Ajuste posterior: caja registradora junto a otros muebles
- **Causa:** `resolverObjetivo` revisaba los muebles ANTES que la caja; con un refri/estante a menos de 2.3 casillas y dentro del cono, siempre salía «acomodar» y nunca «usar la computadora».
- **Arreglo:** basura, muebles y caja registradora ahora **compiten por puntuación** (`alineación con la mirada − distancia × 0.12 + bono`): gana lo que el jugador mira. La caja suma +0.35 si hay un cliente listo para pagar (`clienteEnCaja`), así cobrar nunca pierde contra un mueble vecino. Sin objetivo y cerca de la caja sale el mensaje «Mira la computadora del mostrador».
- **Radios/conos reducidos** (en `AJUSTES_INTERACCION`): basura 1.25/0.5 · cajas de producto y estantes del almacén 2.0/0.4 · muelle 2.8 · muebles 1.9/0.5 · computadora 2.3/0.3 · mapache se queda en 3.2/0.2 (hay que poder golpearlo).
- `cercaDeCaja()` ahora revisa todas las cajas (antes solo la primera).

### Ajuste posterior: fila de clientes que se dobla
- Con la caja cerca del frente solo había 1–2 casillas de fila y los clientes sobrantes se encimaban en la última. `celdaEnFila` (`zonaCajas.ts`, pura, con tests) llena primero la columna de la caja y luego casillas libres a los lados; ignora muebles y casillas fuera del local. Se usa en `clientes.ts` (estado `queue`).

### Lote E: noche larga, puerta de cristal, mejoras y desbloqueables, colores de muebles
| Archivo | Qué hace |
|---|---|
| `cicloDia.ts` (+test) | PURO. Ciclo día + noche (`DURACION_NOCHE` = 110 s), oscuridad continua, reloj 8 AM→8 PM→8 AM. La noche empieza a las 8 PM (`partida.nc` = ya se hizo el cierre) y termina con el amanecer (día++). |
| `cielo.ts` | Estrellas y luna que aparecen de noche (un solo objeto que sigue a la cámara). |
| `hud.ts` | Paneles de dinero, reloj, reputación (★), limpieza, cajas y personal. Un solo lugar para el HUD. |
| `resumenDia.ts` | Tarjeta «Cierre del día» (ventas, sueldos, resultado). |
| `puerta.ts` | Puerta de cristal 3D + letrero ABIERTO/CERRADO colgado del dintel, tecla **F** (`accionPuerta`), `alternarLocal`. Cerrada, `esTransitable(x, y, 1)` no deja pasar al jugador (los clientes sí salen). |
| `catalogoMejoras.ts` (+test) | PURO. Lista de mejoras por niveles, productos y muebles desbloqueables, y las fórmulas (`precioVenta`, `costoCaja`, `piezasPorCaja`, `tiempoLimpiezaEfectivo`, `velocidadCobro`, `factorMapache`). Para agregar una mejora: una línea en `MEJORAS` + usar su fórmula donde aplique. |
| `coloresMuebles.ts` (+test) | PURO. Paleta (`COLORES_MUEBLE`), qué muebles se pintan, `colorDe(celda)`. La celda guarda `col` (índice); sin `col` = aspecto original. |

- **Productos nuevos** (datos.ts + iconos.ts): 🥐🍩🥨 panes · 🍎🍌🍇🍊 frutas · 🥕🍅🥬🌽 verduras · 🧀🥚 refrigerados. Se desbloquean en Mejoras. Frutas y verduras van en la nueva **🥬 Frutería** (`fruteria`).
- **Muebles bloqueados** (`MUEBLES_BLOQUEADOS`): frutería, góndola, refri isla, planta, lámpara. Se guardan en `partida.unl['m:<tipo>']`. `migrarPartida` desbloquea automáticamente lo que una partida vieja ya tenía colocado.
- **Formas de producto**: `['s', radio, alto]` = esfera (frutas); además de `c` y `b`.
- **Menú de construir**: sección 🎨 Color (se aplica al siguiente mueble) y herramienta 🖌️ Pintar (gratis).
- **Pedidos** en 4 columnas (`.grid4`), **Mejoras** dividida (azul arriba / verde abajo), **Personal** con tarjetas siempre abiertas y un botón grande.
- **Bate**: solo visible durante el golpe (`manoJugador.ts`).
- **Campanita** (`campanita()` en estado.ts) cuando llega un cliente.
- Prueba de humo opcional: `extras/humo.test.ts` (necesita `npm i -D jsdom`; copiar a `src/juego/humo.test.ts`).

## Cambios recientes
- `menu.ts`: menú de pausa centrado (M / ☰, ↑↓ Enter Esc). Construir, Ampliar y Dormir viven en el HUD (`#menu`); el menú solo tiene Continuar, Tutorial y Guardar y salir.
- `ajustes.ts`: lee `mm-ajustes` (sensibilidad y modo de cámara); los edita el menú de inicio de React (`src/components/Menu/MainMenu.tsx`).
- `materiales.ts`: texturas procedurales (madera, esmalte, metal, baldosa, yeso, concreto, lámina).
- Muelle junto a la puerta trasera del almacén: constantes en `limites.ts` (`MUELLE_X/Y`, `PUERTA_TRASERA`, `PATIO`).
- Puerta de cristal: cerrada solo impide ENTRAR desde la calle; desde adentro siempre se puede salir.
- Acciones desde el menú de inicio: `localStorage['mm-accion']` = `reiniciar` | `prologo` (se consumen en `arranque.ts`).
- `fusion.ts`: al terminar `reconstruirTienda()` une las piezas estáticas (pisos, paredes, muebles, productos) en una malla por material y tipo de sombra. No toca transparentes, el fantasma de construcción ni nada con `userData.noFusion`. Si añades una pieza que deba animarse o cambiar de material después de construirse, márcala con `userData.noFusion = true`.
- Conserje (`personal.ts`): sin basura patrulla el local (`caminoDePatrulla`); con basura va a limpiarla.
