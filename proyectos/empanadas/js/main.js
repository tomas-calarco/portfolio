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
  // Cada línea del pedido se guarda como "id|cocción" (ej. "carne-cuchillo|frita"),
  // así se puede pedir la misma variedad al horno y frita a la vez.
  const COCCIONES = ["horno", "frita"];
  const coccionesDe = (emp) => emp.etiquetas.filter((t) => COCCIONES.includes(t));
  const clave = (emp, coccion) => `${emp.id}|${coccion || ""}`;
  // Cocción elegida en cada tarjeta (por defecto, la primera que ofrece).
  const coccionElegida = Object.fromEntries(N.menu.map((e) => [e.id, coccionesDe(e)[0] || ""]));

  let guardado = {};
  try { guardado = JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || {}; } catch { guardado = {}; }
  // Pasa pedidos guardados con el formato viejo (sin cocción) y descarta
  // variedades o cocciones que ya no estén en el menú.
  const pedido = {};
  Object.entries(guardado).forEach(([k, cant]) => {
    const [id, coc] = k.split("|");
    const emp = N.menu.find((e) => e.id === id);
    if (!emp) return;
    const opciones = coccionesDe(emp);
    const coccion = opciones.includes(coc) ? coc : opciones[0] || "";
    pedido[clave(emp, coccion)] = (pedido[clave(emp, coccion)] || 0) + cant;
  });

  function guardar() {
    try { localStorage.setItem(CLAVE_STORAGE, JSON.stringify(pedido)); } catch { /* modo privado */ }
  }

  function cambiarCantidad(k, delta) {
    const nueva = Math.max(0, Math.min(99, (pedido[k] || 0) + delta));
    if (nueva === 0) delete pedido[k]; else pedido[k] = nueva;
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
        <ul class="plato__etiquetas">${emp.etiquetas
          .filter((t) => !(coccionesDe(emp).length > 1 && COCCIONES.includes(t)))
          .map((t) => `<li class="etiqueta etiqueta--${t}">${ETIQUETAS[t] || t}</li>`).join("")}</ul>
        ${coccionesDe(emp).length > 1 ? `
        <fieldset class="coccion">
          <legend class="visually-hidden">¿Cómo querés la de ${emp.nombre}?</legend>
          ${coccionesDe(emp).map((c) => `
            <label class="coccion__opcion">
              <input type="radio" name="coccion-${emp.id}" value="${c}" ${coccionElegida[emp.id] === c ? "checked" : ""}>
              <span>${ETIQUETAS[c]}</span>
            </label>`).join("")}
        </fieldset>` : ""}
        <p class="plato__resumen" hidden></p>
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
    const emp = N.menu.find((x) => x.id === boton.closest(".plato").dataset.id);
    cambiarCantidad(clave(emp, coccionElegida[emp.id]), Number(boton.dataset.delta));
  });

  // Cambiar entre "Al horno" y "Frita": el contador pasa a mostrar esa cocción.
  grilla.addEventListener("change", (e) => {
    if (!e.target.name || !e.target.name.startsWith("coccion-")) return;
    coccionElegida[e.target.closest(".plato").dataset.id] = e.target.value;
    actualizarPedido();
  });

  /* ---------- Resumen del pedido ---------- */
  function lineasPedido() {
    const lineas = [];
    N.menu.forEach((emp) => {
      const opciones = coccionesDe(emp);
      (opciones.length ? opciones : [""]).forEach((coccion) => {
        const cantidad = pedido[clave(emp, coccion)];
        if (!cantidad) return;
        // Solo se aclara la cocción si la variedad se puede pedir de las dos formas.
        const detalle = opciones.length > 1 ? ` (${ETIQUETAS[coccion].toLowerCase()})` : "";
        lineas.push({ ...emp, clave: clave(emp, coccion), coccion, cantidad, nombre: emp.nombre + detalle });
      });
    });
    return lineas;
  }

  function actualizarPedido() {
    const lineas = lineasPedido();
    const unidades = lineas.reduce((s, l) => s + l.cantidad, 0);
    const total = lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);

    // Contadores de las tarjetas
    $$(".plato", grilla).forEach((art) => {
      const emp = N.menu.find((x) => x.id === art.dataset.id);
      const cant = pedido[clave(emp, coccionElegida[emp.id])] || 0;
      $(".contador__valor", art).textContent = cant;
      $('[data-delta="-1"]', art).disabled = cant === 0;

      // Lo que ya hay en el pedido de esta variedad (ej. "En tu pedido: 2 al horno · 1 frita")
      const opciones = coccionesDe(emp);
      const nombreCoccion = (c, n) => (c === "horno" ? "al horno" : n === 1 ? "frita" : "fritas");
      const partes = opciones.length > 1
        ? opciones.filter((c) => pedido[clave(emp, c)]).map((c) => `${pedido[clave(emp, c)]} ${nombreCoccion(c, pedido[clave(emp, c)])}`)
        : [];
      const resumen = $(".plato__resumen", art);
      resumen.hidden = partes.length === 0;
      resumen.textContent = partes.length ? `En tu pedido: ${partes.join(" · ")}` : "";
      art.classList.toggle("plato--elegido", lineas.some((l) => l.id === emp.id));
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
      $(".pedido__quitar", li).addEventListener("click", () => cambiarCantidad(l.clave, -l.cantidad));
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
  const campoHorario = $("#campo-horario");
  form.addEventListener("change", (e) => {
    if (e.target.name === "modalidad") {
      const envio = e.target.value === "Envío a domicilio";
      campoDireccion.hidden = !envio;
      $("#direccion").required = envio;
      $("#horario-etiqueta").textContent = envio ? "Horario de entrega" : "Horario de retiro";
    }
    if (e.target.name === "cuando") {
      const elegir = e.target.value === "horario";
      if (elegir) renderTurnos();
      campoHorario.hidden = !elegir;
      actualizarAyudaCuando();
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
    const elegirHorario = datos.get("cuando") === "horario";
    const selectHorario = $("#horario");
    const horario = elegirHorario ? selectHorario.selectedOptions[0]?.dataset.texto : "";

    let error = "";
    if (!lineas.length) error = "Sumá al menos una empanada del menú.";
    else if (!nombre) { error = "Contanos tu nombre."; $("#nombre").focus(); }
    else if (modalidad === "Envío a domicilio" && !direccion) { error = "Falta la dirección de entrega."; $("#direccion").focus(); }
    else if (elegirHorario && !horario) {
      error = selectHorario.disabled ? "Hoy ya no quedan horarios: elegí \"Lo antes posible\"." : "Elegí un horario.";
      selectHorario.focus();
    }
    if (error) { estado.textContent = error; estado.className = "formulario__estado error"; return; }

    const total = lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);
    const texto = [
      `¡Hola ${N.nombre}! Soy ${nombre} y quiero hacer este pedido:`,
      "",
      ...lineas.map((l) => `• ${l.cantidad} × ${l.nombre}`),
      "",
      `Total estimado: ${precio.format(total)}`,
      `Modalidad: ${modalidad}${direccion && modalidad === "Envío a domicilio" ? ` — ${direccion}` : ""}`,
      `${modalidad === "Envío a domicilio" ? "Entrega" : "Retiro"}: ${horario || "lo antes posible"}`,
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

  /* ---------- Turnos para retiro / entrega ---------- */
  // Arma la lista de horarios posibles, solo para hoy: cada 15 minutos dentro de los
  // horarios del local. El primer horario de cada turno es 30 minutos después de que
  // abre, y nunca antes de 30 minutos desde ahora (el tiempo para prepararlo).
  const PASO_TURNOS = 15;
  const DEMORA_MINIMA = 30;
  const formatoHora = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  function calcularTurnos() {
    const { dia, minutos } = ahoraEnElLocal();
    const turnos = [];
    (N.horarios[dia] || []).forEach((t) => {
      const primero = Math.max(aMinutos(t[0]), minutos) + DEMORA_MINIMA;
      const desde = Math.ceil(primero / PASO_TURNOS) * PASO_TURNOS;
      for (let m = desde; m < finTramo(t); m += PASO_TURNOS) turnos.push(m);
    });
    return turnos.length ? [{ nombreDia: "Hoy", turnos }] : [];
  }

  function renderTurnos() {
    const select = $("#horario");
    const anterior = select.value;
    select.innerHTML = "";
    const grupos = calcularTurnos();
    // Si hoy ya no quedan horarios, se avisa y solo queda "lo antes posible".
    select.disabled = grupos.length === 0;
    if (!grupos.length) {
      const op = document.createElement("option");
      op.textContent = "Hoy ya no quedan horarios disponibles";
      select.append(op);
    }
    grupos.forEach(({ nombreDia, turnos }) => {
      const grupo = document.createElement("optgroup");
      grupo.label = nombreDia;
      turnos.forEach((m) => {
        const op = document.createElement("option");
        op.value = `${nombreDia}-${m}`;
        op.textContent = `${nombreDia} ${formatoHora(m)} h`;
        op.dataset.texto = `${nombreDia.toLowerCase()} a las ${formatoHora(m)} h`;
        grupo.append(op);
      });
      select.append(grupo);
    });
    if ([...select.options].some((o) => o.value === anterior)) select.value = anterior;
  }

  // Aviso si se elige "lo antes posible" con el local cerrado.
  function actualizarAyudaCuando() {
    const est = calcularEstado();
    const ayuda = $("#ayuda-cuando");
    ayuda.hidden = est.abierto || form.elements.cuando.value === "horario";
    ayuda.textContent = est.abierto ? "" : `${est.texto.replace("Cerrado ahora · ", "El local está cerrado: ")}. Lo preparamos apenas abra.`;
  }

  renderMenu();
  renderHorarios();
  actualizarAyudaCuando();
  setInterval(() => { renderHorarios(); actualizarAyudaCuando(); if (!campoHorario.hidden) renderTurnos(); }, 60 * 1000);
})();
