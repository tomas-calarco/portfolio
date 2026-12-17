/* ==========================================================
   FICHA DE UNA PROPIEDAD
   Muestra la propiedad del link: propiedad.html?id=...
   ========================================================== */
(() => {
  const { crear, numero, dinero, precio, nombreOperacion, linkWhatsApp, botonFavorito, foto, tarjeta } = Comun;
  const $ = (s) => document.querySelector(s);
  const p = PROPIEDADES.find((x) => x.id === new URLSearchParams(location.search).get("id"));

  // Si viene del buscador, vuelve a la misma búsqueda.
  const volver = $("#volver");
  try {
    const anterior = new URL(document.referrer);
    if (anterior.origin === location.origin && /\/(index\.html)?$/.test(anterior.pathname)
      && anterior.pathname.replace(/[^/]*$/, "") === location.pathname.replace(/[^/]*$/, "")) {
      volver.href = anterior.href;
      if (anterior.searchParams.get("favoritos") === "1") volver.textContent = "Volver a favoritos";
    }
  } catch { /* entró directo: queda el link al inicio */ }

  if (!p) {
    document.title = "Propiedad no encontrada · Ochava Propiedades";
    $("#no-encontrada").hidden = false;
    return;
  }

  const superficies = Planos.superficies(p);
  const m2 = (n) => `${numero(n)} m²`;

  function datos() {
    const filas = [["Tipo", p.tipo]];
    if (p.terreno) {
      filas.push(["Terreno", m2(superficies.terreno)], ["Frente", `${numero(p.terreno.frente)} m`], ["Fondo", `${numero(p.terreno.fondo)} m`]);
    } else {
      filas.push(["Ambientes", p.ambientes], ["Superficie cubierta", m2(superficies.cubierta)]);
      if (superficies.descubierta) filas.push(["Superficie descubierta", m2(superficies.descubierta)]);
      filas.push(["Cochera", p.cochera ? "Sí" : "No"], ["Expensas", p.expensas ? `$ ${numero(p.expensas)}` : "No tiene"]);
    }
    return filas;
  }

  function llenarLista(dl, filas) {
    dl.replaceChildren(...filas.map(([nombre, valor]) => {
      const fila = crear("div");
      fila.append(crear("dt", "", nombre), crear("dd", "", valor));
      return fila;
    }));
  }

  function mostrarFotos() {
    const contenedor = $("#fotos");
    p.fotos.forEach((datosFoto, i) => {
      contenedor.append(foto(datosFoto, {
        medida: "(min-width: 900px) 700px, 92vw",
        pronto: i === 0,
        principal: i === 0,
        alFallar: (e) => e.target.remove(),
      }));
    });
    contenedor.append(botonFavorito(p));
  }

  // Las paredes se dibujan una sola vez, cuando el plano aparece en pantalla.
  function animarPlano(svg) {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const pared of svg.querySelectorAll(".plano__pared, .plano__terreno")) pared.setAttribute("pathLength", 1);
    svg.classList.add("plano--espera");
    const observador = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      svg.classList.replace("plano--espera", "plano--dibuja");
      observador.disconnect();
    }, { threshold: 0.15 });
    observador.observe(svg);
  }

  function mostrarPlano() {
    const svg = Planos.dibujar(p);
    $("#plano").append(svg);
    animarPlano(svg);
    if (p.plano) {
      llenarLista($("#medidas"), p.plano.ambientes.map((r) =>
        [r.nombre, `${Planos.enMetros(r.ancho)} × ${Planos.enMetros(r.largo)} m`]));
    } else {
      $("#medidas").remove();
    }
  }

  function mostrarParecidas() {
    const puntos = (x) => (x.zona === p.zona ? 2 : 0) + (x.tipo === p.tipo ? 2 : 0) - Math.abs(x.precio - p.precio) / p.precio;
    const otras = PROPIEDADES
      .filter((x) => x.id !== p.id && x.operacion === p.operacion)
      .sort((a, b) => puntos(b) - puntos(a))
      .slice(0, 3);
    $("#titulo-parecidas").textContent = `Más propiedades en ${nombreOperacion(p).toLowerCase()}`;
    $("#parecidas").append(...otras.map((x) => tarjeta(x)));
  }

  const ubicacion = `${p.direccion}, ${p.zona}`;
  document.title = `${p.titulo} en ${p.zona} · Ochava Propiedades`;
  $('meta[name="description"]').content = `${nombreOperacion(p)}: ${p.titulo}, ${ubicacion}. ${precio(p)}.`;
  $("#operacion").textContent = nombreOperacion(p);
  $("#operacion").classList.add(`operacion--${p.operacion}`);
  $("#titulo").textContent = p.titulo;
  $("#ubicacion").textContent = ubicacion;
  $("#descripcion").textContent = p.descripcion;
  for (const el of document.querySelectorAll("[data-precio]")) el.textContent = precio(p);
  if (p.expensas) $("#expensas").textContent = `Más ${dinero(p.expensas, "alquiler")} de expensas`;
  else $("#expensas").remove();
  llenarLista($("#datos"), datos());

  const mensaje = `Hola, quiero consultar por esta propiedad: ${p.titulo}, ${ubicacion} (${nombreOperacion(p)}, ${precio(p)}). ${location.origin}${location.pathname}?id=${p.id}`;
  for (const a of document.querySelectorAll("[data-consultar]")) a.href = linkWhatsApp(mensaje);

  mostrarFotos();
  mostrarPlano();
  mostrarParecidas();
  $("#ficha").hidden = false;
  $("#barra").hidden = false;
  document.body.classList.add("con-barra");
})();
