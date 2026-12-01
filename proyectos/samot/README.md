# SAMOT · Parrilla

Sitio de un restaurante ficticio (parrilla premium) hecho con HTML, CSS y JavaScript plano. Es parte del portafolio.

## Qué tiene

- **Portada** con foto a pantalla completa y llamado a reservar.
- **Nuestra historia**, **lo que más se pide**, **reseñas** y **días y horarios**. Los horarios avisan si el local está abierto ahora.
- **Carta** en `carta.html`. El botón "Ver carta en PDF" abre `pdf/carta-samot.pdf` en otra pestaña. Ese PDF se genera desde la versión para imprimir de la carta, así que hay que volver a generarlo cada vez que cambie la carta.
- **Reservas**: el cliente elige cuántas personas (hasta 5), el día y el turno (cada 30 minutos). Se puede reservar para el mismo día, en turnos que empiecen dentro de 30 minutos o más.
- **Panel para el personal**: una página aparte, hecha con Apps Script y publicada con acceso "Solo yo". Muestra las reservas por día y turno, los cupos, y permite marcar "Llegó", cancelar y cargar reservas a mano. Se puede ver en modo demostración abriendo `apps-script/panel/panel.html`.
- **Cancelaciones**: el mail de confirmación trae un link a `cancelar.html` para que el cliente cancele solo. Si el local cancela desde la planilla, al cliente le llega un mail.

## Archivos

- `DESIGN.md`: colores, tipografías y componentes. Los estilos siguen estas decisiones.
- `css/estilos.css`: todos los estilos, incluida la versión para imprimir.
- `js/datos.js`: contacto, horarios y reglas de reservas. Acá se cambian los datos.
- `js/main.js`: menú y horarios.
- `pdf/carta-samot.pdf`: la carta para descargar.
- `js/reservas.js`: formulario de reservas.
- `cancelar.html` y `js/cancelar.js`: página para que el cliente cancele su reserva.
- `apps-script/codigo.gs`: script de Google que guarda las reservas en la planilla y manda el mail.
- `apps-script/guia.md`: cómo configurarlo paso a paso.
- `apps-script/panel/`: el panel del personal (`codigo.gs` y `panel.html`). Guía en `apps-script/guia-panel.md`.

## Reservas: estado actual

Mientras `URL_SCRIPT_RESERVAS` esté vacía en `js/datos.js`, el formulario funciona en **modo demostración**: valida y muestra la confirmación, pero no guarda nada ni manda mails. Para conectarlo a Google Sheets (cupo de 3 reservas por turno y mail de confirmación), seguí [`apps-script/guia.md`](apps-script/guia.md).

## Datos provisorios

Todo lo marcado con `PLACEHOLDER` es inventado: contacto, horarios, historia, platos, precios y reseñas.

## Fotos

De [Unsplash](https://unsplash.com), con su licencia gratuita:

- [Fuego en parrilla de carbón](https://unsplash.com/photos/q_xW-2ICvfA)
- [Carne a la parrilla](https://unsplash.com/photos/oyUqUV1Q0Zg)
