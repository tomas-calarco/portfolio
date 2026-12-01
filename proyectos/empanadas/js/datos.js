/* ==========================================================
   DATOS DEL NEGOCIO
   Este es el único archivo que hay que tocar para adaptar la
   página a otro local de comida: nombre, WhatsApp, horarios,
   menú y precios salen de acá.

   ⚠ Todo lo marcado con "PLACEHOLDER" es inventado y hay que
   reemplazarlo con los datos reales del local.
   ========================================================== */
const NEGOCIO = {
  nombre: "Tienda de empanadas",
  eslogan: "Empanadas caseras, hechas todos los días con masa propia.",

  // Número en formato internacional, sin "+", espacios ni guiones.
  // Argentina celular: 549 + código de área + número.
  whatsapp: "5491100000000",                 // PLACEHOLDER
  telefonoVisible: "+54 9 11 0000-0000",     // PLACEHOLDER
  email: "hola@tiendadeempanadas.com.ar",    // PLACEHOLDER
  instagram: "https://www.instagram.com/",   // PLACEHOLDER

  direccion: "Av. Corrientes 1234, CABA",    // PLACEHOLDER
  // Texto que se le pasa a Google Maps para ubicar el pin.
  mapa: "Av. Corrientes 1234, Buenos Aires, Argentina", // PLACEHOLDER

  // Zona horaria del local: así "Abierto ahora" es correcto
  // aunque el visitante esté en otro país.
  zonaHoraria: "America/Argentina/Buenos_Aires",

  // 0 = domingo, 1 = lunes ... 6 = sábado. [] = cerrado.
  // Cada tramo es ["apertura", "cierre"] en formato 24 h.
  horarios: {                                 // PLACEHOLDER
    1: [],
    2: [["11:30", "15:00"], ["19:30", "23:30"]],
    3: [["11:30", "15:00"], ["19:30", "23:30"]],
    4: [["11:30", "15:00"], ["19:30", "23:30"]],
    5: [["11:30", "15:00"], ["19:30", "00:30"]],
    6: [["11:30", "15:00"], ["19:30", "00:30"]],
    0: [["19:30", "23:30"]],
  },

  envio: "Envíos sin cargo hasta 15 cuadras.", // PLACEHOLDER
  precioDocena: 19000,                          // PLACEHOLDER (clásicas)

  // Menú. "tipo" agrupa las empanadas en pestañas.
  // Las etiquetas posibles son: "horno", "frita", "veggie", "picante".
  menu: [                                       // PLACEHOLDER (variedades y precios)
    { id: "carne-cuchillo", tipo: "Clásicas", nombre: "Carne cortada a cuchillo", descripcion: "Carne, cebolla de verdeo, huevo y aceituna. La de la casa.", precio: 1800, etiquetas: ["horno", "frita"] },
    { id: "carne-picante", tipo: "Clásicas", nombre: "Carne picante", descripcion: "Carne picada con morrón, comino y ají molido.", precio: 1700, etiquetas: ["horno", "picante"] },
    { id: "pollo", tipo: "Clásicas", nombre: "Pollo", descripcion: "Pollo desmenuzado con cebolla y morrón.", precio: 1700, etiquetas: ["horno"] },
    { id: "jamon-queso", tipo: "Clásicas", nombre: "Jamón y queso", descripcion: "Jamón cocido y mozzarella.", precio: 1600, etiquetas: ["horno", "frita"] },
    { id: "humita", tipo: "Clásicas", nombre: "Humita", descripcion: "Choclo cremoso con salsa blanca y un toque de queso.", precio: 1600, etiquetas: ["horno", "veggie"] },
    { id: "caprese", tipo: "Especiales", nombre: "Caprese", descripcion: "Mozzarella, tomate y albahaca fresca.", precio: 1900, etiquetas: ["horno", "veggie"] },
    { id: "roquefort", tipo: "Especiales", nombre: "Roquefort y nuez", descripcion: "Roquefort, mozzarella y nueces.", precio: 2000, etiquetas: ["horno", "veggie"] },
    { id: "cebolla-queso", tipo: "Especiales", nombre: "Cebolla y queso", descripcion: "Cebolla caramelizada y queso.", precio: 1900, etiquetas: ["horno", "veggie"] },
    { id: "bondiola", tipo: "Especiales", nombre: "Bondiola braseada", descripcion: "Bondiola cocida 6 horas con salsa barbacoa.", precio: 2200, etiquetas: ["horno"] },
    { id: "verdura", tipo: "Especiales", nombre: "Verdura", descripcion: "Acelga, salsa blanca y queso.", precio: 1800, etiquetas: ["horno", "veggie"] },
  ],
};
