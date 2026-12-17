/* ==========================================================
   DATOS DE LA INMOBILIARIA
   Es el único archivo que hay que tocar para adaptar el sitio
   a otra inmobiliaria: contacto, propiedades y planos.

   ⚠ Todo es inventado. Lo marcado con "PLACEHOLDER" hay que
   reemplazarlo con datos reales antes de usarlo en serio.
   ========================================================== */
const INMOBILIARIA = {
  nombre: "Ochava Propiedades",
  // Formato internacional, sin "+", espacios ni guiones.
  whatsapp: "5491100000000",               // PLACEHOLDER
  telefonoVisible: "+54 9 11 0000-0000",   // PLACEHOLDER
  email: "hola@ochava.example",            // PLACEHOLDER
  direccion: "Av. Arias 0000, Castelar",   // PLACEHOLDER
  horarios: [                              // PLACEHOLDER
    "Lunes a viernes, de 9 a 18",
    "Sábados, de 9 a 13",
  ],
};

/* Cómo se describe un plano (todo en metros; x crece hacia la
   derecha, y crece hacia abajo):
   - ambientes: rectángulos. "exterior: true" para patios y balcones.
     Los metros cubiertos y descubiertos se calculan de acá.
     "correrTexto" sube (-) o baja (+) el nombre si lo pisa una puerta;
     "sinMedidas: true" muestra solo el nombre.
   - puertas: empiezan en (x, y) y siguen el eje "h" (horizontal) o
     "v" (vertical). "lado" dice hacia dónde abren: 1 = abajo o
     derecha, -1 = arriba o izquierda. "paso: true" = abertura sin hoja.
   - ventanas: igual que las puertas, sin "lado".
   Los lotes no llevan "plano" sino "terreno", con frente y fondo. */
const PROPIEDADES = [
  {
    id: "ph-castelar-los-incas",
    operacion: "venta",
    tipo: "PH",
    zona: "Castelar",
    direccion: "Los Incas 0000",            // PLACEHOLDER
    precio: 98000,                          // PLACEHOLDER (dólares)
    expensas: 0,
    ambientes: 3,
    cochera: false,
    titulo: "PH de 3 ambientes con patio",
    descripcion: "PH con entrada independiente y patio propio. La cocina comedor sale directo al patio.",
    fotos: [
      { archivo: "ph-castelar-los-incas-1.webp", alt: "Patio con parrilla y pérgola" },
      { archivo: "ph-castelar-los-incas-2.webp", alt: "Cocina blanca con mesada de madera" },
    ],
    plano: {
      ambientes: [
        { nombre: "Patio", x: 0, y: 0, ancho: 8, largo: 3, exterior: true },
        { nombre: "Cocina comedor", x: 0, y: 3, ancho: 4.5, largo: 3.5 },
        { nombre: "Dormitorio 2", x: 4.5, y: 3, ancho: 3.5, largo: 3.5 },
        { nombre: "Living", x: 0, y: 6.5, ancho: 4.5, largo: 5.5 },
        { nombre: "Paso", x: 4.5, y: 6.5, ancho: 1.2, largo: 2 },
        { nombre: "Baño", x: 5.7, y: 6.5, ancho: 2.3, largo: 2, correrTexto: -0.35 },
        { nombre: "Dormitorio 1", x: 4.5, y: 8.5, ancho: 3.5, largo: 3.5 },
      ],
      puertas: [
        { x: 0.6, y: 12, eje: "h", largo: 0.9, lado: -1 },
        { x: 0.5, y: 3, eje: "h", largo: 0.9, lado: 1 },
        { x: 1.5, y: 6.5, eje: "h", largo: 1.6, paso: true },
        { x: 4.5, y: 7, eje: "v", largo: 1, paso: true },
        { x: 4.7, y: 6.5, eje: "h", largo: 0.8, lado: -1 },
        { x: 4.7, y: 8.5, eje: "h", largo: 0.8, lado: 1 },
        { x: 5.7, y: 7.7, eje: "v", largo: 0.7, lado: 1 },
      ],
      ventanas: [
        { x: 2.2, y: 3, eje: "h", largo: 1.5 },
        { x: 5.9, y: 3, eje: "h", largo: 1.5 },
        { x: 2.2, y: 12, eje: "h", largo: 1.6 },
        { x: 5.5, y: 12, eje: "h", largo: 1.5 },
      ],
    },
  },
  {
    id: "depto-moron-belgrano",
    operacion: "alquiler",
    tipo: "Departamento",
    zona: "Morón",
    direccion: "Belgrano 0000, 4.º B",      // PLACEHOLDER
    precio: 620000,                         // PLACEHOLDER (pesos por mes)
    expensas: 95000,                        // PLACEHOLDER
    ambientes: 2,
    cochera: false,
    titulo: "2 ambientes con balcón",
    descripcion: "Departamento al frente, con cocina separada y balcón. El baño queda al lado del dormitorio.",
    fotos: [
      { archivo: "depto-moron-belgrano-1.webp", alt: "Living con sillón gris" },
      { archivo: "depto-moron-belgrano-2.webp", alt: "Edificio de ladrillo con balcones" },
    ],
    plano: {
      ambientes: [
        { nombre: "Balcón", x: 0, y: 0, ancho: 3.7, largo: 1.2, exterior: true },
        { nombre: "Living comedor", x: 0, y: 1.2, ancho: 3.7, largo: 4.6 },
        { nombre: "Dormitorio", x: 3.7, y: 1.2, ancho: 2.8, largo: 3.8 },
        { nombre: "Paso", x: 3.7, y: 5, ancho: 2.8, largo: 1 },
        { nombre: "Cocina", x: 0, y: 5.8, ancho: 2.3, largo: 2.4 },
        { nombre: "Hall", x: 2.3, y: 5.8, ancho: 1.4, largo: 2.4, correrTexto: -0.4 },
        { nombre: "Baño", x: 3.7, y: 6, ancho: 2.8, largo: 2.2, correrTexto: 0.35 },
      ],
      puertas: [
        { x: 2.55, y: 8.2, eje: "h", largo: 0.9, lado: -1 },
        { x: 2.5, y: 5.8, eje: "h", largo: 1, paso: true },
        { x: 2.3, y: 6.3, eje: "v", largo: 0.8, paso: true },
        { x: 3.7, y: 5.05, eje: "v", largo: 0.7, paso: true },
        { x: 5.4, y: 5, eje: "h", largo: 0.8, lado: -1 },
        { x: 5.4, y: 6, eje: "h", largo: 0.7, lado: 1 },
      ],
      ventanas: [
        { x: 0.7, y: 1.2, eje: "h", largo: 2.2 },
        { x: 4.4, y: 1.2, eje: "h", largo: 1.5 },
        { x: 0, y: 6.5, eje: "v", largo: 1 },
      ],
    },
  },
  {
    id: "casa-ituzaingo-olazabal",
    operacion: "venta",
    tipo: "Casa",
    zona: "Ituzaingó",
    direccion: "Olazábal 0000",             // PLACEHOLDER
    precio: 165000,                         // PLACEHOLDER
    expensas: 0,
    ambientes: 4,
    cochera: true,
    titulo: "Casa de 4 ambientes con jardín y cochera",
    descripcion: "Casa en una planta, con tres dormitorios que dan al jardín o a la calle. La cochera se conecta con la cocina.",
    fotos: [
      { archivo: "casa-ituzaingo-olazabal-1.webp", alt: "Frente de una casa clara con árboles" },
      { archivo: "casa-ituzaingo-olazabal-2.webp", alt: "Cocina con heladera y mesada de madera" },
    ],
    plano: {
      ambientes: [
        { nombre: "Jardín", x: 0, y: 0, ancho: 10, largo: 4, exterior: true },
        { nombre: "Cocina comedor", x: 0, y: 4, ancho: 3.2, largo: 4.5 },
        { nombre: "Dormitorio 2", x: 3.2, y: 4, ancho: 2.6, largo: 3.4 },
        { nombre: "Baño", x: 5.8, y: 4, ancho: 1.6, largo: 3.4 },
        { nombre: "Dormitorio 3", x: 7.4, y: 4, ancho: 2.6, largo: 3.4 },
        { nombre: "Paso", x: 3.2, y: 7.4, ancho: 6.8, largo: 1.1 },
        { nombre: "Cochera", x: 0, y: 8.5, ancho: 3, largo: 4.5 },
        { nombre: "Living", x: 3, y: 8.5, ancho: 3.8, largo: 4.5 },
        { nombre: "Dormitorio 1", x: 6.8, y: 8.5, ancho: 3.2, largo: 4.5 },
      ],
      puertas: [
        { x: 3.4, y: 13, eje: "h", largo: 0.9, lado: -1 },
        { x: 0.4, y: 4, eje: "h", largo: 0.9, lado: 1 },
        { x: 0.5, y: 8.5, eje: "h", largo: 0.8, lado: -1 },
        { x: 3.2, y: 7.5, eje: "v", largo: 0.9, paso: true },
        { x: 3.8, y: 8.5, eje: "h", largo: 1.4, paso: true },
        { x: 3.4, y: 7.4, eje: "h", largo: 0.8, lado: -1 },
        { x: 5.95, y: 7.4, eje: "h", largo: 0.7, lado: -1 },
        { x: 7.6, y: 7.4, eje: "h", largo: 0.8, lado: -1 },
        { x: 7, y: 8.5, eje: "h", largo: 0.8, lado: 1 },
      ],
      ventanas: [
        { x: 0.3, y: 13, eje: "h", largo: 2.4 },
        { x: 1.7, y: 4, eje: "h", largo: 1.2 },
        { x: 3.9, y: 4, eje: "h", largo: 1.2 },
        { x: 6.3, y: 4, eje: "h", largo: 0.6 },
        { x: 8.1, y: 4, eje: "h", largo: 1.2 },
        { x: 4.8, y: 13, eje: "h", largo: 1.5 },
        { x: 7.7, y: 13, eje: "h", largo: 1.4 },
      ],
    },
  },
  {
    id: "casa-castelar-arias",
    operacion: "venta",
    tipo: "Casa",
    zona: "Castelar",
    direccion: "Arias 0000",                // PLACEHOLDER
    precio: 218000,                         // PLACEHOLDER
    expensas: 0,
    ambientes: 5,
    cochera: false,
    titulo: "Casa de 5 ambientes con dormitorio en suite",
    descripcion: "Living, comedor y cocina conectados, tres dormitorios y dos baños. Tiene lavadero y jardín al fondo.",
    fotos: [
      { archivo: "casa-castelar-arias-1.webp", alt: "Casa blanca con galería y reposeras" },
      { archivo: "casa-castelar-arias-2.webp", alt: "Living con mesa redonda de madera" },
    ],
    plano: {
      ambientes: [
        { nombre: "Jardín", x: 0, y: 0, ancho: 11, largo: 3.5, exterior: true },
        { nombre: "Cocina", x: 0, y: 3.5, ancho: 4.6, largo: 3 },
        { nombre: "Comedor", x: 0, y: 6.5, ancho: 4.6, largo: 3 },
        { nombre: "Living", x: 0, y: 9.5, ancho: 4.6, largo: 4 },
        { nombre: "Dormitorio 2", x: 4.6, y: 3.5, ancho: 3.2, largo: 3.6 },
        { nombre: "Dormitorio 3", x: 7.8, y: 3.5, ancho: 3.2, largo: 3.6 },
        { nombre: "Paso", x: 4.6, y: 7.1, ancho: 6.4, largo: 1.1 },
        { nombre: "Baño", x: 4.6, y: 8.2, ancho: 2, largo: 2.3 },
        { nombre: "Lavadero", x: 4.6, y: 10.5, ancho: 2, largo: 3 },
        { nombre: "Dormitorio 1", x: 6.6, y: 8.2, ancho: 4.4, largo: 3.8 },
        { nombre: "Baño en suite", x: 6.6, y: 12, ancho: 4.4, largo: 1.5 },
      ],
      puertas: [
        { x: 0.5, y: 13.5, eje: "h", largo: 0.9, lado: -1 },
        { x: 0.4, y: 3.5, eje: "h", largo: 0.9, lado: 1 },
        { x: 1.5, y: 6.5, eje: "h", largo: 1.4, paso: true },
        { x: 1.4, y: 9.5, eje: "h", largo: 1.8, paso: true },
        { x: 4.6, y: 7.2, eje: "v", largo: 0.9, paso: true },
        { x: 4.9, y: 7.1, eje: "h", largo: 0.8, lado: -1 },
        { x: 8, y: 7.1, eje: "h", largo: 0.8, lado: -1 },
        { x: 4.8, y: 8.2, eje: "h", largo: 0.7, lado: 1 },
        { x: 6.9, y: 8.2, eje: "h", largo: 0.8, lado: 1 },
        { x: 4.6, y: 12.5, eje: "v", largo: 0.7, lado: 1 },
        { x: 10.2, y: 12, eje: "h", largo: 0.7, lado: 1 },
      ],
      ventanas: [
        { x: 2.2, y: 3.5, eje: "h", largo: 1.4 },
        { x: 0, y: 7.3, eje: "v", largo: 1.4 },
        { x: 5.5, y: 3.5, eje: "h", largo: 1.4 },
        { x: 8.7, y: 3.5, eje: "h", largo: 1.4 },
        { x: 11, y: 9.2, eje: "v", largo: 1.5 },
        { x: 2.2, y: 13.5, eje: "h", largo: 1.8 },
        { x: 5.4, y: 13.5, eje: "h", largo: 0.8 },
        { x: 7.4, y: 13.5, eje: "h", largo: 0.6 },
      ],
    },
  },
  {
    id: "depto-haedo-rivadavia",
    operacion: "venta",
    tipo: "Departamento",
    zona: "Haedo",
    direccion: "Av. Rivadavia 0000, 2.º A", // PLACEHOLDER
    precio: 112000,                         // PLACEHOLDER
    expensas: 110000,                       // PLACEHOLDER
    ambientes: 3,
    cochera: false,
    titulo: "3 ambientes con balcón y lavadero",
    descripcion: "Departamento al frente, con cocina independiente y lavadero propio. Los dos dormitorios dan al frente.",
    fotos: [
      { archivo: "depto-haedo-rivadavia-1.webp", alt: "Cocina abierta al living" },
      { archivo: "depto-haedo-rivadavia-2.webp", alt: "Living con sillón y ventana" },
    ],
    plano: {
      ambientes: [
        { nombre: "Balcón", x: 0, y: 0, ancho: 4.4, largo: 1.3, exterior: true },
        { nombre: "Living comedor", x: 0, y: 1.3, ancho: 4.4, largo: 4.8 },
        { nombre: "Dormitorio 1", x: 4.4, y: 1.3, ancho: 2.9, largo: 3.6 },
        { nombre: "Dormitorio 2", x: 7.3, y: 1.3, ancho: 2.7, largo: 3.6 },
        { nombre: "Paso", x: 4.4, y: 4.9, ancho: 5.6, largo: 1 },
        { nombre: "Cocina", x: 0, y: 6.1, ancho: 2.6, largo: 2 },
        { nombre: "Hall", x: 2.6, y: 6.1, ancho: 1.8, largo: 2, correrTexto: -0.5 },
        { nombre: "Baño", x: 4.4, y: 5.9, ancho: 2.8, largo: 2.2, correrTexto: 0.35 },
        { nombre: "Lavadero", x: 7.2, y: 5.9, ancho: 2.8, largo: 2.2, correrTexto: 0.35 },
      ],
      puertas: [
        { x: 3, y: 8.1, eje: "h", largo: 0.9, lado: -1 },
        { x: 2.9, y: 6.1, eje: "h", largo: 1.2, paso: true },
        { x: 2.6, y: 6.5, eje: "v", largo: 0.8, paso: true },
        { x: 4.4, y: 4.95, eje: "v", largo: 0.9, paso: true },
        { x: 4.7, y: 4.9, eje: "h", largo: 0.8, lado: -1 },
        { x: 7.6, y: 4.9, eje: "h", largo: 0.8, lado: -1 },
        { x: 4.6, y: 5.9, eje: "h", largo: 0.7, lado: 1 },
        { x: 7.4, y: 5.9, eje: "h", largo: 0.7, lado: 1 },
      ],
      ventanas: [
        { x: 0.8, y: 1.3, eje: "h", largo: 2.6 },
        { x: 5.1, y: 1.3, eje: "h", largo: 1.4 },
        { x: 7.9, y: 1.3, eje: "h", largo: 1.4 },
        { x: 0, y: 6.7, eje: "v", largo: 0.9 },
        { x: 10, y: 6.6, eje: "v", largo: 0.7 },
      ],
    },
  },
  {
    id: "monoambiente-moron-brown",
    operacion: "venta",
    tipo: "Departamento",
    zona: "Morón",
    direccion: "Almirante Brown 0000, 6.º D", // PLACEHOLDER
    precio: 54000,                          // PLACEHOLDER
    expensas: 62000,                        // PLACEHOLDER
    ambientes: 1,
    cochera: false,
    titulo: "Monoambiente con balcón",
    descripcion: "Monoambiente con cocina separada y balcón corrido. Una buena opción para la primera vivienda.",
    fotos: [
      { archivo: "monoambiente-moron-brown-1.webp", alt: "Ambiente con sol y balcón" },
      { archivo: "monoambiente-moron-brown-2.webp", alt: "Cocina angosta con ventana" },
    ],
    plano: {
      ambientes: [
        { nombre: "Balcón", x: 0, y: 0, ancho: 4.6, largo: 1.2, exterior: true },
        { nombre: "Living dormitorio", x: 0, y: 1.2, ancho: 4.6, largo: 4.4 },
        { nombre: "Baño", x: 0, y: 5.6, ancho: 2.2, largo: 2, correrTexto: 0.35 },
        { nombre: "Cocina", x: 2.2, y: 5.6, ancho: 2.4, largo: 2, correrTexto: -0.5 },
      ],
      puertas: [
        { x: 3.4, y: 7.6, eje: "h", largo: 0.9, lado: -1 },
        { x: 2.9, y: 5.6, eje: "h", largo: 1.2, paso: true },
        { x: 2.2, y: 5.75, eje: "v", largo: 0.7, lado: -1 },
      ],
      ventanas: [{ x: 1, y: 1.2, eje: "h", largo: 2.4 }],
    },
  },
  {
    id: "lote-ituzaingo-el-pilar",
    operacion: "venta",
    tipo: "Lote",
    zona: "Ituzaingó",
    direccion: "El Pilar 0000",             // PLACEHOLDER
    precio: 59000,                          // PLACEHOLDER
    expensas: 0,
    ambientes: 0,
    cochera: false,
    titulo: "Lote de 10 × 30 en barrio residencial",
    descripcion: "Terreno a mitad de cuadra, plano y listo para construir.",
    fotos: [
      { archivo: "lote-ituzaingo-el-pilar-1.webp", alt: "Terreno con pasto y cerco, con casas alrededor" },
    ],
    terreno: { frente: 10, fondo: 30 },
  },
  {
    id: "lote-castelar-esquina",
    operacion: "venta",
    tipo: "Lote",
    zona: "Castelar",
    direccion: "Esquina de Timbúes y San Pedro", // PLACEHOLDER
    precio: 87000,                          // PLACEHOLDER
    expensas: 0,
    ambientes: 0,
    cochera: false,
    titulo: "Lote en esquina, con ochava",
    descripcion: "Terreno en esquina, con dos frentes. Sirve para vivienda o para un local con entrada por la ochava.",
    fotos: [
      { archivo: "lote-castelar-esquina-1.webp", alt: "Terreno baldío con pasto y casas al fondo" },
    ],
    // "ochava": metros que se cortan de cada lado de la esquina.
    terreno: { frente: 12, fondo: 25, ochava: 3 },
  },
  {
    id: "casa-haedo-tacuari",
    operacion: "alquiler",
    tipo: "Casa",
    zona: "Haedo",
    direccion: "Tacuarí 0000",              // PLACEHOLDER
    precio: 980000,                         // PLACEHOLDER
    expensas: 0,
    ambientes: 3,
    cochera: false,
    titulo: "Casa de 3 ambientes con patio",
    descripcion: "Casa en una planta, sin expensas. La cocina sale directo al patio y el living da a la calle.",
    fotos: [
      { archivo: "casa-haedo-tacuari-1.webp", alt: "Casa de ladrillo en una planta" },
      { archivo: "casa-haedo-tacuari-2.webp", alt: "Cocina con mesa y sillas" },
    ],
    plano: {
      ambientes: [
        { nombre: "Patio", x: 0, y: 0, ancho: 8, largo: 3, exterior: true },
        { nombre: "Dormitorio 2", x: 0, y: 3, ancho: 3.6, largo: 3 },
        { nombre: "Cocina", x: 3.6, y: 3, ancho: 4.4, largo: 3.2 },
        { nombre: "Baño", x: 0, y: 6, ancho: 2.4, largo: 2.2, correrTexto: -0.4 },
        { nombre: "Paso", x: 2.4, y: 6, ancho: 1.2, largo: 2.2 },
        { nombre: "Living comedor", x: 3.6, y: 6.2, ancho: 4.4, largo: 5.3 },
        { nombre: "Dormitorio 1", x: 0, y: 8.2, ancho: 3.6, largo: 3.3 },
      ],
      puertas: [
        { x: 6.5, y: 11.5, eje: "h", largo: 0.9, lado: -1 },
        { x: 6.6, y: 3, eje: "h", largo: 0.9, lado: 1 },
        { x: 5.1, y: 6.2, eje: "h", largo: 1.4, paso: true },
        { x: 3.6, y: 6.6, eje: "v", largo: 0.9, paso: true },
        { x: 2.6, y: 6, eje: "h", largo: 0.8, lado: -1 },
        { x: 2.6, y: 8.2, eje: "h", largo: 0.8, lado: 1 },
        { x: 2.4, y: 7.4, eje: "v", largo: 0.7, lado: -1 },
      ],
      ventanas: [
        { x: 1.1, y: 3, eje: "h", largo: 1.4 },
        { x: 4.4, y: 3, eje: "h", largo: 1.4 },
        { x: 0, y: 6.5, eje: "v", largo: 0.6 },
        { x: 1, y: 11.5, eje: "h", largo: 1.5 },
        { x: 4.3, y: 11.5, eje: "h", largo: 1.6 },
      ],
    },
  },
  {
    id: "ph-moron-cabildo",
    operacion: "alquiler",
    tipo: "PH",
    zona: "Morón",
    direccion: "Cabildo 0000, PB 3",        // PLACEHOLDER
    precio: 690000,                         // PLACEHOLDER
    expensas: 0,
    ambientes: 2,
    cochera: false,
    titulo: "PH de 2 ambientes con patio propio",
    descripcion: "PH al fondo, sin expensas. El living ocupa todo el ancho y el patio es de uso propio.",
    fotos: [
      { archivo: "ph-moron-cabildo-1.webp", alt: "Living vacío con ventanal" },
      { archivo: "ph-moron-cabildo-2.webp", alt: "Cocina con estantes de madera" },
    ],
    plano: {
      ambientes: [
        { nombre: "Patio", x: 0, y: 0, ancho: 6, largo: 2.5, exterior: true },
        { nombre: "Baño", x: 0, y: 2.5, ancho: 2.4, largo: 1.9, correrTexto: -0.3 },
        { nombre: "Cocina", x: 0, y: 4.4, ancho: 2.4, largo: 2.6 },
        { nombre: "Paso", x: 2.4, y: 2.5, ancho: 1, largo: 4.5 },
        { nombre: "Dormitorio", x: 3.4, y: 2.5, ancho: 2.6, largo: 4.5 },
        { nombre: "Living comedor", x: 0, y: 7, ancho: 6, largo: 3.5 },
      ],
      puertas: [
        { x: 0.6, y: 10.5, eje: "h", largo: 0.9, lado: -1 },
        { x: 2.5, y: 7, eje: "h", largo: 0.8, paso: true },
        { x: 2.4, y: 5.3, eje: "v", largo: 0.8, paso: true },
        { x: 2.4, y: 3.6, eje: "v", largo: 0.7, lado: -1 },
        { x: 3.4, y: 5.9, eje: "v", largo: 0.8, lado: 1 },
        { x: 2.5, y: 2.5, eje: "h", largo: 0.8, lado: 1 },
      ],
      ventanas: [
        { x: 0.8, y: 2.5, eje: "h", largo: 0.6 },
        { x: 0, y: 5.2, eje: "v", largo: 1 },
        { x: 4, y: 2.5, eje: "h", largo: 1.4 },
        { x: 2.6, y: 10.5, eje: "h", largo: 2 },
      ],
    },
  },
  {
    id: "depto-castelar-carlos-casares",
    operacion: "alquiler",
    tipo: "Departamento",
    zona: "Castelar",
    direccion: "Carlos Casares 0000, 1.º C", // PLACEHOLDER
    precio: 890000,                         // PLACEHOLDER
    expensas: 140000,                       // PLACEHOLDER
    ambientes: 3,
    cochera: true,
    titulo: "3 ambientes con cochera en el edificio",
    descripcion: "El living queda en el centro y separa los dos dormitorios. Incluye una cochera en el subsuelo, que no está en el plano.",
    fotos: [
      { archivo: "depto-castelar-carlos-casares-1.webp", alt: "Living comedor amplio" },
      { archivo: "depto-castelar-carlos-casares-2.webp", alt: "Edificio con plantas en los balcones" },
    ],
    plano: {
      ambientes: [
        { nombre: "Balcón", x: 3, y: 0, ancho: 3.4, largo: 1.2, exterior: true },
        { nombre: "Dormitorio 1", x: 0, y: 1.2, ancho: 3, largo: 3.6 },
        { nombre: "Living comedor", x: 3, y: 1.2, ancho: 3.4, largo: 6.4 },
        { nombre: "Dormitorio 2", x: 6.4, y: 1.2, ancho: 2.8, largo: 3.6 },
        { nombre: "Baño", x: 0, y: 4.8, ancho: 3, largo: 1.7 },
        { nombre: "Lavadero", x: 0, y: 6.5, ancho: 3, largo: 1.1 },
        { nombre: "Cocina", x: 6.4, y: 4.8, ancho: 2.8, largo: 2.8 },
      ],
      puertas: [
        { x: 4.2, y: 7.6, eje: "h", largo: 0.9, lado: -1 },
        { x: 3, y: 3.8, eje: "v", largo: 0.8, lado: -1 },
        { x: 6.4, y: 3.8, eje: "v", largo: 0.8, lado: 1 },
        { x: 3, y: 5, eje: "v", largo: 0.7, lado: -1 },
        { x: 3, y: 6.7, eje: "v", largo: 0.7, lado: -1 },
        { x: 6.4, y: 5.2, eje: "v", largo: 1, paso: true },
      ],
      ventanas: [
        { x: 0.8, y: 1.2, eje: "h", largo: 1.4 },
        { x: 3.5, y: 1.2, eje: "h", largo: 2.4 },
        { x: 7.1, y: 1.2, eje: "h", largo: 1.4 },
        { x: 0, y: 5.3, eje: "v", largo: 0.6 },
        { x: 9.2, y: 5.7, eje: "v", largo: 1 },
      ],
    },
  },
  {
    id: "monoambiente-ituzaingo-mansilla",
    operacion: "alquiler",
    tipo: "Departamento",
    zona: "Ituzaingó",
    direccion: "Mansilla 0000, 3.º F",      // PLACEHOLDER
    precio: 450000,                         // PLACEHOLDER
    expensas: 58000,                        // PLACEHOLDER
    ambientes: 1,
    cochera: false,
    titulo: "Monoambiente con cocina separada",
    descripcion: "Monoambiente interno y silencioso, con hall de entrada y cocina con ventana.",
    fotos: [
      { archivo: "monoambiente-ituzaingo-mansilla-1.webp", alt: "Ambiente con escritorio y ventana" },
      { archivo: "monoambiente-ituzaingo-mansilla-2.webp", alt: "Cocina blanca en L" },
    ],
    plano: {
      ambientes: [
        { nombre: "Living dormitorio", x: 0, y: 0, ancho: 3.4, largo: 5.9 },
        { nombre: "Cocina", x: 3.4, y: 0, ancho: 2, largo: 2.2 },
        { nombre: "Baño", x: 3.4, y: 2.2, ancho: 2, largo: 1.9, correrTexto: -0.35 },
        { nombre: "Hall", x: 3.4, y: 4.1, ancho: 2, largo: 1.8, correrTexto: 0.5, sinMedidas: true },
      ],
      puertas: [
        { x: 5.4, y: 4.2, eje: "v", largo: 0.9, lado: -1 },
        { x: 3.4, y: 4.4, eje: "v", largo: 0.9, paso: true },
        { x: 3.4, y: 0.7, eje: "v", largo: 0.9, paso: true },
        { x: 3.55, y: 4.1, eje: "h", largo: 0.7, lado: -1 },
      ],
      ventanas: [
        { x: 0.8, y: 0, eje: "h", largo: 1.8 },
        { x: 3.9, y: 0, eje: "h", largo: 1 },
      ],
    },
  },
];
