/* ==========================================================
   PLANOS
   Dibuja el plano de una propiedad en SVG a partir de los
   ambientes, puertas y ventanas de datos.js.
   Uso: contenedor.append(Planos.dibujar(propiedad))
   ========================================================== */
const Planos = (() => {
  const ESCALA = 50;      // unidades del SVG por metro
  // Alto del dibujo de un lote, en unidades. En miniatura es menor para que la letra se vea más grande.
  const ALTO_LOTE = 620;
  const ALTO_LOTE_MINI = 270;
  const SVG = "http://www.w3.org/2000/svg";
  const u = (metros) => Math.round(metros * ESCALA * 100) / 100;
  const enMetros = (n) => n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function crear(etiqueta, atributos = {}, texto) {
    const el = document.createElementNS(SVG, etiqueta);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  const linea = (clase, x1, y1, x2, y2) =>
    crear("line", { class: clase, x1: u(x1), y1: u(y1), x2: u(x2), y2: u(y2) });

  // Punto a una distancia "a" sobre el eje de la pared y "b" hacia el costado.
  const mover = (p, a, b = 0) => (p.eje === "h" ? [p.x + a, p.y + b] : [p.x + b, p.y + a]);

  const contiene = (r, x, y) => x > r.x && x < r.x + r.ancho && y > r.y && y < r.y + r.largo;

  /* Parte cada lado de cada ambiente donde toca a otros y mira qué hay
     del otro lado: si hay otro ambiente es pared interior; si no, exterior. */
  function paredes(cubiertos) {
    const redondear = (n) => Math.round(n * 1000) / 1000;
    const cortes = (campo, medida) =>
      [...new Set(cubiertos.flatMap((r) => [r[campo], r[campo] + r[medida]]).map(redondear))].sort((a, b) => a - b);
    const xs = cortes("x", "ancho");
    const ys = cortes("y", "largo");
    const tramos = new Map();

    const agregar = (eje, fijo, desde, hasta, afuera) => {
      const puntos = (eje === "h" ? xs : ys).filter((c) => c >= redondear(desde) && c <= redondear(hasta));
      for (let i = 0; i < puntos.length - 1; i++) {
        const medio = (puntos[i] + puntos[i + 1]) / 2;
        const [px, py] = eje === "h" ? [medio, fijo + afuera * 0.01] : [fijo + afuera * 0.01, medio];
        const interior = cubiertos.some((r) => contiene(r, px, py));
        tramos.set([eje, redondear(fijo), puntos[i]].join("|"),
          { eje, fijo, desde: puntos[i], hasta: puntos[i + 1], interior });
      }
    };

    for (const r of cubiertos) {
      agregar("h", r.y, r.x, r.x + r.ancho, -1);
      agregar("h", r.y + r.largo, r.x, r.x + r.ancho, 1);
      agregar("v", r.x, r.y, r.y + r.largo, -1);
      agregar("v", r.x + r.ancho, r.y, r.y + r.largo, 1);
    }
    return [...tramos.values()];
  }

  function dibujarPuerta(p) {
    const g = crear("g");
    g.append(linea("plano__hueco", ...mover(p, 0), ...mover(p, p.largo)));
    if (p.paso) return g;
    const bisagra = mover(p, 0);
    const punta = mover(p, 0, p.lado * p.largo);
    const cierre = mover(p, p.largo);
    const giro = (p.eje === "h") === (p.lado === 1) ? 0 : 1;
    g.append(
      linea("plano__hoja", ...bisagra, ...punta),
      crear("path", {
        class: "plano__arco",
        d: `M${punta.map(u).join(" ")} A${u(p.largo)} ${u(p.largo)} 0 0 ${giro} ${cierre.map(u).join(" ")}`,
      }),
    );
    return g;
  }

  function dibujarVentana(v) {
    const g = crear("g");
    g.append(linea("plano__hueco", ...mover(v, 0), ...mover(v, v.largo)));
    for (const b of [-0.06, 0.06]) g.append(linea("plano__ventana", ...mover(v, 0, b), ...mover(v, v.largo, b)));
    for (const a of [0, v.largo]) g.append(linea("plano__ventana", ...mover(v, a, -0.06), ...mover(v, a, 0.06)));
    return g;
  }

  function dibujarNombre(r, k) {
    const cx = u(r.x + r.ancho / 2);
    const cy = u(r.y + r.largo / 2 + (r.correrTexto || 0));
    const entranMedidas = !r.sinMedidas && r.ancho >= 1.75 * k && r.largo >= 1.5 * k;
    // Si el nombre no entra en una línea, va una palabra por línea.
    const palabras = r.nombre.length * 0.19 * k > r.ancho ? r.nombre.split(" ") : [r.nombre];
    const renglones = palabras.map((t) => ["plano__nombre", t]);
    if (entranMedidas) renglones.push(["plano__medida", `${enMetros(r.ancho)} × ${enMetros(r.largo)}`]);
    const g = crear("g");
    renglones.forEach(([clase, texto], i) => {
      const y = cy + (i - (renglones.length - 1) / 2) * 21 * k;
      g.append(crear("text", { class: clase, x: cx, y, "text-anchor": "middle", "dominant-baseline": "central" }, texto));
    });
    return g;
  }

  // Línea de cota con una marca en cada punta, como en un plano real.
  // "fin" es el largo dibujado; "largo", los metros que se escriben.
  function dibujarCota(eje, largo, separacion, k, fin = u(largo)) {
    const g = crear("g");
    const s = separacion;
    const marca = (a) => (eje === "h"
      ? { x1: a - 5, y1: s + 5, x2: a + 5, y2: s - 5 }
      : { x1: s - 5, y1: a + 5, x2: s + 5, y2: a - 5 });
    const recta = eje === "h" ? { x1: 0, y1: s, x2: fin, y2: s } : { x1: s, y1: 0, x2: s, y2: fin };
    g.append(crear("line", { class: "plano__cota", ...recta }));
    for (const a of [0, fin]) g.append(crear("line", { class: "plano__cota", ...marca(a) }));
    const texto = { class: "plano__medida", "text-anchor": "middle" };
    g.append(eje === "h"
      ? crear("text", { ...texto, x: fin / 2, y: s + 4 + 18 * k }, `${enMetros(largo)} m`)
      : crear("text", { ...texto, transform: `translate(${s - 10} ${fin / 2}) rotate(-90)` }, `${enMetros(largo)} m`));
    return g;
  }

  // Metros cubiertos y descubiertos, o los del terreno si es un lote.
  function superficies({ plano, terreno }) {
    if (terreno) return { terreno: terreno.frente * terreno.fondo - (terreno.ochava || 0) ** 2 / 2 };
    const sumar = (lista) => Math.round(lista.reduce((t, r) => t + r.ancho * r.largo, 0) * 10) / 10;
    return {
      cubierta: sumar(plano.ambientes.filter((r) => !r.exterior)),
      descubierta: sumar(plano.ambientes.filter((r) => r.exterior)),
    };
  }

  // Arma el SVG vacío con su texto alternativo. "k" agranda la letra en
  // los planos anchos, para que se lea igual en todos.
  function lienzo(propiedad, anchoTotal, altoTotal, detalle, k) {
    const idTitulo = `plano-titulo-${propiedad.id}`;
    const idDetalle = `plano-detalle-${propiedad.id}`;
    const margen = 28 + 22 * k;
    const svg = crear("svg", {
      class: "plano",
      viewBox: `${-margen} -8 ${anchoTotal + margen + 8} ${altoTotal + margen + 8}`,
      role: "img",
      "aria-labelledby": `${idTitulo} ${idDetalle}`,
    });
    svg.style.setProperty("--plano-letra", k);
    svg.append(
      crear("title", { id: idTitulo }, `Plano: ${propiedad.titulo}`),
      crear("desc", { id: idDetalle }, detalle),
    );
    return svg;
  }

  // Lote: contorno del terreno (con la esquina cortada si tiene ochava) y la calle.
  function dibujarLote(propiedad, miniatura) {
    const { frente, fondo, ochava = 0 } = propiedad.terreno;
    const alto = miniatura ? ALTO_LOTE_MINI : ALTO_LOTE;
    const porMetro = alto / fondo;
    const [w, h, c] = [frente * porMetro, alto, ochava * porMetro];
    const calle = 54;
    const total = superficies(propiedad).terreno;
    const metros = `${total.toLocaleString("es-AR")} m²`;
    const lateral = ochava ? calle : 0;
    const svg = lienzo(propiedad, w + lateral, h + calle + 16,
      `Terreno de ${enMetros(frente)} metros de frente por ${enMetros(fondo)} de fondo, ${metros}`
      + (ochava ? `, en esquina, con una ochava de ${enMetros(ochava)} metros por lado.` : "."), 1);
    const texto = (clase, x, y, contenido, extra = {}) =>
      crear("text", { class: clase, x, y, "text-anchor": "middle", "dominant-baseline": "central", ...extra }, contenido);

    svg.append(
      crear("path", { class: "plano__terreno", d: `M0 0 H${w} V${h - c} L${w - c} ${h} H0 Z` }),
      texto("plano__nombre", w / 2, h / 2 - 12, "Terreno"),
      texto("plano__medida", w / 2, h / 2 + 12, metros),
      texto("plano__medida", w / 2, h + 34, "Calle"),
      crear("line", { class: "plano__cordon", x1: 0, y1: h + 14, x2: w - c, y2: h + 14 }),
    );
    if (ochava) {
      svg.append(
        crear("line", { class: "plano__cordon", x1: w + 14, y1: 0, x2: w + 14, y2: h - c }),
        texto("plano__medida", 0, 0, "Calle", { transform: `translate(${w + 34} ${h / 2}) rotate(90)` }),
        texto("plano__medida", w - c / 2 - 34, h - c / 2 - 20, "Ochava"),
      );
    }
    svg.append(dibujarCota("h", frente, h + calle + 4, 1, w), dibujarCota("v", fondo, -18, 1, h));
    return svg;
  }

  function dibujar(propiedad, { miniatura = false } = {}) {
    if (propiedad.terreno) return dibujarLote(propiedad, miniatura);
    const { ambientes, puertas, ventanas } = propiedad.plano;
    const ancho = Math.max(...ambientes.map((r) => r.x + r.ancho));
    const largo = Math.max(...ambientes.map((r) => r.y + r.largo));
    const k = Math.min(1.5, Math.max(0.75, ancho / 8));
    const detalle = ambientes
      .map((r) => `${r.nombre}: ${enMetros(r.ancho)} por ${enMetros(r.largo)} metros`).join("; ");
    const svg = lienzo(propiedad, u(ancho), u(largo), `${detalle}.`, k);

    const rect = (r, clase) =>
      crear("rect", { class: clase, x: u(r.x), y: u(r.y), width: u(r.ancho), height: u(r.largo) });
    svg.append(...ambientes.filter((r) => r.exterior).map((r) => rect(r, "plano__exterior")));

    const cubiertos = ambientes.filter((r) => !r.exterior);
    const tramos = paredes(cubiertos).sort((a, b) => Number(b.interior) - Number(a.interior));
    for (const t of tramos) {
      const puntos = t.eje === "h" ? [t.desde, t.fijo, t.hasta, t.fijo] : [t.fijo, t.desde, t.fijo, t.hasta];
      svg.append(linea(t.interior ? "plano__pared" : "plano__pared plano__pared--exterior", ...puntos));
    }

    svg.append(
      ...puertas.map(dibujarPuerta),
      ...ventanas.map(dibujarVentana),
      ...ambientes.map((r) => dibujarNombre(r, k)),
      dibujarCota("h", ancho, u(largo) + 18, k),
      dibujarCota("v", largo, -18, k),
    );
    return svg;
  }

  return { dibujar, superficies, enMetros };
})();
