/* ==========================================================
   Lógica de la página. Los datos salen de js/datos.js.
   ========================================================== */
(function () {
  "use strict";

  const N = NEGOCIO;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0]; // la tabla arranca el lunes
  const ETIQUETAS = { horno: "Al horno", frita: "Frita", veggie: "Veggie", picante: "Picante" };
  const CLAVE_STORAGE = "pedido-empanadas";

  const precio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
  const linkWhatsApp = (texto) => `https://wa.me/${N.whatsapp}?text=${encodeURIComponent(texto)}`;

  /* ---------- Datos fijos en la página ---------- */
  $$("[data-nombre]").forEach((el) => (el.textContent = N.nombre));
  $$("[data-eslogan]").forEach((el) => (el.textContent = N.eslogan));
  $$("[data-envio]").forEach((el) => (el.textContent = N.envio));
  $$("[data-direccion]").forEach((el) => (el.textContent = N.direccion));
  $$("[data-telefono]").forEach((el) => (el.textContent = N.telefonoVisible));
  $$("[data-email]").forEach((el) => (el.textContent = N.email));
  $$("[data-docena]").forEach((el) => (el.textContent = N.precioDocena ? `Docena de clásicas: ${precio.format(N.precioDocena)}.` : ""));
  $$("[data-whatsapp]").forEach((el) => (el.href = linkWhatsApp(`¡Hola! Quiero hacer un pedido en ${N.nombre}.`)));
  $("#link-telefono").href = `tel:+${N.whatsapp}`;
  $("#link-email").href = `mailto:${N.email}`;
  $("#link-instagram").href = N.instagram;
  $("#anio").textContent = new Date().getFullYear();

  const lugar = encodeURIComponent(N.mapa);
  $("#mapa").src = `https://www.google.com/maps?q=${lugar}&output=embed`;
  $("#como-llegar").href = `https://www.google.com/maps/dir/?api=1&destination=${lugar}`;

  /* ---------- Cinta de sabores del inicio ---------- */
  // Se repite la lista dos veces para que el loop no tenga cortes.
  const cinta = $("#cinta");
  if (cinta) {
    const sabores = N.menu.map((e) => e.nombre);
    [...sabores, ...sabores].forEach((s) => {
      const span = document.createElement("span");
      span.textContent = s;
      cinta.append(span);
    });
  }

  /* ---------- Header: transparente sobre el inicio, sólido al bajar ---------- */
  const header = $("#header");
  const actualizarHeader = () => header.classList.toggle("header--solido", window.scrollY > 40);
  actualizarHeader();
  window.addEventListener("scroll", actualizarHeader, { passive: true });

  /* ---------- Menú de navegación en celular ---------- */
  const toggle = $(".nav__toggle");
  const navMenu = $("#nav-menu");
  toggle.addEventListener("click", () => {
    const abierto = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!abierto));
    navMenu.classList.toggle("abierto", !abierto);
  });
  navMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      navMenu.classList.remove("abierto");
    }
  });

  /* ---------- Pedido (se guarda en el navegador) ---------- */
  let pedido = {};
  try { pedido = JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || {}; } catch { pedido = {}; }
  // Descarta variedades que ya no estén en el menú.
  Object.keys(pedido).forEach((id) => { if (!N.menu.some((e) => e.id === id)) delete pedido[id]; });

  function guardar() {
    try { localStorage.setItem(CLAVE_STORAGE, JSON.stringify(pedido)); } catch { /* modo privado */ }
  }

  function cambiarCantidad(id, delta) {
    const nueva = Math.max(0, Math.min(99, (pedido[id] || 0) + delta));
    if (nueva === 0) delete pedido[id]; else pedido[id] = nueva;
    guardar();
    actualizarPedido();
  }

  /* ---------- Menú de empanadas ---------- */
  const grilla = $("#menu-grilla");
  const filtros = $("#filtros");
  const tipos = [...new Set(N.menu.map((e) => e.tipo))];
  const opcionesFiltro = ["Todas", ...tipos];
  if (N.menu.some((e) => e.etiquetas.includes("veggie"))) opcionesFiltro.push("Veggie");
  let filtroActivo = "Todas";

  opcionesFiltro.forEach((nombre) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filtro";
    b.setAttribute("role", "tab");
    b.textContent = nombre;
    b.addEventListener("click", () => { filtroActivo = nombre; renderMenu(); });
    filtros.append(b);
  });

  function coincide(emp) {
    if (filtroActivo === "Todas") return true;
    if (filtroActivo === "Veggie") return emp.etiquetas.includes("veggie");
    return emp.tipo === filtroActivo;
  }

  function renderMenu() {
    $$(".filtro", filtros).forEach((b) => b.setAttribute("aria-selected", String(b.textContent === filtroActivo)));
    grilla.innerHTML = "";
    N.menu.filter(coincide).forEach((emp) => {
      const art = document.createElement("article");
      art.className = "plato";
      art.dataset.id = emp.id;
      art.innerHTML = `
        <div class="plato__cabecera">
          <h3 class="plato__nombre"></h3>
          <span class="plato__precio">${precio.format(emp.precio)}</span>
        </div>
        <p class="plato__desc"></p>
        <ul class="plato__etiquetas">${emp.etiquetas.map((t) => `<li class="etiqueta etiqueta--${t}">${ETIQUETAS[t] || t}</li>`).join("")}</ul>
        <div class="contador" role="group">
          <button type="button" class="contador__boton" data-delta="-1">−</button>
          <output class="contador__valor" aria-live="polite">0</output>
          <button type="button" class="contador__boton" data-delta="1">+</button>
        </div>`;
      $(".plato__nombre", art).textContent = emp.nombre;
      $(".plato__desc", art).textContent = emp.descripcion;
      $(".contador", art).setAttribute("aria-label", `Cantidad de ${emp.nombre}`);
      $('[data-delta="-1"]', art).setAttribute("aria-label", `Quitar una de ${emp.nombre}`);
      $('[data-delta="1"]', art).setAttribute("aria-label", `Sumar una de ${emp.nombre}`);
      grilla.append(art);
    });
    actualizarPedido();
  }

  grilla.addEventListener("click", (e) => {
    const boton = e.target.closest(".contador__boton");
    if (!boton) return;
    cambiarCantidad(boton.closest(".plato").dataset.id, Number(boton.dataset.delta));
  });

  /* ---------- Resumen del pedido ---------- */
  function lineasPedido() {
    return N.menu.filter((e) => pedido[e.id]).map((e) => ({ ...e, cantidad: pedido[e.id] }));
  }

  function actualizarPedido() {
    const lineas = lineasPedido();
    const unidades = lineas.reduce((s, l) => s + l.cantidad, 0);
    const total = lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);

    // Contadores de las tarjetas
    $$(".plato", grilla).forEach((art) => {
      const cant = pedido[art.dataset.id] || 0;
      $(".contador__valor", art).textContent = cant;
      art.classList.toggle("plato--elegido", cant > 0);
      $('[data-delta="-1"]', art).disabled = cant === 0;
    });

    // Lista
    const lista = $("#pedido-lista");
    lista.innerHTML = "";
    lineas.forEach((l) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="pedido__cant">${l.cantidad}×</span> <span class="pedido__nombre"></span>
        <span class="pedido__subtotal">${precio.format(l.cantidad * l.precio)}</span>
        <button type="button" class="pedido__quitar">Quitar</button>`;
      $(".pedido__nombre", li).textContent = l.nombre;
      $(".pedido__quitar", li).setAttribute("aria-label", `Quitar ${l.nombre} del pedido`);
      $(".pedido__quitar", li).addEventListener("click", () => cambiarCantidad(l.id, -l.cantidad));
      lista.append(li);
    });
    $("#pedido-vacio").hidden = unidades > 0;
    const totalEl = $("#pedido-total");
    totalEl.hidden = unidades === 0;
    totalEl.innerHTML = `${unidades} empanada${unidades === 1 ? "" : "s"} · Total estimado <strong>${precio.format(total)}</strong>`;

    // Barra flotante
    $("#barra-pedido").hidden = unidades === 0;
    $("#barra-cantidad").textContent = `🥟 ${unidades} · ${precio.format(total)}`;
  }

  /* ---------- Formulario de pedido → WhatsApp ---------- */
  const form = $("#form-pedido");
  const campoDireccion = $("#campo-direccion");
  form.addEventListener("change", (e) => {
    if (e.target.name === "modalidad") {
      const envio = e.target.value === "Envío a domicilio";
      campoDireccion.hidden = !envio;
      $("#direccion").required = envio;
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const estado = $("#pedido-estado");
    const lineas = lineasPedido();
    const datos = new FormData(form);
    const nombre = datos.get("nombre").trim();
    const modalidad = datos.get("modalidad");
    const direccion = (datos.get("direccion") || "").trim();
    const comentarios = datos.get("comentarios").trim();

    let error = "";
    if (!lineas.length) error = "Sumá al menos una empanada del menú.";
    else if (!nombre) { error = "Contanos tu nombre."; $("#nombre").focus(); }
    else if (modalidad === "Envío a domicilio" && !direccion) { error = "Falta la dirección de entrega."; $("#direccion").focus(); }
    if (error) { estado.textContent = error; estado.className = "formulario__estado error"; return; }

    const total = lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);
    const texto = [
      `¡Hola ${N.nombre}! Soy ${nombre} y quiero hacer este pedido:`,
      "",
      ...lineas.map((l) => `• ${l.cantidad} × ${l.nombre}`),
      "",
      `Total estimado: ${precio.format(total)}`,
      `Modalidad: ${modalidad}${direccion && modalidad === "Envío a domicilio" ? ` — ${direccion}` : ""}`,
      comentarios ? `Comentarios: ${comentarios}` : "",
    ].filter((linea, i, arr) => linea !== "" || arr[i - 1] !== "").join("\n").trim();

    window.open(linkWhatsApp(texto), "_blank", "noopener");
    estado.textContent = "¡Listo! Se abrió WhatsApp con tu pedido. Solo falta tocar Enviar.";
    estado.className = "formulario__estado ok";
  });

  /* ---------- Horarios y "Abierto ahora" ---------- */
  const aMinutos = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  // Un tramo que cierra "después" de medianoche (ej. 19:30–00:30) termina al día siguiente.
  const finTramo = ([ini, fin]) => (aMinutos(fin) <= aMinutos(ini) ? aMinutos(fin) + 1440 : aMinutos(fin));

  function ahoraEnElLocal() {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: N.zonaHoraria, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const p = Object.fromEntries(partes.map((x) => [x.type, x.value]));
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    return { dia, minutos: Number(p.hour) * 60 + Number(p.minute) };
  }

  function calcularEstado() {
    const { dia, minutos } = ahoraEnElLocal();
    const hoy = N.horarios[dia] || [];
    const ayer = N.horarios[(dia + 6) % 7] || [];

    const abiertoHoy = hoy.find((t) => minutos >= aMinutos(t[0]) && minutos < finTramo(t));
    const abiertoAyer = ayer.find((t) => finTramo(t) > 1440 && minutos + 1440 < finTramo(t));
    const tramo = abiertoHoy || abiertoAyer;
    if (tramo) return { abierto: true, texto: `Abierto ahora · cierra a las ${tramo[1]} h`, dia };

    const proximoHoy = hoy.find((t) => aMinutos(t[0]) > minutos);
    if (proximoHoy) return { abierto: false, texto: `Cerrado ahora · abre hoy a las ${proximoHoy[0]} h`, dia };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      const tramos = N.horarios[d] || [];
      if (tramos.length) {
        const cuando = i === 1 ? "mañana" : `el ${DIAS[d].toLowerCase()}`;
        return { abierto: false, texto: `Cerrado ahora · abre ${cuando} a las ${tramos[0][0]} h`, dia };
      }
    }
    return { abierto: false, texto: "Cerrado", dia };
  }

  function renderHorarios() {
    const estado = calcularEstado();
    $$("#estado-hero, #estado-horarios").forEach((el) => {
      el.hidden = false;
      el.textContent = estado.texto;
      el.classList.toggle("estado--abierto", estado.abierto);
    });

    const tbody = $("#tabla-horarios");
    tbody.innerHTML = "";
    ORDEN_DIAS.forEach((d) => {
      const tramos = N.horarios[d] || [];
      const tr = document.createElement("tr");
      if (d === estado.dia) { tr.className = "hoy"; tr.setAttribute("aria-current", "date"); }
      tr.innerHTML = `<th scope="row">${DIAS[d]}${d === estado.dia ? ' <span class="hoy__marca">Hoy</span>' : ""}</th>
        <td>${tramos.length ? tramos.map((t) => `${t[0]} a ${t[1]}`).join("<br>") : "Cerrado"}</td>`;
      tbody.append(tr);
    });
  }

  renderMenu();
  renderHorarios();
  setInterval(renderHorarios, 60 * 1000);
})();
