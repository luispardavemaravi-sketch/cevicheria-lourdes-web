/**
 * Datos editables de Cevichería Lourdes.
 * Modifica este archivo para actualizar horarios, teléfonos, fotos o precios
 * sin tocar el HTML ni la lógica de renderizado.
 */
const SITE_CONFIG = {
  /** Número en formato internacional sin "+" (usado en wa.me y tel:) */
  whatsapp: "51921654873",

  /** Número formateado tal como se muestra al público */
  telefono: "921 654 873",

  /** Mensaje prellenado cuando el cliente toca los botones generales de WhatsApp */
  mensajeWhatsApp: "Hola, quiero hacer un pedido para llevar.",

  /** Enlace directo de ruta en Google Maps */
  mapa: "https://www.google.com/maps/dir/?api=1&destination=-11.9799214,-76.9162444",

  /** Enlace embebido de Google Maps para mostrar el mapa en la sección de contacto */
  mapaEmbed:
    "https://www.google.com/maps?q=-11.9799214,-76.9162444&z=16&output=embed",

  /** Horario visible y parámetros en formato 24h (hora de Lima) para el indicador Abierto/Cerrado */
  horario: "7:30 a. m. a 3:00 p. m.",
  horarioApertura: 7.5, // 07:30
  horarioCierre: 15, // 15:00
  diasAbierto: [0, 1, 2, 3, 4, 5, 6], // 0 = Domingo ... 6 = Sábado

  pagos: "Yape · Plin · Efectivo",
  direccion: "Cerca del A.H. Casa Huerta, La Campiña, Lurigancho-Chosica",

  /**
   * Fotos de la galería.
   * Guarda tus fotos reales en la carpeta `fotos/` como 1.jpg ... 5.jpg.
   * Si alguna no existe todavía, se carga automáticamente `respaldo`.
   */
  galeria: [
    "1535399831218-d5bd36d1a6b3",
    "1599487488170-d11ec9c172f0",
    "1512058564366-18510be2db19",
    "1626645738196-c2a7c87a8f58",
    "1603133872878-684f208fb84b",
  ].map((unsplashId, indice) => ({
    foto: `fotos/${indice + 1}.jpg`,
    respaldo: `https://images.unsplash.com/photo-${unsplashId}?w=900&q=80`,
  })),

  /**
   * Carta de platos.
   * - precio: número en soles (ej. 15) o `null` para mostrar "Consultar".
   * - foto: ruta local (ej. "fotos/ceviche.jpg"), URL externa o "" si no aparece en el carrusel.
   */
  platos: [
    {
      nombre: "Ceviche de pescado",
      categoria: "Ceviches",
      precio: 15,
      descripcion:
        "Cortado al pedido. Tú eliges camote, cebolla, cancha o lechuga.",
      foto: "https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=1400&q=80",
    },
    {
      nombre: "Arroz con mariscos",
      categoria: "Arroces",
      precio: 15,
      descripcion: "Jugoso, bien aderezado y con su salsa criolla.",
      foto: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1000&q=80",
    },
    {
      nombre: "Chaufa de mariscos",
      categoria: "Arroces",
      precio: 15,
      descripcion: "Salteado a fuego fuerte, con cebolla china y kion.",
      foto: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=1000&q=80",
    },
    {
      nombre: "Porción de chicharrón",
      categoria: "Piqueos",
      precio: 18,
      descripcion: "Crocante por fuera. Para picar al centro de la mesa.",
      foto: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1000&q=80",
    },
    {
      nombre: "Parihuela",
      categoria: "Sopas",
      precio: null,
      descripcion: "Sopa marina espesa y picante, de las que levantan.",
      foto: "",
    },
    {
      nombre: "Chilcano",
      categoria: "Sopas",
      precio: 6,
      descripcion: "Caldo caliente de pescado con limón.",
      foto: "",
    },
  ],
};
