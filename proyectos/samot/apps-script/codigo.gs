/**
 * SAMOT: script de reservas para Google Apps Script.
 *
 * Se pega en Extensiones > Apps Script de la planilla de reservas.
 * La guía completa está en apps-script/guia.md.
 *
 * Este archivo no tiene ninguna clave ni contraseña: corre dentro de tu cuenta de Google,
 * y la planilla nunca se hace pública. La página solo ve la cantidad de reservas por turno.
 */

// ---------- Configuración (tiene que coincidir con js/datos.js) ----------

const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';
const NOMBRE_HOJA = 'Reservas';
const CUPO_POR_TURNO = 3;
const MAX_PERSONAS = 5;
const DIAS_ANTICIPACION_MAX = 60;
const INTERVALO_MIN = 30;
const ULTIMO_TURNO_ANTES_MIN = 90;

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

// PLACEHOLDER: datos que aparecen en el mail de confirmación
const RESTAURANTE = {
  nombre: 'SAMOT',
  direccion: 'Av. Ejemplo 1234, Palermo, CABA',
  telefono: '+54 11 0000-0000',
};

const COLUMNAS = ['Creada', 'Fecha', 'Turno', 'Personas', 'Nombre', 'Email', 'Teléfono', 'Comentarios', 'Estado'];

// ---------- Configuración inicial (se corre una sola vez a mano) ----------

function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  // Fecha y turno como texto, para que Sheets no los convierta a otra zona horaria
  hoja.getRange('B:C').setNumberFormat('@');

  // Columna Estado: lista desplegable en todas las filas (también las que ya existen)
  const columnaEstado = COLUMNAS.indexOf('Estado') + 1;
  const estados = hoja.getRange(2, columnaEstado, hoja.getMaxRows() - 1, 1);
  estados.setDataValidation(reglaEstado());

  // Las reservas canceladas se ven grises y tachadas en toda la fila
  const filas = hoja.getRange(2, 1, hoja.getMaxRows() - 1, COLUMNAS.length);
  const tachar = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$I2="Cancelada"')
    .setFontColor('#9E9E9E')
    .setStrikethrough(true)
    .setRanges([filas])
    .build();
  const otras = hoja.getConditionalFormatRules().filter((r) =>
    !r.getBooleanCondition() || r.getBooleanCondition().getCriteriaValues()[0] !== '=$I2="Cancelada"');
  hoja.setConditionalFormatRules(otras.concat([tachar]));

  hoja.autoResizeColumns(1, COLUMNAS.length);
}

// Lista desplegable con los estados posibles de una reserva
function reglaEstado() {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(['Confirmada', 'Cancelada'], true)
    .setAllowInvalid(false)
    .build();
}

// ---------- GET: cuántas reservas hay en cada turno de una fecha ----------

function doGet(e) {
  const fecha = String((e && e.parameter && e.parameter.fecha) || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return responder({ ok: false, motivo: 'fecha' });
  }
  return responder({ ok: true, ocupados: contarPorTurno(fecha) });
}

// ---------- POST: guardar una reserva ----------

function doPost(e) {
  let datos;
  try {
    datos = JSON.parse(e.postData.contents);
  } catch (err) {
    return responder({ ok: false, motivo: 'datos' });
  }

  // Campo trampa: las personas no lo ven, los robots lo completan
  if (datos.sitioWeb) return responder({ ok: true });

  const error = validar(datos);
  if (error) return responder({ ok: false, motivo: error });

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
    ]);
    // Por si la fila nueva quedó fuera del rango de la lista desplegable
    const ultima = hoja().getLastRow();
    hoja().getRange(ultima, COLUMNAS.indexOf('Estado') + 1).setDataValidation(reglaEstado());
    SpreadsheetApp.flush();
  } finally {
    candado.releaseLock();
  }

  try {
    enviarMail(datos);
  } catch (err) {
    // Si falla el mail, la reserva igual quedó guardada
    console.error('No se pudo enviar el mail: ' + err);
  }
  return responder({ ok: true });
}

// ---------- Ayudas ----------

function hoja() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}

// Las reservas canceladas a mano en la planilla liberan el lugar
function contarPorTurno(fecha) {
  const filas = hoja().getDataRange().getDisplayValues().slice(1);
  const ocupados = {};
  filas.forEach((fila) => {
    const [, f, turno, , , , , , estado] = fila;
    if (f === fecha && estado !== 'Cancelada') {
      ocupados[turno] = (ocupados[turno] || 0) + 1;
    }
  });
  return ocupados;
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

// Repite en el servidor los mismos controles que hace la página,
// porque cualquiera podría mandar datos sin pasar por el formulario
function validar(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '')) return 'fecha';

  const hoy = Utilities.formatDate(new Date(), ZONA_HORARIA, 'yyyy-MM-dd');
  const limite = Utilities.formatDate(
    new Date(Date.now() + DIAS_ANTICIPACION_MAX * 24 * 60 * 60 * 1000), ZONA_HORARIA, 'yyyy-MM-dd');
  if (d.fecha <= hoy || d.fecha > limite) return 'fecha';

  const partes = d.fecha.split('-').map(Number);
  const diaSemana = new Date(partes[0], partes[1] - 1, partes[2]).getDay();
  if (turnosDelDia(diaSemana).indexOf(d.turno) === -1) return 'turno';

  const personas = Number(d.personas);
  if (!Number.isInteger(personas) || personas < 1 || personas > MAX_PERSONAS) return 'personas';

  if (String(d.nombre || '').trim().length < 3) return 'nombre';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || ''))) return 'email';
  return null;
}

function escaparHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function enviarMail(d) {
  const partes = d.fecha.split('-').map(Number);
  const fechaLinda = Utilities.formatDate(
    new Date(partes[0], partes[1] - 1, partes[2], 12), ZONA_HORARIA, 'dd/MM/yyyy');
  const personas = Number(d.personas) === 1 ? '1 persona' : d.personas + ' personas';

  const cuerpo =
    '<div style="font-family:Georgia,serif;color:#1C1915;max-width:520px">' +
    '<p style="letter-spacing:4px;font-size:22px;margin:0 0 16px">' + RESTAURANTE.nombre + '</p>' +
    '<p>Hola ' + escaparHtml(d.nombre) + ',</p>' +
    '<p>Tu reserva está <strong>confirmada</strong>:</p>' +
    '<p style="border-left:2px solid #7A5D27;padding-left:12px">' +
    fechaLinda + ' a las ' + escaparHtml(d.turno) + ' h<br>Mesa para ' + personas + '</p>' +
    '<p>' + RESTAURANTE.direccion + '<br>' + RESTAURANTE.telefono + '</p>' +
    '<p>Si no podés venir, avisanos respondiendo este mail. ¡Te esperamos!</p>' +
    '<p style="color:#5C5348;font-size:12px">Sitio de demostración: SAMOT es un restaurante ficticio.</p>' +
    '</div>';

  MailApp.sendEmail({
    to: d.email,
    subject: 'Tu reserva en ' + RESTAURANTE.nombre + ' · ' + fechaLinda + ' ' + d.turno + ' h',
    htmlBody: cuerpo,
    name: RESTAURANTE.nombre,
  });
}
