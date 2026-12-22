# Procedencia de assets

Los archivos de esta carpeta describen cómo se construyeron los recursos visuales
del sitio. Las fuentes originales no se publican en el repositorio; se conservan
localmente en `assets-src/`.

## Regla editorial

Ninguna imagen generada se presenta como una obra ejecutada. Las piezas de la
galería y las secuencias llevan la etiqueta «Visualización». Cuando el negocio
aporte fotos propias de proyectos, deben sustituir a estas imágenes y actualizarse
`src/content/projects.ts` y los textos asociados.

## Marca

| Recurso | Origen |
|---|---|
| `public/brand/emblem.png` | Recorte del emblema de la pieza de marca suministrada. Se eliminó el fondo con rembg (U²-Net) y se limpió el fragmento de letras ajeno al emblema. |
| `public/brand/brand-board.webp` | Versión optimizada de la pieza de marca suministrada. |
| `src/app/icon.png`, `src/app/apple-icon.png` | Emblema sobre fondo papel. |
| `public/og.jpg` | Composición propia con el emblema, una placa de vivienda generada y tipografía del proyecto. |
| `public/media/vans/van-01-livery.webp`, `van-02-livery.webp` | Fotos de vehículos suministradas, recortadas con rembg y rotuladas con el emblema, la tipografía del sitio y el teléfono 655 36 01 18. |

El logotipo se usa como referencia de identidad: colores, herramientas y claim
«Soluciones en un solo lugar». El emblema limpio es una versión de trabajo para la
web; conviene sustituirlo por el archivo vectorial oficial si el negocio lo aporta.

## Rotulación de furgonetas

Los recortes limpios se conservan en `assets-src/vans/*-clean.webp`. La rotulación
se compone con el emblema limpio, Archivo Black, Archivo e IBM Plex Mono, y el
teléfono indicado por el propietario: **655 36 01 18**. El número no se copió del
texto de la foto de referencia; se introdujo como dato del propietario.

La composición se hace en dos pasos reproducibles:

```bash
node scripts/media/render_van_livery.mjs
python scripts/media/apply_van_livery.py
```

El segundo paso proyecta los vinilos sobre los planos laterales de cada furgoneta
con una homografía. Los archivos finales usan el sufijo `-livery.webp` para no
reutilizar versiones antiguas de la caché de imágenes.

## Placas generadas

Se generaron el 22 de diciembre de 2026 con los proveedores configurados en el
estudio local Caskiuz AI:

- **Cloudflare Workers AI**, modelo `@cf/black-forest-labs/flux-1-schnell`, para
  texto a imagen.
- **FLUX.1-Kontext-dev** en el Space público de Hugging Face, para editar una
  imagen de referencia manteniendo encuadre y entorno.

Idea rectora de los prompts: fotografía arquitectónica editorial, hora azul,
revoque claro, carpintería azul noche, acentos terracota y naranja, luz cálida,
encuadre de 24 mm, sin personas, texto, marcas ni logotipos. Las variantes de
«antes» se obtuvieron editando la placa final con instrucciones explícitas de
mantener cámara y composición.

| Archivo publicado | Placa de origen | Método |
|---|---|---|
| `public/media/gallery/exterior-terminada.webp` | `cf-1797943767.jpg` | FLUX texto a imagen; vivienda terminada al atardecer. |
| `public/media/gallery/exterior-estructura.webp` | `exterior-estructura-limpia.jpg` | Edición con Kontext de la vivienda terminada a estructura; segunda edición para retirar la figura humana y luces. |
| `public/media/gallery/exterior-alternativa.webp` | `exterior-alt.jpg` | FLUX texto a imagen; fachada mediterránea alternativa. |
| `public/media/gallery/interior-terminado.webp` | `interior-final.jpg` | FLUX texto a imagen; salón y cocina terminados. |
| `public/media/gallery/interior-obra.webp` | `interior-obra-limpia.jpg` | Edición con Kontext del interior terminado a obra; segunda edición para retirar el sofá. |
| `public/media/gallery/interior-acabados.webp` | `interior-medio.jpg` | Edición con Kontext del interior terminado a estancia vacía con cocina. |
| `public/media/gallery/interior-detalle.webp` | `interior-detail.jpg` | FLUX texto a imagen; detalle de pared, puerta y jarrón. |

El rodillo aislado de la versión anterior se sustituyó por el gancho industrial de
la escena 3D del cierre; la imagen ya no forma parte de `public/`.

Los frames de `public/sequences/seq-b` se montaron a partir de estas tres placas,
con una transición de barrido suave:

1. `interior-obra-limpia.jpg`.
2. `interior-medio.jpg`.
3. `interior-final.jpg`.

La secuencia exterior pre-renderizada (`public/sequences/seq-a`) se conserva como
archivo, pero la home ya no la solicita: la transformación exterior se renderiza en
tiempo real con la escena `ObraScene`. Sus placas de origen eran:

1. `exterior-estructura-limpia.jpg` (estructura).
2. `kontext-test-1797943820.jpg` (vivienda en obra, edición de la vivienda terminada).
3. `cf-1797943767.jpg` (vivienda terminada).

El script `scripts/media/build_sequence_frames.py` produce 60 PNG por secuencia;
`scripts/media/optimize_frames.py` los convierte a AVIF y WebP con distintos anchos
y `scripts/media/check_budget.py` verifica los límites de peso.

### Escenas 3D

`HeroScene`, `ObraScene` y `HookScene` son escenas procedurales creadas con
Three.js para esta web. No usan modelos GLB, texturas de terceros ni material con
licencias adicionales. La geometría, los materiales, las luces y el movimiento se
definen en `src/components/home/`.

## Prompts principales

<details>
<summary>Ver prompts base</summary>

```text
Exterior terminado:
Cinematic architectural photograph of a newly finished contemporary
single-family house at blue hour, warm Mediterranean town setting. Off-white
lime plaster walls, dark navy window frames, subtle terracotta and orange
accents, large windows glowing with warm interior light, clean landscaped front
garden and paved driveway. Wide 24mm lens from across the street, house centered
slightly right, clear negative space on the left for typography. No people, no
cars, no signs, no text, no logos, no watermark. Photorealistic, natural dusk
light, editorial architecture photography, 16:9.

Interior terminado:
Cinematic interior photograph of a freshly renovated open-plan living room and
kitchen, warm natural daylight, off-white walls, pale oak floor, minimalist warm
furniture, a few terracotta and navy accents, large window, clear open wall space
on the left for typography, no people, no text, no logos, editorial architecture
photography, photorealistic, wide 24mm lens.

Detalle de acabado:
Close-up editorial interior photograph of a freshly painted warm white wall
meeting pale oak floor and a black-framed door, soft afternoon sunlight, subtle
texture, a small terracotta vase on the floor, no people, no text, no logos,
photorealistic, architectural detail, vertical composition.

Edición a estructura:
Turn the house into a bare concrete structural frame under construction. Remove
all finished walls, all windows, all doors, the finished roof, the garage and
every warm light. Show only raw grey concrete columns, floor slabs, a simple
concrete stair core and the first beams of a pitched roof, with scaffolding, a
small crane and construction materials on the ground. Keep the same camera angle,
trees, dusk sky, street and plot. No people, no cars, no text, no logos.
Photorealistic.

Edición a interior en obra:
Preserve the exact camera angle, room layout, window positions and natural
lighting. Transform this finished living room into a room under renovation:
stripped rough walls with patches of cement and exposed brick, hanging electrical
wiring, no furniture, no kitchen cabinets, dusty concrete floor, a ladder, paint
buckets and construction materials. No people, no text, no logos. Photorealistic
architectural photograph.
```

</details>

## Fuentes y licencias

- **Archivo Black**, **Archivo** e **IBM Plex Mono**: SIL Open Font License 1.1.
  Los archivos WOFF2 y sus licencias están en `src/app/fonts/`.
- **motion-site-kit**: MIT. Los scripts adaptados están en `scripts/media/` con
  `LICENSE-motion-site-kit.txt`.
- **GSAP**, **Lenis**, **Three.js**, **Lucide** y **Next.js**: licencias de sus
  respectivos proyectos.
- El video de referencia de VIGA se usó únicamente para analizar ritmo, capas y
  gramática de scroll. No se distribuye ni se reutiliza su marca, textos o imágenes.
