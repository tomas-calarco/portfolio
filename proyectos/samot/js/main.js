// SAMOT: navegación, datos de contacto, horarios y botón de PDF.

// "20:30" -> 1230 minutos
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// Devuelve el cierre en minutos, sumando un día si cierra después de medianoche
function cierreEnMinutos(franja) {
  const desde = aMinutos(franja.desde);
  let hasta = aMinutos(franja.hasta);
  if (hasta <= desde) hasta += 24 * 60;
  return hasta;
}

/* ---------- Navegación ---------- */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('nav-toggle');

function cerrarMenu() {
  nav.classList.remove('nav--abierta');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.querySelector('.sr-only').textContent = 'Abrir menú';
}

navToggle.addEventListener('click', () => {
  const abierto = nav.classList.toggle('nav--abierta');
  navToggle.setAttribute('aria-expanded', String(abierto));
  navToggle.querySelector('.sr-only').textContent = abierto ? 'Cerrar menú' : 'Abrir menú';
});

// Cerrar el menú al elegir un link o al apretar Escape
document.querySelectorAll('#nav-menu a').forEach((link) => link.addEventListener('click', cerrarMenu));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('nav--abierta')) {
    cerrarMenu();
    navToggle.focus();
  }
});

// En la portada, la barra se vuelve sólida al bajar
if (!nav.classList.contains('nav--solida')) {
  const actualizarNav = () => nav.classList.toggle('nav--solida', window.scrollY > 40);
  actualizarNav();
  window.addEventListener('scroll', actualizarNav, { passive: true });
}

/* ---------- Datos de contacto ---------- */
function completarContacto(id, tipo) {
  const el = document.getElementById(id);
  if (!el) return;
  const valor = CONTACTO[tipo];
  el.textContent = valor;
  if (tipo === 'telefono') el.href = 'tel:' + valor.replace(/[^+\d]/g, '');
  if (tipo === 'email') el.href = 'mailto:' + valor;
}
['dato', 'pie'].forEach((prefijo) => {
  completarContacto(prefijo + '-direccion', 'direccion');
  completarContacto(prefijo + '-telefono', 'telefono');
  completarContacto(prefijo + '-email', 'email');
});

/* ---------- Horarios ---------- */
const tablaHorarios = document.getElementById('tabla-horarios');

if (tablaHorarios) {
  const hoy = new Date().getDay();
  // Mostramos la semana empezando el martes, como la lee el cliente
  const orden = [2, 3, 4, 5, 6, 0, 1];

  orden.forEach((dia) => {
    const franjas = HORARIOS[dia];
    const fila = document.createElement('tr');
    if (dia === hoy) fila.classList.add('hoy');
    if (franjas.length === 0) fila.classList.add('cerrado');

    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = NOMBRES_DIAS[dia] + (dia === hoy ? ' (hoy)' : '');

    const td = document.createElement('td');
    td.innerHTML = franjas.length
      ? franjas.map((f) => `${f.desde} a ${f.hasta}`).join('<br>')
      : 'Cerrado';

    fila.append(th, td);
    tablaHorarios.append(fila);
  });

  mostrarEstadoAbierto();
}

// "Abierto ahora" o "Cerrado · abre ..."
function mostrarEstadoAbierto() {
  const el = document.getElementById('estado-abierto');
  const ahora = new Date();
  const dia = ahora.getDay();
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();

  // Franjas de hoy, y las de ayer que cierran después de medianoche
  const ayer = (dia + 6) % 7;
  const abiertoHoy = HORARIOS[dia].some((f) => minutos >= aMinutos(f.desde) && minutos < cierreEnMinutos(f));
  const abiertoDeAyer = HORARIOS[ayer].some((f) => minutos + 24 * 60 < cierreEnMinutos(f));

  if (abiertoHoy || abiertoDeAyer) {
    el.textContent = 'Abierto ahora';
    el.classList.add('estado-abierto--si');
    return;
  }

  // Buscar la próxima apertura en los próximos 7 días
  for (let i = 0; i < 7; i++) {
    const d = (dia + i) % 7;
    const proxima = HORARIOS[d].find((f) => i > 0 || aMinutos(f.desde) > minutos);
    if (proxima) {
      const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + NOMBRES_DIAS[d].toLowerCase();
      el.textContent = `Cerrado · abre ${cuando} a las ${proxima.desde}`;
      return;
    }
  }
  el.textContent = 'Cerrado';
}

/* ---------- Carta en PDF ---------- */
const botonPdf = document.getElementById('boton-pdf');
if (botonPdf) {
  // Abre el diálogo de impresión: ahí se elige "Guardar como PDF"
  botonPdf.addEventListener('click', () => window.print());
}
