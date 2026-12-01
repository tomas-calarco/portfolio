/**
 * SAMOT: script de reservas para Google Apps Script.
 *
 * Se pega en Extensiones > Apps Script de la planilla de reservas.
 * La guía completa está en apps-script/guia.md.
 *
 * Este archivo no tiene ninguna clave ni contraseña: corre dentro de tu cuenta de Google,
 * y la planilla nunca se hace pública. La página solo ve la cantidad de reservas por turno,
 * y los datos de una reserva únicamente si tiene su código de cancelación.
 */

// ---------- Configuración (tiene que coincidir con js/datos.js) ----------

const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';
const NOMBRE_HOJA = 'Reservas';
const CUPO_POR_TURNO = 3;
const MAX_PERSONAS = 5;
const DIAS_ANTICIPACION_MAX = 60;
const INTERVALO_MIN = 30;
const ULTIMO_TURNO_ANTES_MIN = 90;
const MINUTOS_ANTICIPACION = 30; // para hoy, solo turnos que empiecen en 30 minutos o más

// Dirección del sitio publicado: se usa para armar el link "Cancelar mi reserva" del mail
const URL_SITIO = 'https://tomas-calarco.github.io/portfolio/proyectos/samot/';

// Si es true, te llega un mail cada vez que un cliente cancela desde el link.
// Llega a la cuenta de Google dueña del script (no hace falta escribir tu mail acá).
const AVISAR_AL_LOCAL = true;

// PLACEHOLDER: mismos horarios que js/datos.js (0 domingo … 6 sábado)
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
const COL = {}; // COL.Estado = 9, COL['Código'] = 10, etc. (empiezan en 1, como en Sheets)
COLUMNAS.forEach((nombre, i) => { COL[nombre] = i + 1; });

// ---------- Configuración inicial (se corre a mano; se puede repetir sin problema) ----------

function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  // Fecha y turno como texto, para que Sheets no los convierta a otra zona horaria
  hoja.getRange('B:C').setNumberFormat('@');

  // Columna Estado: lista desplegable en todas las filas (también las que ya existen)
  hoja.getRange(2, COL.Estado, hoja.getMaxRows() - 1, 1).setDataValidation(reglaEstado());

  // Las reservas canceladas se ven grises y tachadas en toda la fila
  const formula = '=$I2="Cancelada"';
  const tachar = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(formula)
    .setFontColor('#9E9E9E')
    .setStrikethrough(true)
    .setRanges([hoja.getRange(2, 1, hoja.getMaxRows() - 1, COLUMNAS.length)])
    .build();
  // Las que ya llegaron (se marcan desde el panel) se ven en verde
  const formulaLlego = '=$I2="Llegó"';
  const verde = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(formulaLlego)
    .setFontColor('#2E7D32')
    .setRanges([hoja.getRange(2, 1, hoja.getMaxRows() - 1, COLUMNAS.length)])
    .build();
  const nuestras = [formula, formulaLlego];
  const otras = hoja.getConditionalFormatRules().filter((r) =>
    !r.getBooleanCondition() || nuestras.indexOf(r.getBooleanCondition().getCriteriaValues()[0]) === -1);
  hoja.setConditionalFormatRules(otras.concat([tachar, verde]));

  // El código de cancelación no hace falta verlo: se oculta la columna
  hoja.hideColumns(COL['Código']);
  hoja.autoResizeColumns(1, COLUMNAS.length - 1);
}

// Activa el mail automático cuando el local cancela desde la planilla (se corre una vez)
function activarAvisos() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'alEditar')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('alEditar')
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onEdit()
    .create();
}

// Lista desplegable con los estados posibles de una reserva
function reglaEstado() {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(['Confirmada', 'Llegó', 'Cancelada'], true)
    .setAllowInvalid(false)
    .build();
}

// ---------- GET ----------
// ?fecha=AAAA-MM-DD  -> cuántas reservas hay en cada turno (sin datos de nadie)
// ?codigo=XXXX       -> resumen de una reserva, para la página de cancelación

function doGet(e) {
  const p = (e && e.parameter) || {};

  if (p.codigo) {
    const reserva = buscarPorCodigo(String(p.codigo));
    if (!reserva) return responder({ ok: false, motivo: 'no-existe' });
    return responder({
      ok: true,
      reserva: {
        fecha: reserva.fecha,
        turno: reserva.turno,
        personas: reserva.personas,
        nombre: reserva.nombre.split(' ')[0], // solo el nombre de pila
        estado: reserva.estado,
        pasada: reserva.fecha < hoyTexto() || reserva.estado === 'Llegó',
      },
    });
  }

  const fecha = String(p.fecha || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return responder({ ok: false, motivo: 'fecha' });
  }
  return responder({ ok: true, ocupados: contarPorTurno(fecha) });
}

// ---------- POST: nueva reserva o cancelación ----------

function doPost(e) {
  let datos;
  try {
    datos = JSON.parse(e.postData.contents);
  } catch (err) {
    return responder({ ok: false, motivo: 'datos' });
  }

  if (datos.accion === 'cancelar') return cancelarPorCliente(String(datos.codigo || ''));
  return crearReserva(datos);
}

function crearReserva(datos) {
  // Campo trampa: las personas no lo ven, los robots lo completan
  if (datos.sitioWeb) return responder({ ok: true });

  const error = validar(datos);
  if (error) return responder({ ok: false, motivo: error });

  const codigo = Utilities.getUuid().replace(/-/g, '');

  // El candado evita que dos personas se queden con el último lugar al mismo tiempo
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(10000);
  } catch (err) {
    return responder({ ok: false, motivo: 'ocupado' });
  }

  try {
    const ocupados = contarPorTurno(datos.fecha);
    if ((ocupados[datos.turno] || 0) >= CUPO_POR_TURNO) {
      return responder({ ok: false, motivo: 'lleno' });
    }
    hoja().appendRow([
      Utilities.formatDate(new Date(), ZONA_HORARIA, 'yyyy-MM-dd HH:mm'),
      datos.fecha,
      datos.turno,
      datos.personas,
      seguro(datos.nombre),
      seguro(datos.email),
      seguro(datos.telefono),
      seguro(datos.comentarios),
      'Confirmada',
      codigo,
    ]);
    // Por si la fila nueva quedó fuera del rango de la lista desplegable
    hoja().getRange(hoja().getLastRow(), COL.Estado).setDataValidation(reglaEstado());
    SpreadsheetApp.flush();
  } finally {
    candado.releaseLock();
  }

  intentarMail(() => mailConfirmacion(datos, codigo));
  return responder({ ok: true });
}

function cancelarPorCliente(codigo) {
  const reserva = buscarPorCodigo(codigo);
  if (!reserva) return responder({ ok: false, motivo: 'no-existe' });
  if (reserva.estado === 'Cancelada') return responder({ ok: true, yaCancelada: true });
  if (reserva.fecha < hoyTexto() || reserva.estado === 'Llegó') return responder({ ok: false, motivo: 'pasada' });

  // Un cambio hecho por el script no dispara alEditar, así que no se manda el mail dos veces
  hoja().getRange(reserva.fila, COL.Estado).setValue('Cancelada');
  SpreadsheetApp.flush();

  intentarMail(() => mailCancelacion(reserva, 'cliente'));
  if (AVISAR_AL_LOCAL) intentarMail(() => mailAvisoLocal(reserva));
  return responder({ ok: true });
}

// Se ejecuta cuando alguien edita la planilla a mano (activador de activarAvisos)
function alEditar(e) {
  const rango = e.range;
  if (rango.getSheet().getName() !== NOMBRE_HOJA) return;
  if (rango.getColumn() > COL.Estado || rango.getLastColumn() < COL.Estado) return;

  for (let fila = rango.getRow(); fila <= rango.getLastRow(); fila++) {
    if (fila === 1) continue;
    // Si se editó una sola celda, solo avisamos cuando antes no estaba cancelada
    if (rango.getNumRows() === 1 && e.oldValue === 'Cancelada') continue;
    const reserva = leerFila(fila);
    if (reserva.estado === 'Cancelada' && reserva.email && reserva.fecha >= hoyTexto()) {
      intentarMail(() => mailCancelacion(reserva, 'local'));
    }
  }
}

// ---------- Planilla ----------

function hoja() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
}

function leerFila(fila) {
  const v = hoja().getRange(fila, 1, 1, COLUMNAS.length).getDisplayValues()[0];
  return {
    fila: fila,
    fecha: v[COL.Fecha - 1],
    turno: v[COL.Turno - 1],
    personas: Number(v[COL.Personas - 1]),
    nombre: v[COL.Nombre - 1].replace(/^'/, ''),
    email: v[COL.Email - 1].replace(/^'/, ''),
    estado: v[COL.Estado - 1],
    codigo: v[COL['Código'] - 1],
  };
}

function buscarPorCodigo(codigo) {
  if (!/^[a-f0-9]{32}$/.test(codigo)) return null;
  const filas = hoja().getDataRange().getDisplayValues();
  for (let i = 1; i < filas.length; i++) {
    if (filas[i][COL['Código'] - 1] === codigo) return leerFila(i + 1);
  }
  return null;
}

// Las reservas canceladas no ocupan lugar
function contarPorTurno(fecha) {
  const filas = hoja().getDataRange().getDisplayValues().slice(1);
  const ocupados = {};
  filas.forEach((fila) => {
    const f = fila[COL.Fecha - 1];
    const turno = fila[COL.Turno - 1];
    if (f === fecha && fila[COL.Estado - 1] !== 'Cancelada') {
      ocupados[turno] = (ocupados[turno] || 0) + 1;
    }
  });
  return ocupados;
}

// ---------- Ayudas ----------

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}

function hoyTexto() {
  return Utilities.formatDate(new Date(), ZONA_HORARIA, 'yyyy-MM-dd');
}

// Un texto que empieza con = + - @ se ejecutaría como fórmula en Sheets: se lo anula con '
function seguro(texto) {
  const t = String(texto || '').slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function aMinutos(hora) {
  const partes = hora.split(':').map(Number);
  return partes[0] * 60 + partes[1];
}

function turnosDelDia(diaSemana) {
  const turnos = [];
  HORARIOS[diaSemana].forEach((franja) => {
    const inicio = aMinutos(franja.desde);
    let cierre = aMinutos(franja.hasta);
    if (cierre <= inicio) cierre += 24 * 60;
    for (let t = inicio; t <= cierre - ULTIMO_TURNO_ANTES_MIN; t += INTERVALO_MIN) {
      const h = Math.floor(t / 60) % 24;
      const m = t % 60;
      turnos.push(('0' + h).slice(-2) + ':' + ('0' + m).slice(-2));
    }
  });
  return turnos;
}

// Minutos desde la medianoche en que empieza un turno (los de después de las 00:00 suman 24 h)
function minutosDelTurno(diaSemana, turno) {
  let m = aMinutos(turno);
  const abre = Math.min.apply(null, HORARIOS[diaSemana].map((f) => aMinutos(f.desde)));
  if (m < abre) m += 24 * 60;
  return m;
}

// Repite en el servidor los mismos controles que hace la página,
// porque cualquiera podría mandar datos sin pasar por el formulario
function validar(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '')) return 'fecha';

  const limite = Utilities.formatDate(
    new Date(Date.now() + DIAS_ANTICIPACION_MAX * 24 * 60 * 60 * 1000), ZONA_HORARIA, 'yyyy-MM-dd');
  if (d.fecha < hoyTexto() || d.fecha > limite) return 'fecha';

  const partes = d.fecha.split('-').map(Number);
  const diaSemana = new Date(partes[0], partes[1] - 1, partes[2]).getDay();
  if (turnosDelDia(diaSemana).indexOf(d.turno) === -1) return 'turno';

  // Reserva para hoy: el turno tiene que empezar dentro de al menos MINUTOS_ANTICIPACION
  if (d.fecha === hoyTexto()) {
    const ahora = aMinutos(Utilities.formatDate(new Date(), ZONA_HORARIA, 'HH:mm'));
    if (minutosDelTurno(diaSemana, d.turno) < ahora + MINUTOS_ANTICIPACION) return 'turno';
  }

  const personas = Number(d.personas);
  if (!Number.isInteger(personas) || personas < 1 || personas > MAX_PERSONAS) return 'personas';

  if (String(d.nombre || '').trim().length < 3) return 'nombre';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || ''))) return 'email';
  return null;
}

// ---------- Mails ----------

// Si falla un mail, la reserva igual queda guardada o cancelada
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

function textoPersonas(n) {
  return Number(n) === 1 ? '1 persona' : n + ' personas';
}

// Arma el HTML de todos los mails con el mismo estilo
function plantillaMail(parrafos) {
  return '<div style="font-family:Georgia,serif;color:#1C1915;max-width:520px;line-height:1.5">' +
    '<p style="letter-spacing:4px;font-size:22px;margin:0 0 16px">' + RESTAURANTE.nombre + '</p>' +
    parrafos.join('') +
    '<p>' + RESTAURANTE.direccion + '<br>' + RESTAURANTE.telefono + '</p>' +
    '<p style="color:#5C5348;font-size:12px">Sitio de demostración: SAMOT es un restaurante ficticio.</p>' +
    '</div>';
}

function bloqueReserva(r) {
  return '<p style="border-left:2px solid #7A5D27;padding-left:12px">' +
    fechaLinda(r.fecha) + ' a las ' + escaparHtml(r.turno) + ' h<br>Mesa para ' + textoPersonas(r.personas) + '</p>';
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

// quien: 'cliente' (canceló desde el link) o 'local' (se canceló en la planilla)
function mailCancelacion(r, quien) {
  const texto = quien === 'cliente'
    ? '<p>Cancelamos tu reserva, como pediste:</p>'
    : '<p>Lamentablemente tuvimos que <strong>cancelar</strong> tu reserva:</p>';
  const cierre = quien === 'cliente'
    ? '<p>Gracias por avisarnos. Cuando quieras, reservá de nuevo en <a href="' + URL_SITIO + '#reservas" style="color:#7A5D27">nuestro sitio</a>.</p>'
    : '<p>Disculpá las molestias. Escribinos o llamanos y te ayudamos a reprogramar.</p>';
  MailApp.sendEmail({
    to: r.email,
    name: RESTAURANTE.nombre,
    subject: 'Reserva cancelada · ' + RESTAURANTE.nombre + ' · ' + fechaLinda(r.fecha) + ' ' + r.turno + ' h',
    htmlBody: plantillaMail([
      '<p>Hola ' + escaparHtml(r.nombre) + ',</p>',
      texto,
      bloqueReserva(r),
      cierre,
    ]),
  });
}

function mailAvisoLocal(r) {
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    name: RESTAURANTE.nombre + ' · Reservas',
    subject: 'Cancelación: ' + r.nombre + ' · ' + fechaLinda(r.fecha) + ' ' + r.turno + ' h',
    htmlBody: plantillaMail([
      '<p><strong>' + escaparHtml(r.nombre) + '</strong> canceló su reserva desde el link del mail:</p>',
      bloqueReserva(r),
      '<p>El lugar ya quedó libre en la página.</p>',
    ]),
  });
}
