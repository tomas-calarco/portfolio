/* ==========================================================
   COMÚN
   Lo que usan todas las páginas: textos con formato, favoritos,
   tarjeta de propiedad, menú y datos de contacto.
   ========================================================== */
const Comun = (() => {
  const CLAVE_FAVORITOS = "ochava-favoritos";

  function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  // ---------- Textos ----------
  const numero = (n) => n.toLocaleString("es-AR");
  const dinero = (n, operacion) => `${operacion === "venta" ? "USD" : "$"} ${numero(n)}`;
  const precio = (p) => dinero(p.precio, p.operacion) + (p.operacion === "alquiler" ? " por mes" : "");
  const nombreOperacion = (p) => (p.operacion === "venta" ? "Venta" : "Alquiler");

  function resumen(p) {
    const s = Planos.superficies(p);
    if (s.terreno) return `${p.terreno.frente} × ${p.terreno.fondo} m, ${numero(s.terreno)} m²`;
    return [
      p.ambientes === 1 ? "1 ambiente" : `${p.ambientes} ambientes`,
      `${numero(s.cubierta)} m² cubiertos`,
      ...(p.cochera ? ["cochera"] : []),
    ].join(", ");
  }

  const linkWhatsApp = (texto) =>
    `https://wa.me/${INMOBILIARIA.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;

  // ---------- Favoritos ----------
  // Se guardan solo en este navegador, como una lista de ids.
  const favoritos = (() => {
    const avisar = [];
    const leer = () => {
      try {
        const guardados = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS));
        return Array.isArray(guardados) ? guardados.filter((id) => PROPIEDADES.some((p) => p.id === id)) : [];
      } catch { return []; }
    };
    let ids = leer();
    const notificar = () => avisar.forEach((f) => f());
    // Si se cambian en otra pestaña, esta se entera.
    window.addEventListener("storage", (e) => {
      if (e.key === CLAVE_FAVORITOS || e.key === null) { ids = leer(); notificar(); }
    });
    return {
      tiene: (id) => ids.includes(id),
      cantidad: () => ids.length,
      alCambiar: (f) => avisar.push(f),
      alternar(id) {
        ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
        try { localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(ids)); } catch { /* modo privado */ }
        notificar();
      },
    };
  })();

  const pintarCorazones = () => {
    for (const b of document.querySelectorAll(".corazon")) b.setAttribute("aria-pressed", favoritos.tiene(b.dataset.id));
  };

  function botonFavorito(p) {
    const boton = crear("button", "corazon");
    boton.type = "button";
    boton.dataset.id = p.id;
    boton.setAttribute("aria-label", `Guardar en favoritos: ${p.titulo}, ${p.zona}`);
    boton.setAttribute("aria-pressed", favoritos.tiene(p.id));
    boton.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.3 4.2 12.6a4.9 4.9 0 0 1 0-7 4.9 4.9 0 0 1 7 0l.8.8.8-.8a4.9 4.9 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z"/></svg>';
    boton.addEventListener("click", () => favoritos.alternar(p.id));
    return boton;
  }

  // ---------- Fotos ----------
  // Cada foto tiene dos tamaños: "nombre.webp" (1200 px) y "nombre-chica.webp" (720 px).
  // El navegador elige según "medida", el ancho que ocupa en pantalla.
  // "pronto" la carga enseguida; "principal" además le da prioridad.
  function foto({ archivo, alt }, { medida, pronto = false, principal = false, alFallar }) {
    const img = crear("img");
    img.width = 1200;
    img.height = 900;
    img.alt = alt;
    if (!pronto) img.loading = "lazy";
    if (principal) img.fetchPriority = "high";
    img.addEventListener("error", alFallar, { once: true });
    img.sizes = medida;
    img.srcset = `img/${archivo.replace(".webp", "-chica.webp")} 720w, img/${archivo} 1200w`;
    return img;
  }

  // ---------- Tarjeta ----------
  function tarjeta(p, { pronto = false, principal = false } = {}) {
    const li = crear("li", "tarjeta");
    const media = crear("div", "tarjeta__media");
    const ponerPlano = () => {
      media.classList.add("tarjeta__media--plano");
      media.replaceChildren(Planos.dibujar(p, { miniatura: true }));
    };
    if (p.fotos) {
      const medida = "(min-width: 1000px) 380px, (min-width: 640px) 48vw, 92vw";
      media.append(foto(p.fotos[0], { medida, pronto, principal, alFallar: ponerPlano }));
    } else {
      ponerPlano();
    }

    const link = crear("a", "", p.titulo);
    link.href = `propiedad.html?id=${encodeURIComponent(p.id)}`;
    const titulo = crear("h3");
    titulo.append(link);
    const texto = crear("div", "tarjeta__texto");
    texto.append(
      crear("span", `operacion operacion--${p.operacion}`, nombreOperacion(p)),
      crear("p", "precio", precio(p)),
      titulo,
      crear("p", "nota", `${p.direccion}, ${p.zona}`),
      crear("p", "tarjeta__resumen", resumen(p)),
    );
    li.append(media, texto, botonFavorito(p));
    return li;
  }

  // ---------- Menú, contador y contacto ----------
  function iniciar() {
    const boton = document.querySelector(".cabecera__menu");
    const menu = document.querySelector("#menu");
    const abrir = (abierto) => {
      boton.setAttribute("aria-expanded", abierto);
      menu.classList.toggle("menu--abierto", abierto);
    };
    boton.addEventListener("click", () => abrir(boton.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && boton.getAttribute("aria-expanded") === "true") { abrir(false); boton.focus(); }
    });

    const contador = document.querySelector("[data-favoritos]");
    const contar = () => {
      contador.textContent = favoritos.cantidad();
      contador.hidden = favoritos.cantidad() === 0;
    };
    contar();
    favoritos.alCambiar(contar);
    favoritos.alCambiar(pintarCorazones);

    document.querySelector("[data-whatsapp]").href = linkWhatsApp();
    document.querySelector("[data-telefono]").textContent = INMOBILIARIA.telefonoVisible;
    const email = document.querySelector("[data-email]");
    email.href = `mailto:${INMOBILIARIA.email}`;
    email.textContent = INMOBILIARIA.email;
    document.querySelector("[data-direccion]").textContent = INMOBILIARIA.direccion;
    document.querySelector("[data-horarios]").replaceChildren(...INMOBILIARIA.horarios.map((h) => crear("p", "", h)));
  }
  iniciar();

  return { crear, numero, dinero, precio, nombreOperacion, resumen, linkWhatsApp, favoritos, botonFavorito, foto, tarjeta };
})();
