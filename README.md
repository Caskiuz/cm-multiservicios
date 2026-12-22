# CM Multiservicios

Sitio web cinematográfico para **CM Multiservicios**: una home de scrollytelling
con 3D real, secuencias de transformación controladas por scroll y HUD editorial,
más páginas de servicios, empresa, trabajos, contacto y privacidad.

El proyecto está pensado para desplegarse en **Vercel** como una sola aplicación
Next.js: frontend, páginas estáticas y endpoint de cotización en el mismo lugar.

## Stack

- Next.js 16 (App Router), React 19, TypeScript estricto.
- Tailwind CSS 4 como capa base de estilos; el sistema visual vive en
  `src/app/globals.css`.
- GSAP + ScrollTrigger para coreografía; Lenis para scroll suave en punteros finos.
- Three.js para el hero del emblema CM, la escena 3D de obra y el gancho final.
- Canvas 2D + frames AVIF/WebP pre-decodificados para la secuencia interior con
  scroll (la transformación exterior ya es una escena WebGL en tiempo real).
- Resend + Zod para el formulario de cotización.
- Vitest no está incluido; las pruebas de comportamiento y accesibilidad están en
  Playwright (`tests/e2e`).

## Desarrollo

Requiere Node 22 o superior y pnpm.

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. En Windows, si accedes por `127.0.0.1` en lugar de
`localhost`, el HMR de Next puede bloquearse; por eso `allowedDevOrigins` incluye
ambas direcciones en `next.config.ts`.

Comandos útiles:

```bash
pnpm lint
pnpm typecheck
pnpm check:assets
pnpm build
pnpm start
pnpm verify
```

Pruebas de navegador:

```bash
# Windows con Microsoft Edge instalado
$env:PLAYWRIGHT_CHANNEL='msedge'; pnpm test:e2e

# Linux / CI
pnpm exec playwright install chromium
pnpm test:e2e
```

## Contenido

Todo el contenido editable está tipado en `src/content`:

- `site.ts`: marca, navegación, contacto, motivos, proceso y datos de vehículos.
- `services.ts`: fichas completas de los cuatro servicios.
- `projects.ts`: galería de visualizaciones y filtros.
- `sequences.ts`: textos, fases y posters de las dos secuencias.

No hay CMS: los cambios de copy se hacen en esos archivos y se versionan con el
código. Las imágenes de la galería y las secuencias están etiquetadas como
**visualizaciones**; no se presentan como obras ejecutadas.

## Escenas 3D

- **Hero**: emblema CM en planos, cubos y rejilla, con parallax y separación por
  scroll.
- **Obra**: escena procedural en tiempo real (sin GLB externo) con grúa de torre,
  estructura, cerramientos, cubierta, ventanas encendidas, paisajismo y una cámara
  que recorre la obra. Las etapas se construyen con geometría 3D, no con barridos
  de fotogramas.
- **Gancho**: viga, carro, cadena y gancho industrial en WebGL, con fallback SVG.
- **Interior**: conserva los frames fotográficos, pero los cambios de etapa usan
  una cámara con profundidad y un marco 3D. La escena 3D de obra es la
  transformación exterior principal.

Las escenas WebGL se importan dinámicamente cuando se acercan al viewport, pausan
su render fuera de pantalla y tienen fallback estático si falta WebGL o el usuario
prefiere movimiento reducido.

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena lo que corresponda.

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Origen canónico del sitio (metadatos, sitemap, JSON-LD). En Vercel se puede dejar sin definir si usas el dominio de producción del proyecto. |
| `NEXT_PUBLIC_WHATSAPP` | Número de WhatsApp (solo dígitos o formato internacional). Si está vacío, no se muestra el canal. |
| `NEXT_PUBLIC_PHONE` | Número visible en la interfaz y en el JSON-LD. Los enlaces de contacto usan WhatsApp. |
| `NEXT_PUBLIC_EMAIL` | Correo público. |
| `NEXT_PUBLIC_ADDRESS`, `NEXT_PUBLIC_SERVICE_AREA`, `NEXT_PUBLIC_HOURS` | Datos opcionales de empresa; se ocultan si están vacíos. |
| `RESEND_API_KEY` | Clave de API de Resend para el envío real de solicitudes. |
| `QUOTE_TO_EMAIL` | Correo que recibe las solicitudes. |
| `QUOTE_FROM_EMAIL` | Remitente verificado en Resend. |

Si falta la configuración de Resend, `POST /api/cotizacion` responde `503` con un
mensaje explícito. La interfaz nunca simula un envío correcto.

Mientras falten las variables de Resend, `/contacto` muestra el aviso visible y el
envío devuelve `503`. Si además no hay ningún canal público, la metadata marca el
sitio como `noindex`; en cuanto existe WhatsApp o correo público (o Resend
configurado), el sitio puede indexarse. El despliegue actual usa el
WhatsApp **655 36 01 18** (internacional `34655360118`) y **Soria** como zona de
servicio.

El número se muestra como contacto por WhatsApp en la cabecera, las bandas CTA, el
bloque naranja de la home, la página de contacto, el pie y el menú móvil. No hay
enlaces `tel:` en la interfaz: `NEXT_PUBLIC_WHATSAPP` alimenta los enlaces a
WhatsApp y `NEXT_PUBLIC_PHONE` se conserva para mostrar el número y para el
JSON-LD. Las furgonetas de la sección de empresa también llevan el logo y el
número rotulados.

### Flujo de cotización

`POST /api/cotizacion` valida nombre, servicio, mensaje, consentimiento y al menos
un canal de contacto; aplica límite de intentos por IP, honeypot y comprobación de
tiempo mínimo; y envía un correo de texto plano mediante Resend. No hay base de
datos ni almacenamiento de leads en el repositorio. El formulario está en
`/contacto` y admite preselección con `?servicio=pintura`, `?servicio=reparaciones`,
etc.

## Assets y secuencias

Los originales de marca, las placas generadas y los frames intermedios viven en
`assets-src/`, que no se versiona. Los assets publicados están en `public/`.

- Emblema limpio: `public/brand/emblem.png`; iconos de app en `src/app/icon.png` y
  `src/app/apple-icon.png`; imagen social `public/og.jpg`.
- Galería: `public/media/gallery/*.webp`.
- Furgonetas: `public/media/vans/van-01-livery.webp` y
  `public/media/vans/van-02-livery.webp`, rotuladas con el emblema, el nombre y el
  teléfono. Los recortes limpios quedan en `assets-src/vans/*-clean.webp`.
- Secuencias: `public/sequences/seq-a` y `public/sequences/seq-b`, con manifiesto,
  frames AVIF/WebP y posters. La home ya no solicita `seq-a`: esa transformación se
  renderiza en 3D. Sus frames pre-renderizados se conservan como archivo.

Para regenerar los frames de una secuencia:

```bash
python scripts/media/build_sequence_frames.py
python scripts/media/optimize_frames.py assets-src/sequences/seq-a/raw \
  --out public/sequences/seq-a --config config/motion/seq-a.json --poster-at 0.82
python scripts/media/optimize_frames.py assets-src/sequences/seq-b/raw \
  --out public/sequences/seq-b --config config/motion/seq-b.json --poster-at 0.82
pnpm check:assets
```

Para regenerar la rotulación de las furgonetas:

```bash
node scripts/media/render_van_livery.mjs
python scripts/media/apply_van_livery.py
```

El render de los vinilos usa Playwright para componer el emblema y las fuentes
locales; admite `VAN_PHONE` para cambiar el teléfono. La composición final sobre
las furgonetas se hace con Pillow y numpy.

Los scripts `optimize_frames.py` y `check_budget.py` son una adaptación de
[motion-site-kit](https://github.com/dimeloper/motion-site-kit) (MIT). El detalle
de procedencia, modelos y prompts está en [docs/ASSETS.md](docs/ASSETS.md).

El video de referencia de VIGA y las imágenes originales de marca no se distribuyen
con el sitio. Las imágenes generadas para la galería son visualizaciones editoriales
creadas para esta web.

## Despliegue en Vercel

1. Instalar la CLI local: `pnpm install` (ya incluye `vercel@69.7.0`).
2. Autenticarse: `pnpm exec vercel login` (o usar una sesión existente).
3. Enlazar: `pnpm exec vercel link`.
4. Cargar variables de entorno (`RESEND_API_KEY`, `QUOTE_TO_EMAIL`,
   `QUOTE_FROM_EMAIL`, canales públicos) con `pnpm exec vercel env add` o desde el
   panel del proyecto.
5. Conectar el repositorio de GitHub con `pnpm exec vercel git connect`.
6. Desplegar: `pnpm exec vercel --prod`.

Notas:

- La CLI se instala desde npm y no con el wrapper de `npx` porque ese wrapper
  intentó descargar un binario externo y falló por DNS en el entorno de desarrollo.
- El proyecto está pensado para el plan Hobby de Vercel; si el sitio se usa con
  fines comerciales conviene revisar los términos del plan o usar Vercel Pro.
- El formulario necesita las tres variables de Resend en Production. Sin ellas la
  web sigue funcionando con WhatsApp como canal directo, pero el envío de
  solicitudes queda en modo aviso.
- Si `vercel git connect` responde «You need to add a Login Connection to your
  GitHub account», añade GitHub en
  https://vercel.com/account/login-connections y repite el comando.

## Accesibilidad y movimiento

- `prefers-reduced-motion`, `saveData`, conexiones 2G y ventanas landscape de menos
  de 560 px de alto usan la versión estática: sin pinning, sin Lenis y sin frames
  animados. La obra y la secuencia muestran su póster y la lista completa de fases;
  el gancho usa su versión SVG.
- Sin JavaScript el contenido principal, la galería y las fases siguen en el HTML.
- El menú móvil, la galería y el lightbox usan `<dialog>` nativo con gestión de foco.
- Las pruebas `tests/e2e` cubren navegación, scroll de la escena 3D, menú, galería,
  formulario en cliente, 404, movimiento reducido y una auditoría axe de la portada.

## Créditos

- GSAP y ScrollTrigger: GreenSock / Webflow.
- Three.js: three.js authors.
- Lenis: Darkroom Engineering.
- Lucide: Lucide Contributors.
- motion-site-kit: Dimitris Kiriakakis (MIT).
- Fuentes autoalojadas: Archivo Black, Archivo e IBM Plex Mono (SIL OFL 1.1).
- Imágenes de marca y vehículos: material aportado para el proyecto.
- Referencia estructural de información: [Construcciones Chuchi](https://www.construccioneschuchi.com/).
