// Datos del restaurante. Todo lo marcado PLACEHOLDER es inventado y hay que reemplazarlo.

// PLACEHOLDER: datos de contacto inventados
const CONTACTO = {
  direccion: 'Av. Ejemplo 1234, Palermo, CABA',
  telefono: '+54 11 0000-0000',
  email: 'reservas@samot.example',
};

// PLACEHOLDER: horarios inventados.
// Índice = día de la semana (0 domingo … 6 sábado). Si "hasta" es menor que "desde", cierra después de medianoche.
const HORARIOS = {
  0: [{ desde: '12:00', hasta: '16:00' }],
  1: [],
  2: [{ desde: '20:00', hasta: '00:00' }],
  3: [{ desde: '20:00', hasta: '00:00' }],
  4: [{ desde: '20:00', hasta: '00:00' }],
  5: [{ desde: '12:00', hasta: '16:00' }, { desde: '20:00', hasta: '01:00' }],
  6: [{ desde: '12:00', hasta: '16:00' }, { desde: '20:00', hasta: '01:00' }],
};

const NOMBRES_DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// Reglas de reservas
const RESERVAS = {
  maxPersonas: 5,          // para más, que escriban
  intervaloMin: 30,        // un turno cada 30 minutos
  ultimoTurnoAntesMin: 90, // el último turno es 1:30 h antes del cierre
  diasAnticipacionMax: 60, // se puede reservar hasta 60 días antes
  minutosAnticipacion: 30, // para hoy, solo turnos que empiecen en 30 minutos o más
  cupoPorTurno: 3,         // lo controla el script de Google (paso 3)
};

// Dirección del script de Google Apps Script (paso 3).
// Mientras esté vacía, el formulario funciona en modo demostración y no guarda nada.
// Es una dirección pública, no una clave: no expone la planilla.
const URL_SCRIPT_RESERVAS = 'https://script.google.com/macros/s/AKfycbybG0F3R1k1vBqjWR1ZSpU4vuX2nMypn2J5O6ezwoH_Q00Wv2yAZN-s7A7XitGrpVB_VQ/exec';
