# Reglas para Claude en este repo

Respondé siempre en español (rioplatense).

## Dónde trabajar

- Programá siempre sobre la carpeta de este repo en mi computadora (la carpeta donde está este `CLAUDE.md`), nunca en una copia en la nube, así veo los cambios en vivo con Live Server de VS Code.
- Si no tenés acceso a esa carpeta (por ejemplo, me olvidé de darte permisos), avisame antes de empezar en vez de trabajar en otro lado.

## Git

- Nunca hagas `git push` sin que te lo pida explícitamente.
- No hagas commit automáticamente. Cuando termines un cambio:
  1. Decime qué archivos modificaste y qué cambió.
  2. Esperá a que lo revise en el navegador con Live Server.
  3. Cuando lo apruebe, proponé el mensaje del commit y esperá mi OK.
- Explicame en una línea cada comando de git que uses (estoy aprendiendo).
- Para deshacer cambios usá `git revert`, nunca `git reset --hard`.
- Un cambio por vez: cada commit trata un solo tema, así es fácil revisarlo o deshacerlo.
- Mensajes de commit en español, cortos y en infinitivo (por ejemplo "Agregar sección de contacto").

## Código

- Landings y páginas estáticas (portafolio, empanadas, etc.): solo HTML, CSS y JavaScript plano, sin frameworks ni backend.
- Proyectos con lógica de servidor (por ejemplo la tienda online) pueden usar React en el front, un backend (Node + Express) y base de datos. Antes de sumar cualquier otra librería o servicio, explicame para qué sirve y lo decidimos juntos.
- Todo el contenido del sitio va en español.
- Nombres de archivos y carpetas en minúsculas, sin tildes ni espacios, separados con guiones (`app-clima`, no `App Clima`).

## Seguridad

- Nunca pongas contraseñas, claves de admin, claves de API ni tokens en el código: ni en HTML, CSS o JS, ni en comentarios, ni en archivos del repo (el repo es público y todo lo del front se ve con F12).
- No armes logins "falsos" que comparan la contraseña en JavaScript: cualquiera los saltea desde el navegador.
- Si una página necesita login o datos privados, avisame antes de empezar: hace falta un backend o un servicio de autenticación (por ejemplo Firebase o Supabase), y lo decidimos juntos.
- En proyectos con backend, las claves y contraseñas van en variables de entorno (archivo `.env`, que está en `.gitignore` y nunca se sube). En el repo solo va un `.env.example` con los nombres de las variables, sin valores.
- Los logins y permisos (por ejemplo el panel de admin) se validan siempre en el servidor, nunca solo en el front.

## Calidad

- Antes de dar un cambio por terminado, revisalo también en vista de celular (unos 375px de ancho).
- Accesibilidad básica: texto alternativo en las imágenes, buen contraste de colores y que todo se pueda usar con el teclado.

## Estructura

- Cada proyecto vive en su propia carpeta `proyectos/<nombre>/`, autocontenida: no comparte archivos (CSS, JS, imágenes) con el portafolio.
- Cada proyecto se enlaza desde su tarjeta en la sección de proyectos del portafolio.
- Los datos inventados o provisorios (nombres, teléfonos, precios, direcciones) se marcan con `PLACEHOLDER` para encontrarlos fácil después.

## Plugins y skills

Usá siempre los plugins y skills disponibles en vez de improvisar. Si alguno no está disponible o falla, avisame.

- Antes de diseñar un proyecto nuevo: usá el skill de diseño (`website-design`) para elegir la dirección visual y escribir el `DESIGN.md` del proyecto.
- Antes de programar: leé el `DESIGN.md` del proyecto y respetalo.
- Al terminar una página o un cambio grande: hacé una revisión con el skill de review (`website-design:web-review`) y, si hay código de backend, una revisión de código y de seguridad. Contame lo que encontraste antes de darlo por terminado.
