# Demo comercial de Pucará Digital

Los datos son ficticios y las operaciones sólo afectan la memoria del navegador o Expo Go. Una recarga restaura los ejemplos. La demo no usa Supabase ni proveedores de pago.

## Recorrido sugerido

1. **Quinchos:** entrar desde Inicio o Club, elegir un día, espacio y franja. Revisar y solicitar. La solicitud queda Pendiente de aprobación. Consultarla en Mis reservas, abrir Agenda y cancelar desde su detalle. La franja vuelve a estar disponible. También se pueden consultar ejemplos Aprobada y Rechazada.
2. **Cuenta:** abrir Cuenta corriente y una cuota vencida. Simular el pago y consultar el comprobante ilustrativo. Volver a Cuenta corriente: el saldo y los movimientos reflejan el cambio. No se solicita ningún dato bancario.
3. **Noticias:** abrir las cinco publicaciones, con fecha, categoría y cuerpo completo. La publicación social enlaza al mismo evento que figura en Eventos.
4. **Beneficios:** consultar cinco comercios de fantasía y abrir condiciones y vigencia. No representan convenios ni pueden canjearse.
5. **Eventos y Buffet:** consultar eventos públicos y el menú ilustrativo. Los eventos públicos no se suman a Agenda y no hay pedidos.
6. **Gimnasio:** consultar los dos registros iniciales, comenzar Día A/B y completar una nueva sesión. El historial pertenece al titular. Los familiares sin rutina conservan su estado vacío válido.
7. **Regresiones:** recorrer las cinco pestañas, Pádel, inscripciones y Agenda familiar; su estado permanece compartido dentro de la sesión.

## Ejemplos centralizados

| Contenido                                         | Fuente                                        |
| ------------------------------------------------- | --------------------------------------------- |
| Quinchos, franjas y operaciones locales           | packages/shared/src/demo-quinchos.ts          |
| Noticias, beneficios, eventos y buffet            | packages/shared/src/demo-community.ts         |
| Cuotas, movimientos, comprobantes y pago simulado | packages/shared/src/demo-account.ts           |
| Rutina e historial inicial                        | packages/shared/src/demo-sports.ts            |
| Identidades, reservas iniciales y composición     | packages/shared/src/demo-member-experience.ts |

Las nuevas pantallas reutilizan los componentes y tokens del handoff de Claude. Los detalles de beneficios, eventos, cuotas y comprobantes usan la ruta compartida `/detalles/[kind]/[id]`. Las reservas conservan `/reservas/[id]`; Pádel mantiene su gestión dentro de la hoja.

## Reglas de esta demostración

- Dos quinchos, capacidades y franjas de ejemplo. No constituyen condiciones comerciales aprobadas.
- Las solicitudes pendientes/aprobadas del titular no se superponen. Una rechazada o cancelada no ocupa la franja. La franja nocturna cruza medianoche.
- Solicitar crea Pendiente y cancelar conserva el registro como Cancelada. Los ejemplos aprobados/rechazados están precargados; no existe un panel de decisión.
- Quinchos no modifica créditos, precios ni pagos de Pádel.
- El saldo incluye todas las cuotas sin pagar, también las futuras. Los movimientos concilian cargos menos pagos. El saldo inicial ficticio es $116.000; pagar de modo simulado la cuota vencida reduce ese saldo a $58.000.
- Cada cuota puede tener un solo pago y comprobante ilustrativo en la sesión. No hay transacciones, comprobantes fiscales, CUIT, datos bancarios ni recibos válidos.
- El historial inicial de gimnasio contiene sesiones terminadas de Día A y Día B, con ejercicios y cargas coherentes con la rutina asignada. Frecuencia: dos días por semana.

## Límites y publicación

Las tres identidades son ficticias. Los ámbitos familiares sólo sirven a la presentación; no son una autorización de producción. Las operaciones críticas reales deberán implementarse y probarse en el backend correspondiente.

Persistencia local y reinicio explícito de la demo siguen pendientes de decisión. Los enlaces a registros creados durante la sesión dejan de resolverlos al recargar; los datos de ejemplo precargados vuelven a estar disponibles. Las páginas conservan controles de regreso y acceso a sus listados.

La exportación estática de Expo en `apps/mobile/dist/web` es independiente de Metro. Para la demo pública faltan hosting HTTPS con fallback SPA, validación física y QR a la URL final. No se publicó en este bloque.
