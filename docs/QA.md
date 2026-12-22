# QA — 22 de diciembre de 2026

## Alcance

- Navegador: Microsoft Edge headless en Windows.
- Viewports: 1440×900, 1024×768, 768×1024, 390×844 y 844×390.
- Producción: https://cm-multiservicios.vercel.app.
- Páginas revisadas: portada completa, `/servicios`, las cuatro fichas de servicio,
  `/empresa`, `/trabajos`, `/contacto`, `/privacidad` y la 404.

## Automatización

- `pnpm verify` (lint, TypeScript, presupuesto de frames y build): correcto.
- `pnpm lint`: correcto.
- `pnpm typecheck`: correcto.
- `pnpm check:assets`: los dos manifiestos dentro de presupuesto.
- `pnpm build`: 17 rutas.
- `pnpm test:e2e`: 14 pruebas superadas (portada, scroll de la escena 3D, gancho 3D, teléfono, cabecera,
  menú móvil, navegación, galería/lightbox, validación del formulario, 404,
  movimiento reducido y landscape corto).
- Auditoría axe con etiquetas WCAG 2 A/AA, 2.1 AA y 2.2 AA: 0 violaciones en las
  páginas revisadas.

## Comprobaciones manuales

- Emblema 3D con fallback de póster, separación suave al hacer scroll y parallax.
- Escena exterior 3D: grúa de torre, estructura, cubierta, carpintería y paisajismo
  construidos por geometría; cámara asociada al scroll y fallback de póster.
- Secuencia interior: precarga cerca del viewport, canvas nítido, scrub reversible,
  cambio de fase, cámara con profundidad y póster estático en fallback.
- Gancho 3D: viga, carro, cadena y gancho con balanceo, cargado solo al acercarse
  al viewport y con fallback SVG.
- Furgonetas: ambas muestran el emblema, `CM MULTISERVICIOS` y el teléfono
  655 36 01 18 rotulados en el lateral; la parte inferior de la carrocería y las
  ruedas quedan libres. La imagen pública usa nombre `-livery.webp` para evitar la
  caché antigua de Next Image.
- Contacto: el teléfono 655 36 01 18 aparece en la cabecera de escritorio, menú
  móvil, bandas CTA, bloque naranja de la home, página de contacto, pie de página
  y fallback del formulario. Soria aparece como zona de servicio.
- Menú móvil en `<dialog>`: bloqueo de scroll, Escape, enlaces y retorno de foco.
- Galería: filtros, lightbox, flechas de teclado y cierre.
- Formulario: errores accesibles en cliente; sin configuración de Resend devuelve
  503 y no aparenta un envío correcto.
- Sin JavaScript: el contenido y las fases siguen visibles.
- Landscape corto: la portada y las secuencias pasan al layout apilado en lugar de
  recortarse.
- Payload medido sobre el build de producción: ~0,94 MiB en la primera carga
  (≈366 KiB de JavaScript comprimido) y ~2,5 MiB después de recorrer todas las
  secciones, incluyendo los frames de la secuencia interior. Las escenas 3D
  adicionales se importan de forma diferida.

## Pendiente de decisión del propietario

- Transporte de correo del formulario (Resend): faltan `RESEND_API_KEY`,
  `QUOTE_TO_EMAIL` y `QUOTE_FROM_EMAIL`. El formulario devuelve `503` y muestra el
  aviso; el teléfono ya es un canal de contacto operativo y el sitio ya puede
  indexarse.
- WhatsApp: el propietario dio el número como teléfono; `NEXT_PUBLIC_WHATSAPP`
  permanece vacío y el canal de WhatsApp no se muestra.
- Conexión automática GitHub → Vercel: pendiente de añadir GitHub como método de
  acceso en la cuenta de Vercel. Hasta entonces los despliegues se hacen con el CLI.
