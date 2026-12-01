// SAMOT: página para que el cliente cancele su reserva desde el link del mail.
// El link trae un código único (cancelar.html?codigo=...). Sin ese código no se puede ver ni cancelar nada.

const caja = document.getElementById('cancelar');
const titulo = document.getElementById('cancelar-titulo');
const codigo = new URLSearchParams(location.search).get('codigo') || '';

// Reemplaza el contenido de la caja. Los textos van con textContent para no interpretar HTML.
function mostrar({ tituloTexto, parrafos = [], acciones = [] }) {
  if (tituloTexto) titulo.textContent = tituloTexto;
  caja.innerHTML = '';
  parrafos.forEach((texto) => {
    const p = document.createElement('p');
    p.textContent = texto;
    caja.append(p);
  });
  if (acciones.length) {
    const fila = document.createElement('div');
    fila.className = 'cancelar__acciones';
    acciones.forEach((el) => fila.append(el));
    caja.append(fila);
  }
}

function link(texto, href, clase = 'boton boton--secundario') {
  const a = document.createElement('a');
  a.className = clase;
  a.href = href;
  a.textContent = texto;
  return a;
}

function textoFecha(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(a, m - 1, d)
    .toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
    .replace(',', '');
}

function mostrarError(texto) {
  mostrar({
    tituloTexto: 'No encontramos la reserva',
    parrafos: [texto, `Si necesitás ayuda, escribinos a ${CONTACTO.email}.`],
    acciones: [link('Volver al inicio', 'index.html')],
  });
}

async function iniciar() {
  if (URL_SCRIPT_RESERVAS === '') {
    mostrarError('Este sitio está en modo demostración: las reservas no se guardan, así que no hay nada para cancelar.');
    return;
  }
  if (!/^[a-f0-9]{32}$/.test(codigo)) {
    mostrarError('El link no es válido. Revisá que lo hayas copiado completo desde el mail.');
    return;
  }

  let datos;
  try {
    const resp = await fetch(`${URL_SCRIPT_RESERVAS}?codigo=${encodeURIComponent(codigo)}`);
    datos = await resp.json();
  } catch (err) {
    mostrarError('No pudimos conectarnos. Probá de nuevo en un momento.');
    return;
  }

  if (!datos.ok) {
    mostrarError('El link no corresponde a ninguna reserva.');
    return;
  }

  const r = datos.reserva;
  const fecha = textoFecha(r.fecha);
  const resumen = `${fecha[0].toUpperCase() + fecha.slice(1)} a las ${r.turno} h, mesa para ${r.personas === 1 ? '1 persona' : r.personas + ' personas'}.`;

  if (r.estado === 'Cancelada') {
    mostrar({
      tituloTexto: 'Esta reserva ya está cancelada',
      parrafos: [resumen],
      acciones: [link('Hacer una nueva reserva', 'index.html#reservas')],
    });
    return;
  }

  if (r.pasada) {
    mostrar({
      tituloTexto: 'Esta reserva ya pasó',
      parrafos: [resumen],
      acciones: [link('Volver al inicio', 'index.html')],
    });
    return;
  }

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'boton boton--principal';
  boton.textContent = 'Sí, cancelar';
  boton.addEventListener('click', () => cancelar(boton, resumen));

  mostrar({
    tituloTexto: `${r.nombre}, ¿cancelamos tu reserva?`,
    parrafos: [resumen, 'Si la cancelás, el lugar queda libre para otra persona y te llega un mail confirmándolo.'],
    acciones: [boton, link('No, la mantengo', 'index.html')],
  });
  boton.focus();
}

async function cancelar(boton, resumen) {
  boton.disabled = true;
  boton.textContent = 'Cancelando…';
  try {
    const resp = await fetch(URL_SCRIPT_RESERVAS, {
      method: 'POST',
      // text/plain evita el "preflight" de CORS, que Google Apps Script no responde
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ accion: 'cancelar', codigo }),
    });
    const datos = await resp.json();
    if (!datos.ok) throw new Error(datos.motivo);

    mostrar({
      tituloTexto: 'Reserva cancelada',
      parrafos: [resumen, 'Te mandamos un mail confirmando la cancelación. ¡Esperamos verte pronto!'],
      acciones: [link('Hacer una nueva reserva', 'index.html#reservas')],
    });
    titulo.focus();
  } catch (err) {
    boton.disabled = false;
    boton.textContent = 'Sí, cancelar';
    const aviso = document.createElement('p');
    aviso.className = 'formulario__estado formulario__estado--error';
    aviso.textContent = `No pudimos cancelar la reserva. Probá de nuevo o escribinos a ${CONTACTO.email}.`;
    caja.append(aviso);
  }
}

iniciar();
