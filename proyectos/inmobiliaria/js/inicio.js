/* ==========================================================
   INICIO
   Buscador, resultados y vista de favoritos. Los filtros quedan
   en el link, así se puede compartir una búsqueda.
   ========================================================== */
(() => {
  const { crear, dinero, favoritos, tarjeta } = Comun;
  const $ = (s) => document.querySelector(s);
  const form = $("#buscador");
  const campos = form.elements;
  const lista = $("#lista");
  const vacio = $("#vacio");
  const cantidad = $("#cantidad");
  const limpiar = $("#limpiar");
  const masFiltros = $(".buscador__mas");

  const PRECIOS = {
    venta: [60000, 100000, 150000, 200000],
    alquiler: [500000, 700000, 900000],
  };
  const FILTROS = {
    zona: { nombre: "la zona", pasa: (p, v) => p.zona === v },
    tipo: { nombre: "el tipo", pasa: (p, v) => p.tipo === v },
    precio: { nombre: "el precio", pasa: (p, v) => p.precio <= Number(v) },
    ambientes: { nombre: "los ambientes", pasa: (p, v) => (v === "4" ? p.ambientes >= 4 : p.ambientes === Number(v)) },
  };

  const parametros = new URLSearchParams(location.search);
  const verFavoritos = parametros.get("favoritos") === "1";

  // ---------- Opciones de los filtros ----------
  function agregarOpciones(select, valores) {
    select.append(...valores.map((v) => new Option(v, v)));
  }
  const unicos = (campo) => [...new Set(PROPIEDADES.map((p) => p[campo]))].sort((a, b) => a.localeCompare(b, "es"));

  function cargarPrecios() {
    const operacion = campos.operacion.value;
    $("#etiqueta-precio").textContent = operacion === "venta" ? "Precio en dólares" : "Precio en pesos";
    campos.precio.replaceChildren(
      new Option("Sin tope", ""),
      ...PRECIOS[operacion].map((n) => new Option(`Hasta ${dinero(n, operacion)}`, n)),
    );
  }

  // Solo acepta del link valores que existan como opción.
  function elegir(select, valor) {
    if (valor && [...select.options].some((o) => o.value === valor)) select.value = valor;
  }

  // ---------- Búsqueda ----------
  const activos = () => Object.keys(FILTROS).filter((f) => campos[f].value);

  function buscar(sin) {
    const usar = activos().filter((f) => f !== sin);
    return PROPIEDADES.filter((p) =>
      p.operacion === campos.operacion.value && usar.every((f) => FILTROS[f].pasa(p, campos[f].value)));
  }

  function guardarEnLink() {
    const q = new URLSearchParams();
    if (campos.operacion.value !== "venta") q.set("operacion", campos.operacion.value);
    for (const f of [...activos(), ...(campos.orden.value ? ["orden"] : [])]) q.set(f, campos[f].value);
    const texto = q.toString();
    history.replaceState(null, "", (texto ? `?${texto}` : location.pathname) + location.hash);
  }

  const contar = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`;

  function mostrar(propiedades) {
    lista.replaceChildren(...propiedades.map((p, i) => tarjeta(p, { pronto: i < 3, principal: i === 0 })));
    lista.classList.remove("grilla--cargando");
    vacio.hidden = propiedades.length > 0;
  }

  function quitarFiltros(nombres) {
    for (const f of nombres) campos[f].value = "";
    actualizar();
    cantidad.focus();
  }

  // Sin resultados: propone sacar el filtro que más propiedades devuelve.
  function explicarVacio() {
    const mejor = activos()
      .map((f) => ({ f, n: buscar(f).length }))
      .sort((a, b) => b.n - a.n)[0];
    const boton = crear("button", "boton boton--secundario");
    boton.type = "button";
    if (mejor && mejor.n > 0) {
      const { nombre } = FILTROS[mejor.f];
      const explicacion = `Si sacás el filtro de ${nombre}, hay ${contar(mejor.n, "propiedad", "propiedades")}.`;
      vacio.replaceChildren(crear("p", "", explicacion.replace("de el ", "del ")), boton);
      boton.textContent = `Sacar ${nombre}`;
      boton.addEventListener("click", () => quitarFiltros([mejor.f]));
    } else {
      vacio.replaceChildren(crear("p", "", "Probá con menos filtros para ver más propiedades."), boton);
      boton.textContent = "Limpiar filtros";
      boton.addEventListener("click", () => quitarFiltros(Object.keys(FILTROS)));
    }
  }

  function actualizar() {
    const signo = campos.orden.value === "mayor" ? -1 : 1;
    const encontradas = buscar().sort((a, b) => signo * (a.precio - b.precio));
    const operacion = campos.operacion.value === "venta" ? "en venta" : "en alquiler";
    cantidad.textContent = encontradas.length
      ? `${contar(encontradas.length, "propiedad", "propiedades")} ${operacion}`
      : `No hay propiedades ${operacion} con estos filtros`;
    if (!encontradas.length) explicarVacio();
    mostrar(encontradas);

    limpiar.hidden = activos().length === 0;
    const escondidos = activos().filter((f) => f !== "zona").length;
    masFiltros.textContent = escondidos ? `Más filtros (${escondidos})` : "Más filtros";
    guardarEnLink();
  }

  function iniciarBusqueda() {
    agregarOpciones(campos.zona, unicos("zona"));
    agregarOpciones(campos.tipo, unicos("tipo"));
    // Al volver atrás, el navegador puede dejar marcada otra opción: manda el link.
    campos.operacion.value = parametros.get("operacion") === "alquiler" ? "alquiler" : "venta";
    cargarPrecios();
    for (const f of [...Object.keys(FILTROS), "orden"]) {
      campos[f].value = "";
      elegir(campos[f], parametros.get(f));
    }

    form.addEventListener("submit", (e) => e.preventDefault());
    // "orden" está fuera del form, así que escucho en toda la página.
    document.addEventListener("change", (e) => {
      if (e.target.form !== form) return;
      if (e.target.name === "operacion") cargarPrecios();
      actualizar();
    });
    limpiar.addEventListener("click", () => quitarFiltros(Object.keys(FILTROS)));
    masFiltros.addEventListener("click", () => {
      const abierto = masFiltros.getAttribute("aria-expanded") !== "true";
      masFiltros.setAttribute("aria-expanded", abierto);
      $("#mas-filtros").classList.toggle("buscador__extra--abierto", abierto);
    });
    actualizar();
  }

  // ---------- Favoritos ----------
  function mostrarFavoritos() {
    const guardadas = PROPIEDADES.filter((p) => favoritos.tiene(p.id));
    cantidad.textContent = guardadas.length
      ? contar(guardadas.length, "propiedad guardada", "propiedades guardadas")
      : "Todavía no guardaste propiedades";
    const ver = crear("a", "boton boton--secundario", "Ver propiedades");
    ver.href = "index.html";
    vacio.replaceChildren(crear("p", "", "Tocá el corazón de una propiedad para guardarla acá."), ver);
    mostrar(guardadas);
  }

  function iniciarFavoritos() {
    document.title = "Favoritos · Ochava Propiedades";
    $("#titulo").textContent = "Tus favoritos";
    $("#bajada").textContent = "Se guardan solo en este navegador.";
    form.hidden = true;
    $("#campo-orden").hidden = true;
    favoritos.alCambiar(() => {
      const teniaFoco = lista.contains(document.activeElement);
      mostrarFavoritos();
      // Al sacar una tarjeta se pierde el foco: lo dejo en la cantidad.
      if (teniaFoco) cantidad.focus();
    });
    mostrarFavoritos();
  }

  if (verFavoritos) iniciarFavoritos();
  else iniciarBusqueda();

  document.querySelector(verFavoritos ? '#menu a[href*="favoritos"]' : '#menu a[href="index.html"]')
    .setAttribute("aria-current", "page");
})();
