/**
 * SAMOT: panel de reservas para el personal (servidor).
 *
 * Es un proyecto de Apps Script APARTE del de reservas, y se publica con acceso "Solo yo".
 * Así, estas funciones (ver datos de clientes, cancelar, cargar reservas) no existen
 * en la dirección pública que usa el sitio. La guía está en apps-script/guia-panel.md.
 *
 * No tiene claves ni contraseñas: el acceso lo controla Google con tu cuenta.
 */

// ---------- Configuración ----------

// Pegá acá el ID de la planilla de reservas (está en su dirección, entre /d/ y /edit).
// No es una clave: sin permiso sobre la planilla, el ID no sirve para nada.
// En el repositorio queda vacío a propósito.
const ID_PLANILLA = 'PEGAR_ID_DE_LA_PLANILLA';

// Tiene que coincidir con el script de reservas (apps-script/codigo.gs) y con js/datos.js
const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';
const NOMBRE_HOJA = 'Reservas';
const CUPO_POR_TURNO = 3;
const MAX_PERSONAS = 5;
const INTERVALO_MIN = 30;
const ULTIMO_TURNO_ANTES_MIN = 90;
const URL_SITIO = 'https://tomas-calarco.github.io/portfolio/proyectos/samot/';

// PLACEHOLDER: mismos horarios que el sitio (0 domingo … 6 sábado)
const HORARIOS = {
  0: [{ desde: '12:00', hasta: '16:00' }],
  1: [],
  2: [{ desde: '20:00', hasta: '00:00' }],
  3: [{ desde: '20:00', hasta: '00:00' }],
  4: [{ desde: '20:00', hasta: '00:00' }],
  5: [{ desde: '12:00', hasta: '16:00' }, { desde: '20:00', hasta: '01:00' }],
  6: [{ desde: '12:00', hasta: '16:00' }, { desde: '20:00', hasta: '01:00' }],
};

// PLACEHOLDER: datos que aparecen en los mails
const RESTAURANTE = {
  nombre: 'SAMOT',
  direccion: 'Av. Ejemplo 1234, Palermo, CABA',
  telefono: '+54 11 0000-0000',
};

const COLUMNAS = ['Creada', 'Fecha', 'Turno', 'Personas', 'Nombre', 'Email', 'Teléfono', 'Comentarios', 'Estado', 'Código'];
const COL = {};
COLUMNAS.forEach((nombre, i) => { COL[nombre] = i + 1; });

// ---------- Página ----------

function doGet() {
  return HtmlService.createHtmlOutputFromFile('panel')
    .setTitle('SAMOT · Panel de reservas')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ---------- Funciones que llama la página (google.script.run) ----------

// Todo lo de un día: turnos con su cupo y las reservas de cada uno
function panelDia(fecha) {
  if (!esFecha(fecha)) throw new Error('Fecha inválida');
  const diaSemana = diaDeLaSemana(fecha);
  const turnos = turnosDelDia(diaSemana);

  const porTurno = {};
  turnos.forEach((t) => { porTurno[t.hora] = []; });
  const fueraDeHorario = [];

  leerTodas().forEach((r) => {
    if (r.fecha !== fecha) return;
    (porTurno[r.turno] || fueraDeHorario).push(r);
  });

  let reservas = 0;
  let personas = 0;
  let llegaron = 0;
  const resultado = turnos.map((t) => {
    const lista = porTurno[t.hora].sort((a, b) => orden(a) - orden(b));
    const activas = lista.filter((r) => r.estado !== 'Cancelada');
    reservas += activas.length;
    activas.forEach((r) => {
      personas += r.personas;
      if (r.estado === 'Llegó') llegaron++;
    });
    return { hora: t.hora, grupo: t.grupo, ocupados: activas.length, reservas: lista };
  });

  return {
    fecha: fecha,
    hoy: hoyTexto(),
    cerrado: turnos.length === 0,
    cupo: CUPO_POR_TURNO,
    maxPersonas: MAX_PERSONAS,
    turnos: resultado,
    fueraDeHorario: fueraDeHorario,
    totales: { reservas: reservas, personas: personas, llegaron: llegaron },
  };
}

// Cambia el estado de una reserva: 'Cancelada', 'Llegó' o 'Confirmada'
function panelCambiarEstado(clave, nuevo) {
  if (['Cancelada', 'Llegó', 'Confirmada'].indexOf(nuevo) === -1) throw new Error('Estado inválido');

  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  let reserva;
  try {
    reserva = verificarClave(clave);
    if (reserva.estado === nuevo) return { ok: true };
    if (reserva.estado === 'Cancelada' && nuevo !== 'Cancelada') {
      // Reactivar una cancelada podría pasar el cupo: se controla
      const ocupados = leerTodas().filter((r) =>
        r.fecha === reserva.fecha && r.turno === reserva.turno && r.estado !== 'Cancelada').length;
      if (ocupados >= CUPO_POR_TURNO) return { ok: false, motivo: 'Ese turno ya está completo.' };
    }
    hoja().getRange(reserva.fila, COL.Estado).setValue(nuevo);
    SpreadsheetApp.flush();
  } finally {
    candado.releaseLock();
  }

  // Un cambio hecho por un script no dispara el aviso automático de la planilla,
  // así que el mail de cancelación lo manda el panel
  if (nuevo === 'Cancelada' && reserva.email && reserva.fecha >= hoyTexto()) {
    intentarMail(() => mailCancelacionLocal(reserva));
  }
  return { ok: true };
}

// Carga una reserva a mano (por ejemplo, las que entran por teléfono)
// Nota: el candado de este panel y el del script de reservas son distintos (son dos proyectos).
// Si justo en el mismo segundo se reserva online el último lugar y también se carga a mano,
// podría quedar una reserva de más. Es muy poco probable; si pasa, se ve en el panel y se cancela una.
function panelCrear(d) {
  const error = validarManual(d);
  if (error) return { ok: false, motivo: error };

  const codigo = Utilities.getUuid().replace(/-/g, '');
  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    const ocupados = leerTodas().filter((r) =>
      r.fecha === d.fecha && r.turno === d.turno && r.estado !== 'Cancelada').length;
    if (ocupados >= CUPO_POR_TURNO) return { ok: false, motivo: 'Ese turno ya está completo.' };

    hoja().appendRow([
      Utilities.formatDate(new Date(), ZONA_HORARIA, 'yyyy-MM-dd HH:mm'),
      d.fecha,
      d.turno,
      Number(d.personas),
      seguro(d.nombre),
      seguro(d.email),
      seguro(d.telefono),
      seguro(d.comentarios ? 'Cargada en el local · ' + d.comentarios : 'Cargada en el local'),
      'Confirmada',
      codigo,
    ]);
    hoja().getRange(hoja().getLastRow(), COL.Estado).setDataValidation(reglaEstado());
    SpreadsheetApp.flush();
  } finally {
    candado.releaseLock();
  }

  if (d.email) intentarMail(() => mailConfirmacion(d, codigo));
  return { ok: true };
}

// ---------- Planilla ----------

function hoja() {
  return SpreadsheetApp.openById(ID_PLANILLA).getSheetByName(NOMBRE_HOJA);
}

function reglaEstado() {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(['Confirmada', 'Llegó', 'Cancelada'], true)
    .setAllowInvalid(false)
    .build();
}

function leerTodas() {
  const filas = hoja().getDataRange().getDisplayValues();
  const lista = [];
  for (let i = 1; i < filas.length; i++) {
    const v = filas[i];
    lista.push({
      fila: i + 1,
      creada: v[COL.Creada - 1],
      fecha: v[COL.Fecha - 1],
      turno: v[COL.Turno - 1],
      personas: Number(v[COL.Personas - 1]) || 0,
      nombre: limpiar(v[COL.Nombre - 1]),
      email: limpiar(v[COL.Email - 1]),
      telefono: limpiar(v[COL['Teléfono'] - 1]),
      comentarios: limpiar(v[COL.Comentarios - 1]),
      estado: v[COL.Estado - 1] || 'Confirmada',
    });
  }
  return lista;
}

// Antes de tocar una fila, se comprueba que siga siendo la misma reserva
// (alguien pudo haber borrado o movido filas en la planilla mientras tanto)
function verificarClave(clave) {
  const fila = Number(clave && clave.fila);
  const total = hoja().getLastRow();
  if (!Number.isInteger(fila) || fila < 2 || fila > total) throw new Error('La reserva ya no existe. Actualizá el panel.');
  const r = leerTodas()[fila - 2];
  if (r.fecha !== clave.fecha || r.turno !== clave.turno || r.nombre !== clave.nombre) {
    throw new Error('La planilla cambió. Actualizá el panel y probá de nuevo.');
  }
  return r;
}

// ---------- Ayudas ----------

function hoyTexto() {
  return Utilities.formatDate(new Date(), ZONA_HORARIA, 'yyyy-MM-dd');
}

function esFecha(texto) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(texto || ''));
}

function diaDeLaSemana(fecha) {
  const p = fecha.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]).getDay();
}

function aMinutos(hora) {
  const p = hora.split(':').map(Number);
  return p[0] * 60 + p[1];
}

function turnosDelDia(diaSemana) {
  const turnos = [];
  HORARIOS[diaSemana].forEach((franja) => {
    const inicio = aMinutos(franja.desde);
    let cierre = aMinutos(franja.hasta);
    if (cierre <= inicio) cierre += 24 * 60;
    const grupo = inicio < 17 * 60 ? 'Almuerzo' : 'Cena';
    for (let t = inicio; t <= cierre - ULTIMO_TURNO_ANTES_MIN; t += INTERVALO_MIN) {
      const h = Math.floor(t / 60) % 24;
      const m = t % 60;
      turnos.push({ hora: ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2), grupo: grupo });
    }
  });
  return turnos;
}

// Primero las que no llegaron, después las que llegaron y al final las canceladas
function orden(r) {
  return { Confirmada: 0, 'Llegó': 1, Cancelada: 2 }[r.estado] ?? 0;
}

function limpiar(texto) {
  return String(texto || '').replace(/^'/, '');
}

// Un texto que empieza con = + - @ se ejecutaría como fórmula en Sheets: se lo anula con '
function seguro(texto) {
  const t = String(texto || '').slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function validarManual(d) {
  if (!esFecha(d.fecha)) return 'Elegí un día.';
  if (d.fecha < hoyTexto()) return 'No se puede reservar en un día que ya pasó.';
  const turnos = turnosDelDia(diaDeLaSemana(d.fecha)).map((t) => t.hora);
  if (turnos.indexOf(d.turno) === -1) return 'Elegí un horario de ese día.';
  const personas = Number(d.personas);
  if (!Number.isInteger(personas) || personas < 1 || personas > MAX_PERSONAS) return 'Revisá la cantidad de personas.';
  if (String(d.nombre || '').trim().length < 3) return 'Escribí el nombre y apellido.';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Revisá el email (o dejalo vacío).';
  return null;
}

// ---------- Mails (mismo estilo que el script de reservas) ----------

function intentarMail(enviar) {
  try {
    enviar();
  } catch (err) {
    console.error('No se pudo enviar el mail: ' + err);
  }
}

function escaparHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fechaLinda(fecha) {
  const p = fecha.split('-').map(Number);
  return Utilities.formatDate(new Date(p[0], p[1] - 1, p[2], 12), ZONA_HORARIA, 'dd/MM/yyyy');
}

function plantillaMail(parrafos) {
  return '<div style="font-family:Georgia,serif;color:#1C1915;max-width:520px;line-height:1.5">' +
    '<p style="letter-spacing:4px;font-size:22px;margin:0 0 16px">' + RESTAURANTE.nombre + '</p>' +
    parrafos.join('') +
    '<p>' + RESTAURANTE.direccion + '<br>' + RESTAURANTE.telefono + '</p>' +
    '<p style="color:#5C5348;font-size:12px">Sitio de demostración: SAMOT es un restaurante ficticio.</p>' +
    '</div>';
}

function bloqueReserva(r) {
  const personas = Number(r.personas) === 1 ? '1 persona' : r.personas + ' personas';
  return '<p style="border-left:2px solid #7A5D27;padding-left:12px">' +
    fechaLinda(r.fecha) + ' a las ' + escaparHtml(r.turno) + ' h<br>Mesa para ' + personas + '</p>';
}

function mailConfirmacion(d, codigo) {
  const link = URL_SITIO + 'cancelar.html?codigo=' + codigo;
  MailApp.sendEmail({
    to: d.email,
    name: RESTAURANTE.nombre,
    subject: 'Tu reserva en ' + RESTAURANTE.nombre + ' · ' + fechaLinda(d.fecha) + ' ' + d.turno + ' h',
    htmlBody: plantillaMail([
      '<p>Hola ' + escaparHtml(d.nombre) + ',</p>',
      '<p>Tu reserva está <strong>confirmada</strong>:</p>',
      bloqueReserva(d),
      '<p>¡Te esperamos! Si no podés venir, cancelala desde este link así liberamos la mesa:<br>' +
        '<a href="' + link + '" style="color:#7A5D27">Cancelar mi reserva</a></p>',
    ]),
  });
}

function mailCancelacionLocal(r) {
  MailApp.sendEmail({
    to: r.email,
    name: RESTAURANTE.nombre,
    subject: 'Reserva cancelada · ' + RESTAURANTE.nombre + ' · ' + fechaLinda(r.fecha) + ' ' + r.turno + ' h',
    htmlBody: plantillaMail([
      '<p>Hola ' + escaparHtml(r.nombre) + ',</p>',
      '<p>Lamentablemente tuvimos que <strong>cancelar</strong> tu reserva:</p>',
      bloqueReserva(r),
      '<p>Disculpá las molestias. Escribinos o llamanos y te ayudamos a reprogramar.</p>',
    ]),
  });
}
