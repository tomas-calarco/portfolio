# Reglas para Claude en este repo

Respondé siempre en español (rioplatense).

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

- Solo HTML, CSS y JavaScript plano. Sin frameworks ni backend por ahora.
- Todo el contenido del sitio va en español.
- Nombres de archivos y carpetas en minúsculas, sin tildes ni espacios, separados con guiones (`app-clima`, no `App Clima`).

## Seguridad

- Nunca pongas contraseñas, claves de admin, claves de API ni tokens en el código: ni en HTML, CSS o JS, ni en comentarios, ni en archivos del repo (el repo es público y todo lo del front se ve con F12).
- No armes logins "falsos" que comparan la contraseña en JavaScript: cualquiera los saltea desde el navegador.
- Si una página necesita login o datos privados, avisame antes de empezar: hace falta un backend o un servicio de autenticación (por ejemplo Firebase o Supabase), y lo decidimos juntos.

## Calidad

- Antes de dar un cambio por terminado, revisalo también en vista de celular (unos 375px de ancho).
- Accesibilidad básica: texto alternativo en las imágenes, buen contraste de colores y que todo se pueda usar con el teclado.

## Estructura

- Cada proyecto vive en su propia carpeta `proyectos/<nombre>/`, autocontenida: no comparte archivos (CSS, JS, imágenes) con el portafolio.
- Cada proyecto se enlaza desde su tarjeta en la sección de proyectos del portafolio.
- Los datos inventados o provisorios (nombres, teléfonos, precios, direcciones) se marcan con `PLACEHOLDER` para encontrarlos fácil después.
