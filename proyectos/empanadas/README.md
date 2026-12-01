# Tienda de empanadas · Landing page

Landing para un local de empanadas, hecha con HTML, CSS y JavaScript puro (sin frameworks ni backend).
La carpeta es autónoma: se puede mover tal cual a su propio repo.

## Qué tiene

- **Hero** con estado "Abierto ahora / Cerrado" calculado con la hora del local.
- **Menú** con filtros (Clásicas, Especiales, Veggie) y contador `−` / `+` en cada variedad.
- **Armado de pedido**: lista, total estimado y barra flotante. El pedido se guarda en el navegador.
- **Pedido por WhatsApp**: arma el mensaje con las empanadas, nombre, retiro o envío y comentarios, y abre WhatsApp listo para enviar.
- **Horarios** con el día de hoy resaltado (soporta horarios que pasan la medianoche).
- **Ubicación** con mapa de Google Maps (sin API key) y link "Cómo llegar".
- **Contacto**: WhatsApp, teléfono, email e Instagram.
- Responsive, accesible (navegación con teclado, `aria-live`, respeta "reducir movimiento").

## Estructura

```
index.html       → la página
css/estilos.css  → estilos; la paleta está en variables al principio
js/datos.js      → TODOS los datos del local (nombre, WhatsApp, horarios, menú, precios)
js/main.js       → la lógica (menú, pedido, WhatsApp, horarios, mapa)
```

## Usarla como plantilla para otro local

1. Editá `js/datos.js` con los datos del negocio.
2. Cambiá los colores en `:root` de `css/estilos.css`.
3. Cambiá título, descripción y textos del hero en `index.html`.
4. Reemplazá la ilustración del hero por una foto real.

## Datos de ejemplo (PLACEHOLDER)

Están marcados con `PLACEHOLDER` en el código y hay que reemplazarlos antes de publicar:
número de WhatsApp, teléfono, email, Instagram, dirección, horarios, variedades, precios,
precio por docena, zona de envío y la ilustración del hero (en lugar de una foto).

## Verla en tu compu

Abrí `index.html` en el navegador, o usá la extensión **Live Server** de VS Code.
