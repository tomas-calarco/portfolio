# Guía: conectar las reservas de SAMOT a Google Sheets

Con esto, cada reserva del sitio se guarda como una fila en una planilla de tu Google Drive, y al cliente le llega un mail de confirmación desde tu Gmail. Lleva unos 10 minutos.

**Seguridad:** no hay claves ni contraseñas en ningún lado. El script corre dentro de tu cuenta de Google y la planilla sigue siendo privada. La página solo puede hacer dos cosas: preguntar cuántas reservas hay por turno (sin nombres ni mails) y mandar una reserva nueva.

## 1. Crear la planilla

1. Entrá a [Google Sheets](https://sheets.google.com) y creá una planilla en blanco.
2. Ponele de nombre **Reservas SAMOT**.

## 2. Pegar el script

1. En la planilla, andá a **Extensiones → Apps Script**. Se abre el editor en otra pestaña.
2. Borrá todo lo que hay en `Código.gs` y pegá el contenido de [`codigo.gs`](codigo.gs).
3. Arriba, cambiá el nombre del proyecto a **Reservas SAMOT**.
4. Guardá con el ícono del disquete o con `Ctrl + S`.

## 3. Poner la zona horaria correcta

1. En el menú de la izquierda, entrá a **Configuración del proyecto** (el engranaje).
2. En **Zona horaria**, elegí **(GMT-03:00) Buenos Aires**.

## 4. Preparar la hoja (una sola vez)

1. Volvé al **Editor** (el ícono `< >`).
2. Arriba, en la lista de funciones, elegí **configurar** y apretá **Ejecutar**.
3. Google te va a pedir permisos:
   - Elegí tu cuenta.
   - Si aparece "Google no verificó esta app", tocá **Configuración avanzada** y después **Ir a Reservas SAMOT (no seguro)**. Aparece porque el script lo escribiste vos y no pasó por la revisión de Google; no es un problema.
   - Aceptá los permisos: el script necesita editar tu planilla y mandar mails en tu nombre.
4. Volvé a la planilla: tiene que haber una hoja **Reservas** con los títulos de las columnas. La columna **Código** queda oculta: ahí se guarda el código de cada link de cancelación.

## 4 bis. Activar el mail cuando cancelás desde la planilla (una sola vez)

1. En el editor, elegí la función **activarAvisos** y apretá **Ejecutar**.
2. Si Google pide permisos nuevos, aceptalos igual que antes.
3. Para comprobarlo, entrá a **Activadores** (el reloj del menú de la izquierda): tiene que aparecer `alEditar` con el evento "Al editar".

Desde ahora, cuando elegís **Cancelada** en la planilla, al cliente le llega un mail avisándole. Si volvés a ejecutar **activarAvisos**, no se duplica.

## 5. Publicarlo como app web

1. En el editor, arriba a la derecha: **Implementar → Nueva implementación**.
2. En el engranaje de "Seleccionar tipo", elegí **App web**.
3. Completá así:
   - **Descripción:** Reservas SAMOT
   - **Ejecutar como:** Yo (tu cuenta)
   - **Quién tiene acceso:** Cualquier usuario

   "Cualquier usuario" significa que cualquiera puede *usar el formulario*, no ver la planilla.
4. Apretá **Implementar** y copiá la **URL de la app web**. Termina en `/exec`.

## 6. Pegar la URL en el sitio

En `proyectos/samot/js/datos.js`, pegá la URL entre las comillas:

```js
const URL_SCRIPT_RESERVAS = 'https://script.google.com/macros/s/.../exec';
```

Listo: el formulario deja de estar en modo demostración.

## 7. Probar

1. Abrí el sitio con Live Server y hacé una reserva con tu mail.
2. Fijate que aparezca la fila en la planilla y que te llegue el mail.
3. Hacé 3 reservas en el mismo turno: al elegir esa fecha de nuevo, el horario tiene que aparecer tachado.

## Día a día

- **Cancelar una reserva desde el local:** en la columna **Estado**, abrí la lista desplegable y elegí **Cancelada**. La fila se pone gris y tachada, el lugar vuelve a quedar libre en la página y al cliente le llega un mail avisándole. Si te equivocaste, volvé a elegir **Confirmada**, pero ojo: el mail de cancelación ya salió, así que conviene escribirle al cliente.
- **Cuando cancela el cliente:** el mail de confirmación trae un link **Cancelar mi reserva** que abre `cancelar.html` en el sitio. Ahí ve su reserva y un botón para cancelarla. La planilla pasa sola a **Cancelada**, al cliente le llega un mail y a vos un aviso.
  - El aviso llega a la cuenta de Google dueña del script. Si no lo querés, poné `AVISAR_AL_LOCAL = false` en `codigo.gs`.
  - Cada link lleva un código al azar distinto, así nadie puede cancelar la reserva de otro probando links.
  - El link apunta al sitio publicado (`URL_SITIO` en `codigo.gs`), así que funciona cuando `cancelar.html` ya está subido a GitHub Pages.
- **Si cambiás el script:** pegá el código nuevo, guardá y volvé a ejecutar **configurar**. No borra reservas: solo actualiza los títulos, la lista desplegable y los colores. Después andá a **Implementar → Administrar implementaciones**, tocá el lápiz y en **Versión** elegí **Nueva versión**. Así la URL sigue siendo la misma. Si hacés una "Nueva implementación", la URL cambia y hay que pegarla de nuevo en `datos.js`.
- **Si cambiás los horarios:** cambialos en los dos lugares, `js/datos.js` y `codigo.gs`, para que coincidan.

## Límites a tener en cuenta

- Una cuenta de Gmail gratis puede mandar unos **100 mails por día** desde scripts, contando confirmaciones, cancelaciones y avisos. Para un portafolio alcanza de sobra.
- La URL del script queda visible en el código del sitio, como pasa en cualquier formulario. Para que no la usen para cargar basura:
  - El script vuelve a validar todo del lado del servidor.
  - Hay un campo trampa invisible que frena a los robots simples.
  - Si algún día llegan reservas falsas, se puede sumar un captcha.
