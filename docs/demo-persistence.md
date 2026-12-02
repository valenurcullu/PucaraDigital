# Persistencia de la demo

Desde el 2 de diciembre de 2026, la app Expo web conserva los cambios en localStorage. Expo Go mantiene estado en memoria. No hay almacenamiento remoto, autenticación ni nuevas dependencias.

## Contrato

Clave única `pucara.digital.demo`, documento `{ version: 1, day, commands }`. Sólo se guardan operaciones aceptadas: reservar/modificar/cancelar Pádel y créditos, solicitar/cancelar Quinchos, inscribir/bajar actividades por perfil, registrar/finalizar gimnasio y pagos simulados de cuotas. No se almacenan identidades, noticias, beneficios, rutinas prescritas, fixture, claves ni catálogos. No existe wellness demo. Preferencias de notificación, filtros y formularios sin confirmar quedan fuera.

`packages/shared/src/demo-journal.ts` valida el documento y cada comando mediante Zod existente. Rechaza propiedades desconocidas, perfiles ajenos al catálogo ficticio, tipos/fechas inválidos y estructuras incompatibles. La reproducción debe aceptar todas las operaciones; si alguna falla, se descarta el documento completo. La validación es de formato/demo, no autorización ni seguridad productiva.

`features/experience/demo-persistence.ts` recompone el seed de la fecha guardada y utiliza las funciones demo existentes. Así no se duplican cálculos de cupos, créditos o saldo. La fecha base se conserva incluso si se vuelve otro día; Reiniciar demo la renueva. **Cambios en identificadores del seed o semántica de comandos requieren aumentar la versión**, con recuperación de ejemplos iniciales; no hay migraciones entre versiones todavía.

El límite preventivo es 10.000 comandos y 2 millones de caracteres. No es un almacenamiento histórico productivo. Al llegar al límite de comandos se rechaza una nueva operación; reiniciar permite volver a explorar.

## Ciclo de vida y fallos

- El servidor y el primer render presentan carga; localStorage se consulta después del montaje, antes de mostrar los datos listos. No se escribe durante la hidratación.
- Un cambio válido actualiza inmediatamente el estado compartido y guarda el documento. Un intento rechazado no se registra.
- Un documento corrupto/incompatible se retira sólo de esa clave y se recupera el seed. Cuenta lo informa discretamente.
- Si leer o escribir falla, la app continúa en memoria y Cuenta indica que los cambios duran esa sesión. Una escritura posterior exitosa puede guardar el documento completo. No se promete persistencia en navegación privada ni frente a limpieza/expulsión del almacenamiento.
- Reiniciar demo pide confirmación, elimina sólo esa clave y repone reservas, crédito, inscripciones, gimnasio y cuenta. Remonta las vistas para descartar hojas y borradores antiguos. Si eliminar falla, no cambia el estado ni informa éxito.
- La variante `demo-storage.web.ts` difiere el acceso al navegador. `demo-storage.ts` no usa almacenamiento nativo. El reinicio también funciona en memoria en Expo Go.

## Aislamiento y límites

El almacenamiento pertenece al origen y perfil del navegador. Distintos contextos/perfiles comienzan independientes; las pestañas del mismo origen/perfil usan la misma clave. No hay sincronización entre pestañas abiertas: se recomienda una sola pestaña durante la presentación (la última escritura prevalece). Cambiar entre HTTP/HTTPS, hostname o puerto crea otro ámbito de almacenamiento.

No se guardan datos personales reales ni se realizan solicitudes de operaciones remotas. localStorage puede alterarse desde el navegador y **no debe usarse para permisos, créditos, pagos o reservas de producción**. Los datos de esta demo son ficticios. Para la presentación pública faltan validación física y hosting HTTPS con fallback SPA.

## Prueba manual

En el mismo navegador, crear una reserva de Pádel, cancelar una elegible, solicitar un quincho, inscribir un familiar, registrar/finalizar un entrenamiento y simular una cuota. Recargar después de cada operación y comprobar sus detalles y Agenda. Abrir otro perfil/contexto y verificar ejemplos intactos. En Cuenta, descartar primero la confirmación y luego confirmar Reiniciar demo: comprobar todos los ejemplos y recargar. Los enlaces a registros eliminados deben mostrar su estado no encontrado.

Pruebas automatizadas y límites por plataforma: [verification.md](verification.md).
