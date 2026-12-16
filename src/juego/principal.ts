// @ts-nocheck
import './estilos.css'
import './optimizaciones'
import * as m_datos from './datos'
import * as m_estado from './estado'
import * as m_escena from './escena'
import * as m_piezas from './piezas'
import * as m_tienda from './tienda'
import * as m_persona from './persona'
import * as m_iconos from './iconos'
import * as m_muebles from './muebles'
import * as m_almacen from './almacen'
import * as m_manoJugador from './manoJugador'
import * as m_mapache from './mapache'
import * as m_mundo from './mundo'
import * as m_clientes from './clientes'
import * as m_personal from './personal'
import * as m_computadora from './computadora'
import * as m_interaccion from './interaccion'
import * as m_actualizar from './actualizar'
import * as m_ampliar from './ampliar'
import * as m_controles from './controles'
import * as m_tutorial from './tutorial'
import * as m_prologo from './prologo'
import * as m_raton from './raton'
import * as m_rendimiento from './rendimiento'
import * as m_bucle from './bucle'
import * as m_tamanoInterfaz from './tamanoInterfaz'
import * as m_arranque from './arranque'
import * as m_ajustes from './ajustes'
import * as m_menu from './menu'

// Orden de arranque = orden original del script (los efectos secundarios se ejecutan aquí, en orden)
m_estado.arrancarEstado()
m_escena.arrancarEscena()
m_piezas.arrancarPiezas()
m_iconos.arrancarIconos()
m_almacen.arrancarAlmacen()
m_manoJugador.arrancarManoJugador()
m_computadora.arrancarComputadora()
m_actualizar.arrancarActualizar()
m_ampliar.arrancarAmpliar()
m_controles.arrancarControles()
m_tutorial.arrancarTutorial()
m_ajustes.arrancarAjustes()
m_menu.arrancarMenu()
m_prologo.arrancarPrologo()
m_raton.arrancarRaton()
m_rendimiento.arrancarRendimiento()
m_bucle.arrancarBucle()
m_tamanoInterfaz.arrancarTamanoInterfaz()
m_arranque.arrancarArranque()
