# Guía: panel de reservas para el personal

El panel es una página web, con el mismo estilo que SAMOT, para usar en la compu del local. Desde ahí se puede:

- Ver las reservas de cada día, turno por turno, con los lugares ocupados (por ejemplo "2 de 3").
- Marcar **Llegó** cuando el cliente se sienta.
- **Cancelar** una reserva. Al cliente le llega el mail de aviso.
- Cargar una **reserva a mano**, por ejemplo una que entró por teléfono. Respeta el mismo cupo.

La planilla sigue siendo la "base de datos": el panel lee y escribe ahí, pero nadie necesita abrirla.

**Para verlo sin configurar nada:** abrí `apps-script/panel/panel.html` con Live Server. Fuera de Google funciona en **modo demostración**, con datos inventados.

## Por qué es un proyecto aparte

El script de reservas está publicado para **cualquier usuario**, porque cualquiera tiene que poder reservar. El panel muestra nombres, teléfonos y mails, así que se publica con acceso **Solo yo**: solo lo abre la cuenta de Google del restaurante. Al ser dos proyectos distintos, las funciones del panel no existen en la dirección pública y nadie puede llamarlas desde afuera.

No hay contraseñas en el código: el acceso lo controla Google.

## 1. Actualizar el script de reservas (el que ya tenés)

El panel suma el estado **Llegó**, y la planilla tiene que conocerlo:

1. Abrí la planilla y entrá a **Extensiones → Apps Script**.
2. Reemplazá todo el código por el nuevo `apps-script/codigo.gs` (Ctrl+A, Ctrl+V) y guardá (Ctrl+S).
3. Ejecutá **configurar**. La lista de **Estado** pasa a tener Confirmada / Llegó / Cancelada, y las filas con "Llegó" se ven en verde.
4. Andá a **Implementar → Administrar implementaciones → lápiz → Nueva versión → Implementar**.

## 2. Crear el proyecto del panel

1. Entrá a [script.google.com](https://script.google.com) con la cuenta del restaurante y tocá **Nuevo proyecto**.
2. Arriba, cambiá el nombre a **Panel SAMOT**.
3. En `Código.gs`, borrá todo y pegá el contenido de `apps-script/panel/codigo.gs`.
4. Buscá la línea `const ID_PLANILLA = 'PEGAR_ID_DE_LA_PLANILLA';` y reemplazá el texto por el ID de tu planilla:
   - El ID está en la dirección de la planilla, entre `/d/` y `/edit`.
   - Por ejemplo, en `https://docs.google.com/spreadsheets/d/1AbCdEf.../edit`, el ID es `1AbCdEf...`.
   - Este ID queda solo en tu Apps Script, no en el repositorio.
5. Al lado de **Archivos**, tocá **+ → HTML** y ponele de nombre exactamente **panel**, sin `.html`, porque Google lo agrega solo.
6. Borrá lo que trae y pegá el contenido de `apps-script/panel/panel.html`.
7. Guardá todo con Ctrl+S.

## 3. Dar permisos (una vez)

1. Volvé a `Código.gs`, elegí la función **doGet** en la lista de arriba y apretá **Ejecutar**.
2. Aceptá los permisos igual que con el script de reservas: **Configuración avanzada → Ir a Panel SAMOT (no seguro) → Permitir**. Necesita leer y editar la planilla y mandar mails.

## 4. Publicar con acceso "Solo yo"

1. **Implementar → Nueva implementación → App web.**
2. Completá así:
   - **Descripción:** Panel SAMOT
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** **Solo yo** ← importante
3. Apretá **Implementar** y abrí la **URL de la app web**.
4. Guardala en **favoritos** del navegador de la compu del local.

⚠️ Esta URL **no** va en `js/datos.js`. Esa es la del script de reservas, y la del panel es otra. No hace falta guardarla en ningún archivo del repositorio.

## Día a día

- El panel arranca en **hoy**. Con las flechas o el calendario se cambia de día.
- Se **actualiza solo cada minuto**. Si acabás de recibir una reserva online, también podés tocar **Actualizar**.
- **Llegó** aparece en las reservas de hoy. Si te equivocaste, tocá **Deshacer llegada**.
- **Cancelar** pide confirmación. Si la reserva tiene email, al cliente le llega el aviso.
- Una reserva cancelada se puede **Reactivar** si todavía hay lugar en ese turno.
- **+ Nueva reserva**: si cargás el email, al cliente le llega la confirmación con el link para cancelar. En la planilla queda anotada como "Cargada en el local".

## Si cambiás el código del panel

Pegá el código nuevo, guardá y andá a **Implementar → Administrar implementaciones → lápiz → Nueva versión**. Así la URL de favoritos sigue funcionando.

Si cambian los horarios o el cupo, hay que cambiarlos en los **tres** lugares:

- `js/datos.js`
- `apps-script/codigo.gs`
- `apps-script/panel/codigo.gs`

## Más adelante: varios empleados con su propia cuenta

Hoy el panel lo abre solo la cuenta del restaurante. Si cada empleado tuviera que entrar con su propia cuenta de Google, se puede cambiar a **Ejecutar como: usuario que accede** y compartir la planilla solo con ellos. Así, quien no tenga acceso a la planilla no puede usar el panel.
