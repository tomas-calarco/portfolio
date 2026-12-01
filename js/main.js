// ===== Año actual en el footer =====
document.getElementById("anio").textContent = new Date().getFullYear();

// ===== Menú para celular =====
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("menu");

toggle.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  toggle.setAttribute("aria-expanded", abierto);
});

// Cerrar el menú al tocar un link
menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("abierto");
    toggle.setAttribute("aria-expanded", false);
  });
});

// ===== Formulario de contacto (Formspree) =====
const form = document.getElementById("form-contacto");
const estado = document.getElementById("form-estado");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evita que la página se recargue

  // Aviso mientras no esté configurado el ID de Formspree
  if (form.action.includes("TU_ID_DE_FORMSPREE")) {
    mostrarEstado("El formulario todavía no está configurado (falta el ID de Formspree).", "error");
    return;
  }

  mostrarEstado("Enviando...", "");

  try {
    const respuesta = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });

    if (respuesta.ok) {
      form.reset();
      mostrarEstado("¡Gracias! Tu mensaje se envió correctamente.", "ok");
    } else {
      mostrarEstado("No se pudo enviar el mensaje. Probá de nuevo en un rato.", "error");
    }
  } catch (error) {
    mostrarEstado("Hubo un problema de conexión. Probá de nuevo.", "error");
  }
});

function mostrarEstado(texto, tipo) {
  estado.textContent = texto;
  estado.className = "formulario__estado " + tipo;
}
