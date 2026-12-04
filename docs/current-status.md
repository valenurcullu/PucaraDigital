# Estado actual de Pucará Digital

Actualizado el 4 de diciembre de 2026. El Hito 2 partió de `af9f5b7`, sincronizado con la rama principal de GitHub al inicio. El desarrollo activo usa el clon del escritorio de Windows.

## Preparación Netlify y publicación reclamable — 4 de diciembre

La base `9f54b23` se encontró limpia y ya sincronizada con GitHub: los dos commits informados como pendientes en el pedido habían sido subidos en la sesión anterior. `c636f13` configura Netlify para exportar únicamente Expo Web, desde raíz con pnpm 12.17.0/Node 24.16.0, publicando apps/mobile/dist/web. _redirects viaja con el artefacto y conserva recursos/rutas SPA. No se modificó la lógica de la aplicación ni se construyó Next para publicarlo.

La CLI temporal de Netlify creó un proyecto nuevo e independiente: https://capable-empanada-8e6099.netlify.app, deploy `6b12e77391282b2864fbec43`. La raíz pasó de 401 a HTTPS 200 sin contraseña, pero la validación pública detectó **404 al recargar /agenda y /club/padel**, por lo que no se presenta como demo pública terminada. El modo anónimo de la CLI 27.23.0 excluyó _redirects sin aplicar la configuración SPA. Falta confirmar la reclamación en cuenta y volver a desplegar el ZIP desde Deploys del mismo proyecto o con CLI autenticada. El enlace privado se abrió en Chrome y no se versionó. Sin cuenta/integración autenticada, el redespliegue está detenido a la espera del titular. No se tocaron proyectos ni dominios de Suplio.

El ZIP local dist/pucara-digital-demo-netlify.zip contiene sólo los 59 archivos exportados, con index.html y _redirects en su raíz. Se revisaron patrones de credenciales y archivos sensibles. Pasaron instalación congelada, 135 tests, ESLint, TypeScript, formato y exportación web. Chromium y WebKit automatizados validaron once recorridos por motor: recursos/fuentes/iconos, cinco pestañas, rutas directas, recargas, layouts 320/390 px y horizontal, persistencia, aislamiento y reinicio, sin errores JS ni solicitudes externas. Los resultados son sobre la exportación servida localmente sin Metro; no equivalen a una prueba pública ni física.

Siguiente paso: reclamar el proyecto y cargar el ZIP preparado en su sección Deploys (con _redirects); después verificar todas las recargas HTTPS, generar el QR web definitivo y probar Safari/iPhone y Chrome/Android físicos. [Despliegue y pasos manuales](deployment.md).

## Persistencia local y reinicio — 2 de diciembre

Base `6dbe867`, limpia y sincronizada con GitHub al comenzar; implementación en `f29a910`, publicada junto con `9f54b23`. La web recupera reservas/créditos de Pádel, solicitudes/cancelaciones de Quinchos, inscripciones/cupos por integrante, entrenamientos (incluidos pesos opcionales y series) y cuotas/pagos/comprobantes simulados después de recargar. Cuenta incluye Reiniciar demo con confirmación; repone todos los ejemplos y descarta formularios abiertos. Los catálogos y las tres identidades no se guardan. No hay módulo wellness demo.

Se usa localStorage únicamente en el adaptador web y después de montar. El documento versionado contiene la fecha base y operaciones locales validadas, reconstruidas mediante las mismas funciones demo existentes; no duplica reglas ni crea un backend. Se rechazan documentos corruptos, de otra versión o con operaciones incompatibles, recuperando los ejemplos completos. Sin almacenamiento, continúa en memoria y lo indica en Cuenta. Expo Go sigue en memoria, sin dependencias nuevas.

Validación: **135 tests** (55 compartidos y 80 móviles), formato, ESLint y TypeScript; build Next y exportaciones Expo web/iOS/Android. Chromium y WebKit automatizados verificaron recargas por módulo, crédito sin duplicación, contexto independiente, confirmación descartada/reinicio completo, datos inválidos y almacenamiento bloqueado, sin errores JavaScript ni solicitudes externas. Reinicio revisado a 320 px. No se probaron dispositivos físicos. [Contrato y límites](demo-persistence.md) · [Verificaciones](verification.md).

Este bloque reemplaza los límites históricos de persistencia descritos en las entregas anteriores. Hosting HTTPS, QR público y aceptación física siguen pendientes. No hubo push.

## Aplicación

La implementación del [handoff de Claude Design](../design/Mobile%20app%20design%20project/design_handoff_pucara_digital/README.md) parte de `30160b0`. Inicio 2a, Club, Reservas, Pádel 1c y la barra inferior están implementados en React Native. El socio probó y aprobó en iPhone la modificación de Pádel dentro de su hoja. La entrega siguiente incorpora Agenda 1f, Carnet 09, Cuenta 10, Cuenta corriente 10b y perfil vinculado 10c. Falta la aceptación en dispositivo de estas cinco vistas.

Agenda permite ver la semana de toda la familia o de una sola persona. Combina las reservas e inscripciones de la sesión del titular con los compromisos ficticios asociados al vínculo seleccionado. Carnet y Cuenta consultan los mismos números de socio y categorías. Los QR de muestra contienen texto público de demostración. Las preferencias de notificación se conservan en memoria durante la sesión de la pestaña. [Comparación con el handoff](design/verification/2026-11-24-agenda-carnet-cuenta.jpg).

Pádel muestra 14 días, una sola cancha, turnos de 90 minutos y el precio del lector. El socio puede ensayar pago o uso de crédito, revisar su reserva, modificarla conservando el turno anterior hasta confirmar y probar una cancelación elegible de ejemplo. Modificar abre el selector de día y horario dentro de la misma hoja de detalle. Confirmar actualiza la reserva existente y vuelve a su detalle con el nuevo horario. Volver, cerrar o deslizar hacia abajo desde el tirador descarta el borrador. Mis reservas, Inicio y Agenda comparten la sesión en memoria. La elegibilidad real queda en PostgreSQL. [Verificaciones](verification.md).

## Estabilización web móvil — 1 de diciembre

Se conservan NativeTabs y sus opciones nativas, extraídas a `components/member-tabs.tsx`. La variante web utiliza las pestañas JS ya incluidas en Expo Router, en el flujo del navegador, con altura de contenido y safe areas medidas. Las pestañas inactivas conservan su estado montado pero quedan fuera del layout, del foco y de la accesibilidad. Esto evita controles duplicados al volver desde Agenda.

AppIcon reutiliza Material Symbols para web mediante el campo `web` que faltaba en los nombres de SymbolView. iOS y Android mantienen sus símbolos. Se agregaron las variantes de navegación. El regreso web usa un control accesible Volver, sin etiquetas técnicas; los stacks nativos conservan el botón y gesto del sistema.

La envoltura web mantiene un aviso DEMO discreto por encima del contenido y recalcula las áreas seguras para la navegación inferior. La plantilla SPA es española, usa viewport-fit=cover, altura dinámica y foco visible de teclado. No se cambiaron datos, estados ni reglas de los módulos.

Pasaron 95 tests, lint, TypeScript, formato, build Next y exportaciones Expo web/iOS/Android. Se verificaron recorridos en Chromium y WebKit automatizados, 320/390/430 px, horizontal y tablet, scroll, hojas y teclado; además gestos táctiles simulados en Chromium. Falta aceptación física en Safari/iPhone y Chrome/Android, teclado real y VoiceOver/TalkBack. [Capturas](design/verification/2026-12-01-web-movil.jpg).

El artefacto de demo es `apps/mobile/dist/web`, independiente de Metro. Publicación HTTPS y QR público pendientes. El cierre comercial siguiente completa Quinchos y el contenido. Reinicio y persistencia de sesión siguen pendientes; este bloque de estabilización no los modificó.

## Cierre comercial de Quinchos y contenido — 1 de diciembre

Base local `d1eac39`; implementación en `12be037`, publicada junto con el cierre `6dbe867`. Quinchos permite elegir entre dos espacios de ejemplo y franjas de mediodía o noche, revisar y solicitar. Las solicitudes nuevas quedan pendientes, aparecen en Mis reservas y Agenda y pueden cancelarse. La franja se libera y el registro cancelado queda consultable. Hay ejemplos precargados aprobado y rechazado, sin panel de decisión. Las solicitudes pendientes/aprobadas del titular impiden superponer otras solicitudes en la demo; no se generan créditos ni movimientos de pádel.

Inicio y Club abren Quinchos en sus stacks existentes. Las solicitudes nocturnas terminan al día siguiente; Agenda identifica la continuidad y se actualiza al cancelar. Las capacidades, franjas, anticipación, aprobación y condiciones comerciales son ejemplos o decisiones pendientes del club.

El catálogo central reúne cinco noticias fechadas, cinco beneficios de comercios de fantasía, tres eventos públicos con detalle y un buffet ilustrativo con horarios, menú, servicios y contacto no accionable. Las noticias reemplazan los textos de desarrollo del sistema. Los eventos públicos no se incorporan automáticamente a la Agenda personal. Los recursos gráficos reutilizan el sistema visual aprobado, sin imágenes ni logos de terceros.

Cuenta corriente muestra dos cuotas pagadas, una próxima y otra vencida, movimientos de cargos/pagos y comprobantes ilustrativos. Un pago simulado cambia únicamente la cuota elegida, recalcula el saldo y agrega un movimiento y un comprobante una sola vez. El saldo inicial de ejemplo es $116.000 (incluye $58.000 vencidos y $58.000 próximos); simular el pago vencido deja $58.000. Los comprobantes indican SIN VALIDEZ FISCAL y no acreditan pagos reales.

Gimnasio inicia con dos registros de ejemplo vinculados a la rutina del titular. La frecuencia se corrigió a dos días por semana, coherente con Día A y Día B. Los registros de familiares siguen separados. No se agregaron estadísticas del jugador.

El estado sigue en memoria durante la sesión; recargar lo reinicia. No hay proveedores de pago, autenticación productiva, aprobación administrativa ni conexión Supabase. Los modelos y mutaciones nuevas están expresamente identificados como demo. Se preservó la estabilización de navegación web del bloque anterior.

Validación: 115 tests (55 compartidos y 60 móviles), formato, lint y TypeScript; exportaciones web/iOS/Android y build Next. Recorridos completos en Chromium y WebKit automatizados, incluidas regresiones de Pádel, actividades y gimnasio, con revisión responsive 320/390/430/768 px y horizontal. Falta aceptación en dispositivos físicos. [Guía de la demo](demo-commercial.md) · [Capturas](design/verification/2026-12-01-demo-comercial.jpg) · [Verificaciones](verification.md).

## Fixture de Rugby y Hockey

La pantalla única `/fixture` muestra jornadas completas, sin elegir divisiones ni abrir hojas. Rugby reúne Plantel Superior (7 divisiones), Juveniles (10 equipos demo, incluidos A/B/C) e Infantiles (11 categorías). Hockey permite elegir Línea A–D u Otras categorías; cada selección presenta todas sus categorías juntas. El segmentado de actividades se reutiliza para Rugby/Hockey y Próxima fecha/Resultados. Las flechas recorren jornadas dentro de la pantalla.

El catálogo de `packages/shared/src/demo-fixture.ts` centraliza deportes, grupos, líneas, divisiones, equipos, jornadas, sedes y resultados. Los partidos viven en `MemberExperience.matches` y abastecen también a Inicio. La Primera de Rugby y la Primera de Línea A de Hockey son las destacadas de esta demo, configurables mediante `featuredDivisionId`. Las líneas A/B/C/D tienen 7/7/6/5 categorías de ejemplo para demostrar una configuración flexible, no la estructura oficial del club.

Las filas compactas conservan rival, horario, localía y sede por encuentro. Una jornada puede abarcar varios días y lugares. Se agrupa por fecha y se respeta el orden configurado de divisiones y equipos. Hay dos jornadas futuras publicadas y una sin programa para mostrar el estado vacío; los grupos competitivos incluyen dos jornadas previas con marcadores Pucará/rival. Rugby infantil excluye resultados tanto en el selector como en la consulta compartida.

La ruta pertenece al stack principal y vuelve a Inicio o Club según el origen. Los enlaces anteriores con `division` siguen resolviendo el grupo o línea, pero muestran su jornada completa. Los partidos públicos no se agregan a Agenda personal. No se modificaron Pádel ni PostgreSQL. No se recibieron las nuevas imágenes de publicaciones mencionadas en el pedido: se conservaron la referencia 14 y los componentes del handoff, aplicando la composición funcional solicitada.

La revisión en Chromium cubre selectores, resultados, jornadas con equipos múltiples, sedes y días diferentes, estado vacío, regreso al origen y anchos 320/390/430/768 px. Falta aceptación física en iPhone, Android y Safari. [Evidencia visual](design/verification/2026-11-27-fixture-jornadas.jpg) y [verificaciones](verification.md).

## Gimnasio y actividades — 27 de noviembre

Se implementaron las referencias 11, 11b y 12 del handoff. Gimnasio muestra una rutina semanal del titular con dos entrenamientos, pesos anteriores, series, repeticiones, registro de cargas, finalización e historial. El entrenamiento en curso se recupera al volver a navegar. Los familiares sin asignación muestran el estado vacío. Yoga y Funcional permiten inscripción y baja por perfil autorizado en la demo, ajustan cupos y proyectan sus clases en Agenda. La baja conserva las clases pasadas. Una reinscripción conserva su historial y evita duplicar clases.

El estado vive en el proveedor compartido de la sesión. La rutina es un ejemplo tipado; el gimnasio libre queda fuera de Agenda. La asignación administrativa y la persistencia quedan para un bloque posterior. Las actividades cuentan con ocho clases de ejemplo, dos por semana, desde la fecha de la sesión. [Comparación visual](design/verification/2026-11-27-gimnasio-actividades.jpg).

## Cierre comercial de Gimnasio y actividades

El registro de series permite revelar Eliminar con un deslizamiento horizontal, o usar el menú accesible de cada serie. Deshacer restaura la última eliminación con sus cargas y su estado. Registrar pesos es una preferencia por entrenamiento que conserva los valores al apagarse. Marcar todas como hechas actualiza el progreso sin registrar las sugerencias como cargas o repeticiones realizadas. Finalizar permanece separado. Las filas sin valores confirmados muestran un guion en el registro. La rutina prescrita conserva sus ejercicios, series y repeticiones.

Se retiraron el gráfico de progreso y el volumen de la vista del jugador. La demo incluye las dependencias de navegador compatibles con Expo y genera un artefacto web real en `apps/mobile/dist/web`. Los recorridos de Gimnasio y las inscripciones se probaron en Chromium. La adaptación de la barra web se completó en el bloque de estabilización del 1 de diciembre. Safari y los gestos físicos de iOS siguen pendientes de revisión.

## Antecedente del 20 de noviembre — revisión táctil y Agenda semanal

Inicio y Club exponen **Ver turnos de pádel** en el primer bloque de Reservas. En Mis reservas, **Ver disponibilidad de pádel** abre la misma pantalla. Una selección muestra el resumen del horario y vuelve a la fecha elegida al cerrarlo. El directorio de Club mantiene sus cuatro grupos.

Se corrigió la pérdida de estilos de Pressable al componer enlaces con Expo Router. Fondo, borde y respuesta al toque se aplican en la superficie nativa. Las cinco pestañas usan insets nativos explícitos. Mi agenda presenta una semana de lunes a domingo, días marcados y los compromisos del día seleccionado. Hoy y los controles de semana actúan sobre el calendario del club. Los datos del socio y las operaciones permitidas conservan el alcance demo.

Las pruebas automatizadas cubren los recorridos, estados y contraste. La aceptación en iPhone de esta revisión está pendiente. [Navegación](navigation.md) · [Sistema visual](design-system.md) · [Verificaciones](verification.md).

## Bloque anterior — disponibilidad de pádel

A partir de `605b0c1`, Inicio y Club abren el mismo módulo de consulta. El demo ofrece cuatro fechas desde mañana en el calendario del club. La segunda permite revisar el estado vacío. Al tocar un horario se abre un resumen descartable con cancha, fecha, inicio, fin, duración y precio del turno. La selección no escribe en Agenda, reservas ni créditos.

El lector de disponibilidad recibe club e intervalo. Sus filas conservan las cuatro columnas de la RPC. Los nombres de cancha se resuelven con un catálogo separado. Las fechas y precios de los ejemplos son datos de presentación. Las cuatro fechas son una decisión de esta demo, independiente de las reglas de anticipación del club. [Contrato y conexión pendiente](database.md).

## Hito 2 — fundamentos del backend

Ya hay tres migraciones SQL versionadas, configuración local de Supabase y seed sintético de dos clubes. PostgreSQL separa usuarios, socios, responsables y roles por ámbito. Aplica RLS y permite consultar disponibilidad y reservar, modificar o cancelar con créditos de turno. La elegibilidad de una cancelación requiere aprobación administrativa para esa versión de la reserva. El flujo está disponible en SQL, pendiente de conexión al cliente.

En Windows se aplicaron migraciones y seed y se probaron autorización, integridad y concurrencia sobre PostgreSQL nativo. El CLI de Supabase está disponible. El arranque del stack completo quedó bloqueado por falta de Docker o Podman. La guía local incluye inicio, parada, reinicio, reconstrucción y ambos recorridos de prueba. [Guía](../supabase/README.md) · [Modelo](database.md) · [Verificaciones](verification.md).

## Para retomar

1. Validar Quinchos (solicitar → Mis reservas → Agenda → cancelar), cuotas (simular pago → movimiento → comprobante) y los nuevos detalles en Safari/iPhone y Chrome/Android físicos. Revisar teclado, texto ampliado y lectores de pantalla. Validar persistencia/reinicio en esos dispositivos y preparar hosting HTTPS para el QR público. Probar Fixture en iPhone: grupo/línea → jornada completa → Resultados → jornada anterior/siguiente → regreso. Confirmar con el club las categorías por línea y entregar las referencias deportivas. Probar en iPhone Gimnasio → eliminar → Deshacer → apagar/encender Registrar pesos → marcar todas → desmarcar una → finalizar. Aceptar la estabilización web en iPhone y Android físicos y completar el despliegue HTTPS antes del QR público. Probar Yoga/Funcional para el titular y un menor, inscripción → Agenda → baja. Revisar teclado, VoiceOver, texto ampliado y gesto de regreso. Probar Perfil de Sofía → Ver carnet / Ver agenda y Pádel → Ver en Agenda. En otro equipo con contenedores, arrancar Supabase con PostgreSQL 17 y correr la batería sobre la base ficticia.
2. Validar la API con sesiones Auth reales de ambos clubes, incluidos vínculos revocados. Implementar el lector autenticado de disponibilidad para esta pantalla y verificar los rangos de fechas con turnos publicados en esa base.
3. Acordar con el club verificación del padrón, permisos de menores, cancelación y reintegros. El pago real requiere además proveedor, retención y conciliación. Gimnasio con asignación de rutinas y registro de cargas sigue entre las prioridades deportivas tempranas.

Para retomar la app desde la raíz, usar `pnpm dev:mobile` y escanear el nuevo QR con Expo Go. La app demo puede revisarse en forma independiente del backend. La capacidad para 300 usuarios concurrentes y el rendimiento móvil siguen pendientes de medición.
