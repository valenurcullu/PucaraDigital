# Publicación de la demo Expo Web

La demo de socios se exporta desde `apps/mobile`. El build de Next.js en `apps/web` pertenece al panel futuro y no es el artefacto a publicar.

## Estado al 4 de diciembre de 2026

La CLI 27.23.0 creó un proyecto independiente mediante despliegue anónimo, sin iniciar sesión ni cambiar sitios existentes:

- URL devuelta por Netlify, comprobada con HTTPS: https://capable-empanada-8e6099.netlify.app.
- Site ID: `cb2f3040-918f-426f-a4a4-c2cbeb1feb1c`.
- Deploy ID: `6b12e77391282b2864fbec43`.
- Primer acceso: HTTP 401 por protección temporal. Luego la raíz respondió HTTPS 200 y cargó Expo sin contraseña, pero **/agenda y /club/padel devolvieron 404 al recargar/entrar directamente**. No está validado como demo pública utilizable.
- Reclamación en la cuenta Netlify: pendiente de confirmación personal del titular. Se abrió el enlace privado en Chrome; no se versionó ese enlace ni la contraseña. No se detectó una sesión CLI autenticada.
- Falta desplegar el ZIP desde la cuenta o mediante CLI autenticada sobre el mismo proyecto, comprobar recargas HTTPS y generar el QR definitivo. No distribuir este sitio como demo terminada.

La documentación oficial limita la reclamación anónima a una hora. Si vence o el sitio deja de responder, subir el ZIP a un proyecto nuevo administrado. Si se reclama correctamente, conservar el mismo proyecto/subdominio y conectar el repositorio desde su configuración si se desean despliegues automáticos; no crear otro sitio por accidente.

La exportación local pasó 135 tests y la revisión en Chromium y WebKit descrita en [verificaciones](verification.md). La prueba pública en ambos motores detectó el fallo de rutas 404; no se da por aprobada.

### Bloqueo concreto del despliegue anónimo

La CLI Netlify 27.23.0 excluye _redirects/_headers del listado de archivos con getDeployFilesFilter. El modo autenticado procesa su configuración separadamente, pero anonymousDeploy reutiliza ese filtro y sólo envía los archivos: el despliegue anónimo observado no aplicó la regla SPA. Se comprobó en su código instalado y mediante las respuestas 404 reales. **No repetir --allow-anonymous para publicar esta SPA.** No es un fallo de Expo ni de la persistencia.

Para terminar sin modificar la app: reclamar el sitio en la ventana de Chrome, abrir **ese proyecto → Deploys** y cargar allí el ZIP preparado (o la carpeta dist/web completa). La carga manual desde Netlify procesa el _redirects incluido. Alternativamente, iniciar sesión personalmente en Netlify CLI y volver a desplegar sobre el Site ID existente con el comando normal, sin --allow-anonymous. Verificar el resultado real antes del QR; no asumir que ya se corrigió por subir archivos.

## Configuración de Netlify

`netlify.toml` en la raíz fija:

| Campo       | Valor                                                                                |
| ----------- | ------------------------------------------------------------------------------------ |
| Base        | Raíz del repositorio (`.`)                                                           |
| Build       | `pnpm --filter @pucara/mobile exec expo export --platform web --output-dir dist/web` |
| Publish     | `apps/mobile/dist/web`                                                               |
| Node        | `24.16.0`, consistente con `.node-version`                                           |
| pnpm        | `12.17.0`, mediante `packageManager` del package.json raíz                           |
| Instalación | `PNPM_FLAGS=--frozen-lockfile`                                                       |
| Modo        | `EXPO_PUBLIC_DATA_MODE=demo` (público, no secreto)                                   |

El archivo `apps/mobile/public/_redirects` se copia al artefacto con la regla `/* /index.html 200`. Es una reescritura SPA sin forzar: las rutas directas y recargas reciben index.html, mientras los archivos JS, fuentes e imágenes existentes conservan su contenido. No hay funciones, proxies ni servicios de backend.

No ejecutar `pnpm build` para generar esta demo: ese script construye Next.js. No seleccionar el preset Next.js ni publicar `apps/web/.next`. No cambiar dominios o configuraciones de otros proyectos.

## Exportar y revisar localmente

Desde la raíz:

```sh
pnpm install --frozen-lockfile
pnpm --filter @pucara/mobile exec expo export --platform web --output-dir dist/web
```

Servir `apps/mobile/dist/web` con un servidor estático que preserve archivos y resuelva rutas inexistentes hacia index.html. No requiere Metro ni Supabase. La exportación incorpora fuentes, iconos e imágenes locales; no utiliza CDN de terceros.

La entrega local incluye `dist/pucara-digital-demo-netlify.zip`, generado con **el contenido** de dist/web: index.html y _redirects están en la raíz del ZIP, no dentro de otra carpeta. El ZIP y los archivos generados quedan ignorados por Git. Para regenerarlo en PowerShell:

```powershell
New-Item -ItemType Directory -Path dist -Force | Out-Null
Compress-Archive -Path 'apps/mobile/dist/web/*' -DestinationPath 'dist/pucara-digital-demo-netlify.zip' -Force
```

## Publicación administrada desde GitHub

1. Iniciar sesión personalmente en [Netlify](https://app.netlify.com/). Crear **un proyecto nuevo** para Pucará Digital, independiente de Suplio.
2. Importar `valenurcullu/PucaraDigital`, rama `main`. Si Netlify solicita acceso a GitHub, autorizar sólo el repositorio necesario.
3. Seleccionar configuración manual/Other. Mantener la base en raíz y los valores de netlify.toml; no elegir apps/web. El campo Package directory puede quedar vacío con esta configuración raíz.
4. Revisar que el comando de build exporte Expo, que Publish sea apps/mobile/dist/web y que no se agreguen adaptadores Next, funciones o integraciones.
5. Publicar, copiar la URL HTTPS real devuelta por Netlify y completar la validación pública de abajo. Para acceso desde cualquier celular, comprobar sin sesión/incógnito que no haya protección de acceso del equipo.
6. El subdominio de Netlify alcanza para la demo. No configurar el dominio principal de Suplio.

Netlify instala dependencias y construye en su infraestructura al enlazar GitHub. Ese build remoto debe comprobarse por separado; la exportación local no acredita que haya pasado.

## Publicación manual del artefacto

Desde [Netlify Drop](https://app.netlify.com/drop), iniciar sesión en la cuenta/equipo correcto y arrastrar el ZIP o la carpeta apps/mobile/dist/web. Subir exclusivamente el artefacto exportado. Una carga manual de archivos precompilados no necesita ejecutar el build.

La CLI también permite un despliegue anónimo, reclamable durante una hora (probado aquí, pero **no apto para el cierre de esta SPA por el fallo de redirects anterior**): `netlify deploy --allow-anonymous --dir <ruta-absoluta-a-dist/web> --no-build --prod --json`. Usar un directorio temporal sin vínculo a sitios existentes. No reutilizar IDs de otros proyectos. **No tratar un proyecto sin reclamar como hosting comercial definitivo.** El enlace de reclamación es privado: abrirlo personalmente, iniciar sesión y conservar el sitio en la cuenta elegida; no versionarlo ni publicarlo junto al QR. Si vence, usar un proyecto administrado y desplegar el ZIP.

La carga manual/anónima no enlaza GitHub automáticamente: los pushes no actualizan la web hasta configurar el despliegue continuo o volver a cargar un artefacto.

## Validación pública y QR

Antes de distribuir:

- Abrir la URL HTTPS real sin sesión. Verificar Inicio, las cinco pestañas y el aviso DEMO.
- Entrar directamente y recargar /club/padel, /club/quinchos, /agenda, /cuenta/cuenta-corriente, /modulos/beneficios y /club/gimnasio.
- Comprobar fuentes, iconos, imágenes, scroll, barra inferior y hojas en Safari/iPhone y Chrome/Android físicos. La automatización en WebKit/Chromium de escritorio no sustituye estas pruebas.
- Reservar Pádel → recargar → cancelar y comprobar crédito; solicitar Quincho y ver Agenda; inscribir un familiar; registrar y finalizar gimnasio; simular una cuota y abrir comprobante; reiniciar demo. Probar otro contexto independiente.
- Comparar dominio/origen: localStorage de LAN/localhost no se comparte con HTTPS público. Expo Go sigue en memoria. No son operaciones reales.
- Generar el QR web definitivo únicamente después de verificar la URL y conservar el proyecto en una cuenta. El QR debe apuntar a la raíz HTTPS; no a exp:// ni a una dirección LAN.

No hay secretos, padrón real, backend o pagos operativos en esta demo. El almacenamiento local no concede permisos ni constituye persistencia de producción.

## Fuentes de configuración

- [Netlify: dependencias y pnpm](https://docs.netlify.com/build/configure-builds/manage-dependencies/).
- [Netlify: monorepos y directorios](https://docs.netlify.com/build/configure-builds/monorepos/).
- [Netlify: reescritura SPA y archivos existentes](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).
- [Netlify: despliegue manual y anónimo](https://docs.netlify.com/deploy/create-deploys/).
