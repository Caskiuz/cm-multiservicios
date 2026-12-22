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
- `pnpm test:e2e`: 12 pruebas superadas (portada, scroll de la secuencia, cabecera,
  menú móvil, navegación, galería/lightbox, validación del formulario, 404,
  movimiento reducido y landscape corto).
- Auditoría axe con etiquetas WCAG 2 A/AA, 2.1 AA y 2.2 AA: 0 violaciones en las
  páginas revisadas.

## Comprobaciones manuales

- Emblema 3D con fallback de póster, separación suave al hacer scroll y parallax.
- Secuencias A y B: precarga cerca del viewport, canvas nítido, scrub reversible,
  cambio de fase y póster estático en fallback.
- Menú móvil en `<dialog>`: bloqueo de scroll, Escape, enlaces y retorno de foco.
- Galería: filtros, lightbox, flechas de teclado y cierre.
- Formulario: errores accesibles en cliente; sin configuración de Resend devuelve
  503 y no aparenta un envío correcto.
- Sin JavaScript: el contenido y las fases siguen visibles.
- Landscape corto: la portada y las secuencias pasan al layout apilado en lugar de
  recortarse.
- Payload medido en la primera carga de producción: ~0,94 MiB, de los cuales
  ~372 KiB son JavaScript comprimido.

## Pendiente de decisión del propietario

- Datos públicos de contacto y credenciales de Resend: el propietario decidió
  publicar la demo sin canales por ahora. El formulario devuelve `503` y el sitio
  queda `noindex` hasta configurarlos.
- Conexión automática GitHub → Vercel: pendiente de añadir GitHub como método de
  acceso en la cuenta de Vercel. Hasta entonces los despliegues se hacen con el CLI.
