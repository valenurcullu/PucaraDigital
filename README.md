# Pucará Digital

Plataforma del Club Pucará, desarrollada por Suplio. Monorepo oficial: https://github.com/valenurcullu/PucaraDigital.

## Estado

Inicio, Club, la barra de cinco pestañas y Pádel implementan el diseño aprobado en `30160b0`. Desde **Reservar pádel** se eligen día y horario en la única cancha del club. La app permite ensayar pago, crédito, modificación y cancelación. Desde Mis reservas, **Modificar** permite elegir y confirmar otro turno dentro de la misma hoja. Los cambios actualizan Mis reservas y Agenda. En navegador se conservan al recargar hasta usar Reiniciar demo; Expo Go sigue usando memoria. El diseño y el alcance por plataforma están en el [sistema visual](docs/design-system.md).

Agenda 1f, Carnet y Cuenta comparten los perfiles ficticios de Martín, Sofía y Tomás. Desde el perfil de un menor se puede abrir su agenda o presentar su carnet de ejemplo. Cuenta reúne cuotas, movimientos de pago, becas y preferencias de esta sesión. Los QR contienen únicamente texto demo.

Gimnasio permite seguir una rutina asignada, registrar series con pesos opcionales, eliminar con Deshacer y consultar el historial por persona. Yoga y Funcional permiten inscribirse o cancelar con actualización de cupos y Agenda. Los registros se conservan al recargar en web; los formularios sin confirmar no se guardan.

El fixture deportivo reúne Rugby y Hockey en una sola pantalla: elegir grupo o línea muestra todas sus divisiones/equipos juntos. Próxima fecha/Resultados y las flechas permiten recorrer jornadas completas, agrupadas por día. Inicio destaca las Primeras desde la misma lista de partidos. Las sedes pertenecen a cada encuentro y los resultados infantiles de Rugby quedan excluidos. El catálogo y los marcadores son ficticios.

Quinchos tiene solicitud y cancelación demo con estado compartido en Mis reservas y Agenda, más ejemplos aprobados/rechazados. La demo incluye cinco noticias, cinco beneficios de fantasía, tres eventos, buffet ilustrativo, historial inicial de gimnasio y cuenta corriente con cuotas, movimientos y comprobantes sin validez fiscal. Los pagos de cuotas son simulaciones explícitas. [Guía de presentación](docs/demo-commercial.md).

El backend de desarrollo conserva identidad, autorización y comandos de pádel en PostgreSQL. La app móvil usa datos ficticios. [Guía del backend local](supabase/README.md).

Para retomar el trabajo, leer [AGENTS.md](AGENTS.md) (Codex), [CLAUDE.md](CLAUDE.md) y [estado actual](docs/current-status.md). Ver [roadmap](docs/roadmap.md) y [verificaciones](docs/verification.md).

## Publicación de la demo

La configuración de Netlify está en `netlify.toml` y apunta exclusivamente a `apps/mobile/dist/web`. La exportación incluye el fallback SPA para rutas directas. El paquete local `dist/pucara-digital-demo-netlify.zip` permite subir los archivos ya construidos. [Guía de despliegue y estado del sitio](docs/deployment.md).

## Preparación de la demo de navegador

Expo incluye `react-native-web` 0.21.4 y `react-dom` 19.3.0 como dependencias de la app móvil. La exportación local se genera con `pnpm --filter @pucara/mobile exec expo export --platform web --output-dir dist/web`. Para las plataformas nativas, usar `pnpm --filter @pucara/mobile exec expo export --platform android --platform ios --output-dir dist/native`.

El artefacto web es una SPA y requiere que el hosting resuelva las rutas hacia `index.html`. La barra web ya utiliza la variante JS inferior de Expo Router, con iconos y áreas seguras. Antes del QR público faltan validación física en Safari/iPhone y Android, hosting HTTPS. La persistencia local y el reinicio con confirmación están implementados en Cuenta. La publicación queda pendiente.

## Requisitos

- Node.js 24 LTS (mínimo 24.3; desarrollo: 24.16.0).
- pnpm 12.17.0. Instalar con `npm install --global pnpm@12.17.0` o usar `npx --yes pnpm@12.17.0 <comando>`.
- Git y un checkout en disco local. No usar el checkout antiguo de la carpeta de red para desarrollo.
- Para probar en dispositivo: Expo Go compatible con el SDK 58 fijado o development build; Android Studio para emulador y macOS/Xcode para simulador iOS.

## Desarrollo local

Desde la raíz que contiene este archivo y `pnpm-workspace.yaml`:

```sh
pnpm install --frozen-lockfile
pnpm dev:web
pnpm dev:mobile
```

En PowerShell, usar `pnpm.cmd` si la política de ejecución bloquea el lanzador `pnpm.ps1`. No hace falta cambiar esa política ni usar Git Bash.

Al ejecutar pnpm dev:mobile, escanear el QR de Metro desde Expo Go compatible, con teléfono y PC en la misma red. La app abre Inicio; probar las cinco pestañas y los detalles. Para Android emulado usar a; para simulador iOS usar i desde macOS. Windows no ejecuta el simulador iOS. No se necesita Supabase para esta demostración. Si el cliente instalado no soporta el SDK fijado, preparar un development build compatible en un bloque específico.

Ejecutar las aplicaciones en terminales separadas. Web: http://localhost:3000. El demo no necesita variables de entorno. Los archivos `.env.example` documentan su selector público.

## Demo en navegador móvil

Exportar con `pnpm --filter @pucara/mobile exec expo export --platform web --output-dir dist/web`. Publicar el contenido de `apps/mobile/dist/web` desde la raíz de un hosting HTTPS con fallback SPA a index.html. Es la misma experiencia de socios, con barra inferior e iconos compatibles con navegador; el build Next es otra aplicación. No necesita Metro ni Supabase. Las interacciones siguen siendo ficticias; las operaciones se guardan sólo en el navegador del visitante. Cuenta → Reiniciar demo recupera los ejemplos iniciales. El despliegue y QR público quedan pendientes.

La persistencia usa una única clave local, validada y versionada, sin almacenar catálogos o identidades. [Contrato y límites](docs/demo-persistence.md).

## Calidad

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @pucara/mobile exec expo install --check
pnpm --filter @pucara/mobile export
```

`pnpm format` aplica Prettier. `build` compila la web; `export` genera bundles Android/iOS, sin producir binarios de tiendas ni sustituir pruebas en dispositivos. El registro de verificaciones diferencia resultados locales de CI remota.

## Organización

- `apps/mobile`: Expo Router, React Native, iOS y Android.
- `apps/web`: Next.js App Router, React, Tailwind; panel administrativo futuro.
- `packages/shared`: contratos, roles, selectores, fixtures tipados y lectores demo; integridad de pádel en PostgreSQL.
- `packages/design-tokens`: colores, escalas y movimiento compartidos.
- `packages/config`: configuración TypeScript.
- `supabase`: configuración del CLI, migraciones, seed sintético y pruebas SQL y concurrentes.
- `docs`: arquitectura, producto, propuestas, decisiones y evidencias.

Los datos demo son ficticios. Reservas, inscripciones, entrenamientos y pagos simulados se guardan localmente en web; no son operaciones reales. La fecha base se conserva para recuperar la misma demostración y se renueva al reiniciar. El Carnet contiene un QR ilustrativo sin validez de acceso. Seleccionar modo real produce un error explícito hasta implementar su adaptador. La P tipográfica es un placeholder, no el escudo oficial.

## Paquetes compartidos y entorno anterior

Los workspaces locales se enlazan directamente: los cambios en contratos y tokens ya no requieren `typecheck` para copiar fuentes a las apps. Ejecutar los controles de calidad igualmente; reinstalar al cambiar manifests o dependencias.

Se mantiene `nodeLinker: hoisted` por compatibilidad con las herramientas nativas. Se retiraron los ajustes exclusivos de SMB, sin actualizar dependencias ([ADR-015 y ADR-016](docs/decisions.md)).

`scripts/windows-network.cmd` se conserva como referencia histórica. No es el ejecutor del clon local ni garantiza compatibilidad con SMB después de retirar la inyección de paquetes. El checkout de red queda fuera de esta sesión.

Ver [arquitectura](docs/architecture.md), [alcance](docs/product-requirements.md), [navegación](docs/navigation.md) y [diseño](docs/design-system.md).
