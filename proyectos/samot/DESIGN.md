# DESIGN.md — SAMOT, parrilla premium

**Dirección:** de noche, cálido y sobrio. Un fondo casi negro con un tono de brasa, detalles en bronce y una tipografía serif con mucho aire. Tiene que transmitir cena especial, no restaurante de cadena.

**Inspiración:** fratoj.com.ar, solo como referencia. Tomamos tres ideas: el fondo oscuro, el dorado usado en líneas finas y no en rellenos, y las etiquetas en mayúsculas con letras separadas. No copiamos su logo, sus textos ni su estructura de botones en lista. SAMOT suma una serif editorial, fotos grandes de la parrilla y un acento de brasa propio.

> Esta dirección no sale de comparar sitios en UXKIN, porque esa conexión no está activa. Se basa en la web de inspiración y en las reglas de abajo.

---

## Color

El sitio es oscuro. La única parte clara es la carta imprimible (ver "Impresión").

| Token | Valor | Rol |
|---|---|---|
| `--color-fondo` | `#0E0C0A` | Fondo general (negro carbón cálido) |
| `--color-superficie` | `#1A1714` | Tarjetas, formulario, franjas alternadas |
| `--color-borde` | `#3A332C` | Bordes y separadores finos |
| `--color-texto` | `#F3ECE0` | Texto principal (16.6:1 sobre fondo) |
| `--color-texto-suave` | `#B3A898` | Texto secundario y descripciones (8.3:1) |
| `--color-texto-tenue` | `#91877A` | Solo notas chicas sobre `fondo` (≥ 4.5:1). No va sobre `superficie` |
| `--color-bronce` | `#C9A45C` | **Primario:** botones, links, líneas de detalle, foco (8.3:1) |
| `--color-bronce-hover` | `#DDBB78` | Hover del primario |
| `--color-brasa` | `#E38B5F` | **Acento único:** el horario "ahora abierto", un detalle por sección. Nunca en botones |
| `--color-exito` | `#7FB38A` | Reserva confirmada |
| `--color-error` | `#E07A6A` | Errores de formulario |
| `--color-deshabilitado` | `#4A433B` | Turnos llenos y botones inactivos |

**Reglas:**
- El bronce se usa en líneas, bordes y texto. Como relleno, solo en el botón principal (texto `fondo` sobre bronce, 8.3:1).
- Nada de degradados de colores. Sí se permite un velo oscuro sobre las fotos (negro del 0 al 70 %) para que el texto se lea.

## Tipografía

Las dos familias vienen de Google Fonts.

- **Títulos:** *Cormorant Garamond*, una serif fina y elegante. Pesos 500 y 600, más la itálica 500 para palabras destacadas.
- **Texto y etiquetas:** *Jost*, una sans geométrica y limpia. Pesos 400 y 500.

| Token | Tamaño | Interlineado | Uso |
|---|---|---|---|
| `--fs-hero` | `clamp(3rem, 8vw, 6rem)` | 1.0 | Nombre/título del inicio (Cormorant) |
| `--fs-h2` | `clamp(2.25rem, 5vw, 3.5rem)` | 1.1 | Títulos de sección (Cormorant) |
| `--fs-h3` | `1.625rem` | 1.2 | Platos destacados, tarjetas (Cormorant) |
| `--fs-lead` | `1.25rem` | 1.6 | Bajada de sección (Jost) |
| `--fs-base` | `1.0625rem` (17px) | 1.7 | Texto corrido (Jost) |
| `--fs-chico` | `0.9375rem` | 1.5 | Notas, precios secundarios |
| `--fs-etiqueta` | `0.75rem` | 1.4 | **Etiquetas en MAYÚSCULAS**, `letter-spacing: 0.25em`, Jost 500, color bronce |

- El texto corrido no pasa de **65 caracteres** por línea (`max-width: 65ch`).
- Los precios usan Jost con `font-variant-numeric: tabular-nums` para que queden alineados.

## Espaciado

Escala de base 8 px: `--esp-1: 0.5rem` · `--esp-2: 1rem` · `--esp-3: 1.5rem` · `--esp-4: 2rem` · `--esp-6: 3rem` · `--esp-8: 4rem` · `--esp-12: 6rem` · `--esp-16: 8rem`.

- **Secciones:** `--esp-16` de padding vertical en desktop y `--esp-12` en celular. El aire es parte de lo "premium".
- **Ancho de contenido:** `--ancho: 72rem`. Para texto largo, `--ancho-texto: 40rem`.
- **Márgenes laterales:** `--esp-3` en celular y `--esp-6` desde 768 px.

## Forma y profundidad

- **Radio:** `--radio: 2px` en botones, inputs y tarjetas. Las esquinas casi rectas son más sobrias que las redondeadas. Las fotos van sin radio.
- **Sombras:** no hay. La profundidad sale del contraste entre `fondo` y `superficie` y de bordes de 1 px `--color-borde`.
- **Línea de detalle:** un filete de bronce de 1 px y 48 px de ancho sobre cada etiqueta de sección. Es el sello visual del sitio.

## Componentes

**Botones** (Jost 500, mayúsculas, `letter-spacing: 0.2em`, `--fs-etiqueta`, padding `1rem 2rem`):
- *Principal:* fondo bronce y texto `fondo`. Hover: `bronce-hover`. Solo uno por pantalla, por ejemplo "Reservar mesa".
- *Secundario:* borde de 1 px bronce, texto bronce y fondo transparente. Hover: fondo bronce al 10 %.
- *Silencioso:* texto bronce con subrayado fino que aparece en hover, por ejemplo "Ver carta completa →".
- *Foco (todos):* `outline: 2px solid var(--color-bronce); outline-offset: 3px`.
- *Deshabilitado:* borde y texto `--color-deshabilitado`, con `cursor: not-allowed`.

**Links en texto:** bronce con subrayado de 1 px y `text-underline-offset: 4px`.

**Inputs y selects:** fondo `superficie`, borde de 1 px `borde` y etiqueta arriba en estilo *etiqueta*. Al tener foco, el borde pasa a bronce. Si hay error, el borde y el mensaje van en `error` debajo del campo.

**Selector de turnos (reservas):** una grilla de botones de horario.
- *Libre:* borde `borde` y texto `texto`.
- *Elegido:* borde bronce y fondo bronce al 15 %.
- *Lleno:* texto `deshabilitado` tachado, deshabilitado y con `aria-label` "completo".

**Tarjeta de reseña:** fondo `superficie` y comillas grandes en Cormorant bronce. La cita va en Cormorant itálica `--fs-h3` y el nombre en estilo *etiqueta*.

**Carta (menú):** cada plato tiene el nombre (Cormorant `--fs-h3`) a la izquierda, una línea punteada de `borde` en el medio y el precio a la derecha. Debajo va la descripción en `texto-suave`.

**Navegación:** barra fija y transparente sobre la portada, que pasa a `fondo` con un borde inferior al bajar.
- A la izquierda va el nombre "SAMOT" en Cormorant 600 con `letter-spacing: 0.3em`.
- Los links van en estilo *etiqueta*, con el botón secundario "Reservar" a la derecha.
- En celular hay un menú hamburguesa que se abre como panel a pantalla completa y se puede usar con teclado.

**Pie:** fondo `superficie` con tres columnas (dirección, horarios, contacto) que en celular quedan en una. También lleva el aviso "Sitio de demostración" en `texto-tenue`.

## Imágenes e íconos

- **Fotos:** fuego, brasas, cortes y salón en penumbra, con tono cálido y poca luz. Siempre llevan `alt` descriptivo en español. Las que no son propias se marcan como `PLACEHOLDER` con su fuente y licencia.
- **Íconos:** SVG de trazo fino (1.5 px) en bronce, del estilo de Lucide, escritos en línea y sin librerías. Nada de emojis.
- **Logo:** por ahora es solo la palabra "SAMOT" en tipografía, sin isotipo.

## Impresión (carta en PDF)

La carta tiene una hoja de estilos `@media print` que cambia a fondo crema `#F4EEE3`, texto `#1C1915` y detalles en `#7A5D27`, con el bronce oscurecido para que tenga contraste sobre crema. Además oculta la navegación, el pie y los botones, y evita cortar un plato entre páginas.

## Lo que evitamos

Degradados violeta o azul, efecto vidrio, todo centrado, tres tarjetas iguales, texto con degradado, sombras grandes, esquinas muy redondeadas y emojis.
