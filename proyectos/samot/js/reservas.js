// SAMOT: formulario de reservas.
// Mientras URL_SCRIPT_RESERVAS esté vacía (datos.js), funciona en modo demostración: no guarda ni manda mails.

const form = document.getElementById('form-reserva');
const selectPersonas = document.getElementById('personas');
const inputFecha = document.getElementById('fecha');
const contTurnos = document.getElementById('turnos');
const ayudaTurnos = document.getElementById('turnos-ayuda');
const estado = document.getElementById('estado-reserva');
const botonReservar = document.getElementById('boton-reservar');
const modoDemo = URL_SCRIPT_RESERVAS === '';

/* ---------- Preparar el formulario ---------- */

for (let i = 1; i <= RESERVAS.maxPersonas; i++) {
  const op = document.createElement('option');
  op.value = i;
  op.textContent = i === 1 ? '1 persona' : `${i} personas`;
  if (i === 2) op.selected = true;
  selectPersonas.append(op);
}
document.getElementById('max-personas').textContent = RESERVAS.maxPersonas;
document.getElementById('link-grupos').href =
  `mailto:${CONTACTO.email}?subject=${encodeURIComponent('Reserva para grupo grande')}`;

// Fecha en formato AAAA-MM-DD con la hora local (toISOString usaría UTC)
function formatoFecha(fecha) {
  const a = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

// "2026-12-05" -> Date local (new Date("2026-12-05") la tomaría en UTC)
function leerFecha(texto) {
  const [a, m, d] = texto.split('-').map(Number);
  return new Date(a, m - 1, d);
}

// Se puede reservar desde hoy hasta el máximo de anticipación
const hoyTexto = formatoFecha(new Date());
const limite = new Date();
limite.setDate(limite.getDate() + RESERVAS.diasAnticipacionMax);
inputFecha.min = hoyTexto;
inputFecha.max = formatoFecha(limite);

/* ---------- Turnos ---------- */

// Todos los turnos de un día, agrupados por franja (almuerzo / cena).
// Si el día es hoy, solo los que empiezan dentro de al menos RESERVAS.minutosAnticipacion.
function turnosDelDia(fecha) {
  const ahora = new Date();
  const esHoy = formatoFecha(fecha) === formatoFecha(ahora);
  const desdeMin = esHoy ? ahora.getHours() * 60 + ahora.getMinutes() + RESERVAS.minutosAnticipacion : 0;

  return HORARIOS[fecha.getDay()].map((franja) => {
    const inicio = aMinutos(franja.desde);
    const ultimo = cierreEnMinutos(franja) - RESERVAS.ultimoTurnoAntesMin;
    const horas = [];
    for (let t = inicio; t <= ultimo; t += RESERVAS.intervaloMin) {
      if (t < desdeMin) continue;
      const h = Math.floor(t / 60) % 24;
      const m = t % 60;
      horas.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
    return { nombre: inicio < 17 * 60 ? 'Almuerzo' : 'Cena', horas };
  }).filter((grupo) => grupo.horas.length > 0);
}

// Le pregunta al script cuántas reservas hay en cada turno de esa fecha.
// Devuelve algo como { "20:00": 3, "21:30": 1 }. Solo cantidades, nunca datos de clientes.
async function obtenerOcupados(fechaTexto) {
  if (modoDemo) return {};
  const resp = await fetch(`${URL_SCRIPT_RESERVAS}?fecha=${encodeURIComponent(fechaTexto)}`);
  if (!resp.ok) throw new Error('No se pudo consultar la disponibilidad');
  const datos = await resp.json();
  return datos.ocupados || {};
}

async function mostrarTurnos() {
  contTurnos.innerHTML = '';
  ayudaTurnos.classList.remove('campo__ayuda--error');
  limpiarError('fecha');

  if (!inputFecha.value) {
    ayudaTurnos.textContent = 'Elegí un día para ver los horarios disponibles.';
    return;
  }

  const fecha = leerFecha(inputFecha.value);
  if (inputFecha.value < inputFecha.min || inputFecha.value > inputFecha.max) {
    mostrarError('fecha', `Podés reservar desde hoy y hasta ${RESERVAS.diasAnticipacionMax} días antes.`);
    ayudaTurnos.textContent = '';
    return;
  }

  const grupos = turnosDelDia(fecha);
  if (grupos.length === 0 && inputFecha.value === hoyTexto && HORARIOS[fecha.getDay()].length > 0) {
    mostrarError('fecha', 'Para hoy ya no quedan horarios. Elegí otro día.');
    ayudaTurnos.textContent = '';
    return;
  }
  if (grupos.length === 0) {
    mostrarError('fecha', `Los ${NOMBRES_DIAS[fecha.getDay()].toLowerCase()} estamos cerrados. Elegí otro día.`);
    ayudaTurnos.textContent = '';
    return;
  }

  ayudaTurnos.textContent = 'Buscando horarios disponibles…';
  let ocupados;
  try {
    ocupados = await obtenerOcupados(inputFecha.value);
  } catch (err) {
    ayudaTurnos.textContent = 'No pudimos cargar los horarios. Probá de nuevo en un momento.';
    ayudaTurnos.classList.add('campo__ayuda--error');
    return;
  }

  let libres = 0;
  grupos.forEach((grupo) => {
    const titulo = document.createElement('p');
    titulo.className = 'turnos__grupo';
    titulo.textContent = grupo.nombre;
    contTurnos.append(titulo);

    grupo.horas.forEach((hora) => {
      const lleno = (ocupados[hora] || 0) >= RESERVAS.cupoPorTurno;
      if (!lleno) libres++;
      const id = 'turno-' + hora.replace(':', '');

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'turno';
      input.value = hora;
      input.id = id;
      input.className = 'turno__radio';
      input.disabled = lleno;

      const label = document.createElement('label');
      label.htmlFor = id;
      label.className = 'turno';
      label.textContent = hora;
      if (lleno) {
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = ' (completo)';
        label.append(sr);
      }
      contTurnos.append(input, label);
    });
  });

  ayudaTurnos.textContent = libres
    ? 'Los horarios tachados ya están completos.'
    : 'Ese día ya no quedan lugares. Probá con otra fecha.';
}

inputFecha.addEventListener('change', mostrarTurnos);

/* ---------- Validación ---------- */

function mostrarError(campo, mensaje) {
  document.getElementById(`${campo}-error`).textContent = mensaje;
  const input = document.getElementById(campo);
  input.closest('.campo').classList.add('campo--error');
  input.setAttribute('aria-invalid', 'true');
}

function limpiarError(campo) {
  document.getElementById(`${campo}-error`).textContent = '';
  const input = document.getElementById(campo);
  input.closest('.campo').classList.remove('campo--error');
  input.removeAttribute('aria-invalid');
}

function validar() {
  let primerError = null;
  ['fecha', 'nombre', 'email'].forEach(limpiarError);
  ayudaTurnos.classList.remove('campo__ayuda--error');

  if (!inputFecha.value) {
    mostrarError('fecha', 'Elegí un día.');
    primerError ??= inputFecha;
  }

  const turno = form.querySelector('input[name="turno"]:checked');
  if (inputFecha.value && !turno) {
    ayudaTurnos.textContent = 'Elegí un horario.';
    ayudaTurnos.classList.add('campo__ayuda--error');
    primerError ??= contTurnos.querySelector('input:not(:disabled)') || inputFecha;
  }

  const nombre = form.nombre.value.trim();
  if (nombre.length < 3) {
    mostrarError('nombre', 'Escribí tu nombre y apellido.');
    primerError ??= form.nombre;
  }

  const email = form.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    mostrarError('email', 'Revisá el email: ahí te mandamos la confirmación.');
    primerError ??= form.email;
  }

  if (primerError) primerError.focus();
  return !primerError;
}

/* ---------- Enviar ---------- */

async function enviarReserva(datos) {
  if (modoDemo) {
    await new Promise((r) => setTimeout(r, 700));
    return { ok: true };
  }
  // text/plain evita el "preflight" de CORS, que Google Apps Script no responde
  const resp = await fetch(URL_SCRIPT_RESERVAS, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(datos),
  });
  if (!resp.ok) throw new Error('Error del servidor');
  return resp.json();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  estado.textContent = '';
  estado.className = 'formulario__estado';
  if (!validar()) return;

  const datos = {
    fecha: inputFecha.value,
    turno: form.querySelector('input[name="turno"]:checked').value,
    personas: Number(selectPersonas.value),
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    telefono: form.telefono.value.trim(),
    comentarios: form.comentarios.value.trim(),
    sitioWeb: form.sitioWeb.value, // campo trampa: si viene lleno, es un robot
  };

  botonReservar.disabled = true;
  botonReservar.textContent = 'Confirmando…';

  try {
    const resultado = await enviarReserva(datos);
    if (resultado.ok) {
      mostrarConfirmacion(datos);
    } else if (resultado.motivo === 'lleno' || resultado.motivo === 'turno') {
      estado.textContent = resultado.motivo === 'lleno'
        ? 'Justo se ocupó ese horario. Elegí otro, por favor.'
        : 'Ese horario ya no está disponible. Elegí otro, por favor.';
      estado.classList.add('formulario__estado--error');
      await mostrarTurnos();
    } else {
      throw new Error(resultado.motivo || 'Error');
    }
  } catch (err) {
    estado.textContent = `No pudimos guardar la reserva. Probá de nuevo o escribinos a ${CONTACTO.email}.`;
    estado.classList.add('formulario__estado--error');
  } finally {
    botonReservar.disabled = false;
    botonReservar.textContent = 'Confirmar reserva';
  }
});

function mostrarConfirmacion(datos) {
  const fecha = leerFecha(datos.fecha).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).replace(',', '');
  const personas = datos.personas === 1 ? '1 persona' : `${datos.personas} personas`;

  const caja = document.createElement('div');
  caja.className = 'confirmacion';
  caja.setAttribute('tabindex', '-1');
  caja.innerHTML = `
    <h3>¡Reserva confirmada!</h3>
    <p></p>
    <p class="confirmacion__mail"></p>
    <button type="button" class="boton boton--secundario">Hacer otra reserva</button>
  `;
  const [detalle, mail] = caja.querySelectorAll('p');
  // textContent (y no innerHTML) para no interpretar lo que escribió el usuario
  detalle.textContent = `${datos.nombre}, te esperamos el ${fecha} a las ${datos.turno} h, mesa para ${personas}.`;
  mail.textContent = modoDemo
    ? 'Modo demostración: la reserva no se guardó ni se envió ningún mail.'
    : `Te mandamos la confirmación a ${datos.email}. Si no podés venir, ahí tenés un link para cancelar.`;

  caja.querySelector('button').addEventListener('click', () => {
    caja.remove();
    form.reset();
    selectPersonas.value = '2';
    mostrarTurnos();
    form.hidden = false;
    selectPersonas.focus();
  });

  form.hidden = true;
  form.after(caja);
  caja.focus();
}
