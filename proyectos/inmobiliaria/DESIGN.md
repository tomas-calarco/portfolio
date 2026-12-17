# DESIGN.md — Ochava Propiedades, inmobiliaria de barrio

**Dirección:** plano de arquitecto. Papel blanco, líneas azules finas, medidas a la vista y un amarillo cálido solo para lo que se puede hacer. Tiene que transmitir orden y datos claros, no lujo.

**Para quién:** gente que busca casa en zona oeste, casi siempre desde el celular. Viene a comparar rápido: precio, zona, ambientes y metros.

**Detalle distintivo:** cada propiedad tiene su plano, dibujado por código con sus ambientes y medidas.

> Esta dirección no sale de comparar sitios reales, porque la conexión con UXKIN no está activa. Se basa en las decisiones del usuario, en `ecc:frontend-design-direction` y en las reglas de abajo.

---

## Color

El sitio es claro y no tiene modo oscuro.

| Token | Valor | Rol |
|---|---|---|
| `--color-papel` | `#FFFFFF` | Fondo general |
| `--color-superficie` | `#F2F6FB` | Franja del buscador, ficha técnica, estados vacíos |
| `--color-borde` | `#C9D6E4` | Separadores decorativos |
| `--color-borde-control` | `#6F849C` | Borde de inputs y botones secundarios (3.8:1 sobre papel) |
| `--color-texto` | `#10233D` | Texto principal (15.8:1) |
| `--color-texto-suave` | `#4A5D75` | Texto secundario (6.7:1) |
| `--color-azul` | `#1B4F9C` | **Primario:** links, líneas del plano, foco, filtro activo (7.9:1) |
| `--color-azul-noche` | `#0E2F63` | Pie y franja de tasación, con texto blanco (13:1) |
| `--color-celeste` | `#BFD2EA` | Texto secundario sobre `azul-noche` (8.5:1) |
| `--color-amarillo` | `#F5BE2E` | **Acento único:** botón principal, con texto `texto` (9.2:1) |
| `--color-amarillo-hover` | `#E3A90F` | Hover del botón principal (7.5:1) |
| `--color-exito` | `#1E6B45` | Confirmaciones |
| `--color-error` | `#B3261E` | Errores de formulario |

**Reglas:**
- El amarillo es solo relleno de botones. Nunca va como texto sobre blanco, porque no se lee.
- Venta y alquiler se distinguen por la palabra y la forma, no solo por el color: *Venta* con fondo azul y texto blanco, *Alquiler* con borde azul y fondo blanco.

## Tipografía

Las dos familias vienen de Google Fonts y son hermanas, así que combinan sin esfuerzo.

- **Títulos, precios y medidas:** *Barlow Condensed*, pesos 500 y 600. Es angosta y técnica, y deja entrar precios largos en tarjetas chicas.
- **Texto y controles:** *Barlow*, pesos 400, 500 y 600.

| Token | Tamaño | Interlineado | Uso |
|---|---|---|---|
| `--fs-h1` | `clamp(2rem, 5vw, 3.25rem)` | 1.05 | Título de cada página |
| `--fs-h2` | `clamp(1.625rem, 3.5vw, 2.25rem)` | 1.1 | Títulos de sección |
| `--fs-precio` | `1.75rem` | 1.1 | Precio en tarjeta y ficha |
| `--fs-h3` | `1.25rem` | 1.25 | Título de tarjeta |
| `--fs-base` | `1.0625rem` (17px) | 1.6 | Texto corrido, inputs |
| `--fs-chico` | `0.9375rem` | 1.5 | Datos de tarjeta, notas |
| `--fs-etiqueta` | `0.875rem` | 1.4 | Etiquetas de campos, operación |

- Los títulos van en mayúscula inicial normal, no todo en mayúsculas.
- El texto corrido no pasa de 65 caracteres por línea.

## Espaciado

Escala de base 8 px: `--esp-1: 0.5rem` · `--esp-2: 1rem` · `--esp-3: 1.5rem` · `--esp-4: 2rem` · `--esp-6: 3rem` · `--esp-8: 4rem` · `--esp-10: 5rem`.

- **Secciones:** `--esp-10` en desktop y `--esp-6` en celular.
- **Ancho de contenido:** `--ancho: 75rem`. Márgenes laterales de `--esp-2` en celular y `--esp-4` desde 768 px.
- **Resultados:** 1 columna en celular, 2 desde 640 px y 3 desde 1000 px.

## Forma y profundidad

- **Radio:** 0 en fotos, planos y tarjetas; `--radio: 3px` en botones e inputs.
- **Sombras:** no hay. La separación sale de líneas de 1 px.
- **Línea de cota:** una línea fina con una marca en cada punta, como las medidas de un plano. Se usa en los planos y bajo el título de la página. No se repite en cada sección.

## Componentes

**Botones** (Barlow 600, alto mínimo 48 px):
- *Principal:* fondo amarillo y texto `texto`. Uno por bloque: "Consultar por WhatsApp", "Pedir tasación".
- *Secundario:* borde `borde-control`, texto azul y fondo papel. Hover: fondo `superficie`.
- *Silencioso:* texto azul subrayado: "Limpiar filtros".
- *Foco (todos):* `outline: 3px solid var(--color-azul); outline-offset: 2px`. Sobre `azul-noche`, el contorno es blanco.
- *Deshabilitado:* opacidad reducida y `cursor: not-allowed`.

**Buscador:** franja `superficie` debajo del título.
- Venta / Alquiler es un control de dos opciones y define la moneda del precio: dólares o pesos.
- Zona, tipo, precio y ambientes van en una fila en desktop.
- En celular se ven operación y zona; el resto se abre con "Más filtros", que indica cuántos hay activos.
- Los resultados se actualizan al cambiar un filtro y la cantidad se anuncia con `aria-live`.

**Tarjeta de propiedad:** sin caja ni fondo. Foto 4:3, operación, precio, dirección con zona, y una línea con ambientes, metros y cochera. Toda la tarjeta lleva a la ficha con un solo link. El corazón es un botón aparte, de 44 px como mínimo, con `aria-pressed`.

**Ficha:** fotos y plano a la izquierda; precio, datos y botón de WhatsApp a la derecha. En celular, el botón queda fijo abajo sin tapar contenido.

**Inputs y selects:** etiqueta visible arriba, borde `borde-control` y alto de 48 px. Los errores van debajo del campo, en `error` y con texto que dice cómo corregirlos.

**Navegación:** nombre a la izquierda; Propiedades, Favoritos (con cantidad), Tasación y Contacto a la derecha. En celular, menú desplegable que se usa con teclado.

**Pie:** fondo `azul-noche`, con contacto, horarios y el aviso "Sitio de demostración. Negocio y propiedades inventados".

## Planos

- SVG generado con los datos de cada propiedad: cada ambiente tiene nombre, posición, ancho y largo en metros.
- **Paredes exteriores:** 3 px. **Interiores:** 1.5 px. **Cotas:** 1 px. Todo en azul sobre papel.
- **Puertas:** abertura con su arco. **Ventanas:** doble línea sobre la pared.
- Nombre y metros dentro de cada ambiente, en Barlow Condensed. Si no entran en celular, van en una lista debajo.
- Los metros del plano tienen que coincidir con los de la ficha.
- **Lotes:** contorno del terreno con frente, fondo y calle.
- Cada plano tiene un texto alternativo con sus ambientes, y la nota "Plano ilustrativo, sin escala exacta".

## Estados

| Estado | Qué se ve |
|---|---|
| Sin resultados | Qué filtro conviene aflojar y un botón para limpiar |
| Sin favoritos | Cómo guardar una propiedad y un link al buscador |
| Propiedad inexistente | Aviso claro y link a todas las propiedades |
| Foto que no carga | El plano ocupa su lugar |
| Formulario con error | Mensaje en el campo, sin borrar lo escrito |
| Sin JavaScript | Aviso con los datos de contacto |

No hay estados de carga de datos ni de permisos, porque todo está en un archivo del sitio y no hay login.

## Imágenes e íconos

- **Fotos:** casas y departamentos con luz natural, creíbles para zona oeste. Nada de mansiones ni renders. De Unsplash o Pexels, en WebP, con `alt` en español y la fuente anotada en el README. Llevan la aclaración "Fotos ilustrativas".
- **Íconos:** SVG de trazo de 1.5 px, escritos en línea y sin librerías. Nada de emojis.
- **Logo:** la palabra "Ochava" en Barlow Condensed 600, con una esquina cortada a 45° como marca, igual que la ochava de una manzana.

## Movimiento

Solo para aclarar un cambio: 150 ms en hover y en el corazón. En la ficha, las líneas del plano se dibujan una sola vez, en menos de un segundo. Con "reducir movimiento" activado, aparece completo.

## Lo que evitamos

Fondo cuadriculado en toda la página, degradados, efecto vidrio, sombras, tarjetas dentro de tarjetas, texto manuscrito "de arquitecto", etiquetas en mayúsculas sobre cada título y emojis.
