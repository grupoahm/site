/* ==========================================================
   CONFIGURACIÓN DE GRUPO HM
   Edita SOLO este archivo para cambiar enlaces y datos.
   No necesitas tocar index.html ni app.js.
   ========================================================== */
const CONFIG = {

  nombreSitio: "Grupo HM",
  anio: new Date().getFullYear(),

  /* ---------- TV EN VIVO ----------
     ⚠️ AVISO: todavía NO hay URL de TV en vivo.
     Mientras esté vacía ("") se muestra la pantalla de espera con el logo.
     Cuando la tengas, pégala aquí. Acepta:
       - Streams HLS:  https://servidor.com/canal/index.m3u8
       - Video normal: https://servidor.com/video.mp4
  */
  tvUrl: "",
  tvMensajeEspera: "Nuestra señal está por comenzar. Vuelve en unos minutos.",

  /* ---------- RADIO EN VIVO ---------- */
  radioUrl: "https://stream.playerlive.info:8089/live.aac",
  radioNombre: "Otoro Radio · Grupo HM",

  /* ---------- REDES SOCIALES ----------
     Deja url: "" para mostrar la tarjeta como "Próximamente".
     icono puede ser: tiktok, instagram, facebook, youtube, whatsapp */
  redes: [
    { nombre: "TikTok",             icono: "tiktok",    url: "https://www.tiktok.com/@otororadio_grupoahm?lang=en" },
    { nombre: "Instagram",          icono: "instagram", url: "https://www.instagram.com/grupo_ahm/" },
    { nombre: "Facebook Radio",     icono: "facebook",  url: "https://www.facebook.com/otororadio.intibuca" },
    { nombre: "Facebook Canal TV",  icono: "facebook",  url: "https://www.facebook.com/SomosTeleOtoroHn" },
    { nombre: "YouTube",            icono: "youtube",   url: "" },   // No tenemos aún
    { nombre: "Canal de WhatsApp",  icono: "whatsapp",  url: "https://whatsapp.com/channel/0029Vb2hWDr2f3EEVyIMYi12" },
    // WhatsApp directo (futuro): pon el enlace, ej. "https://wa.me/504XXXXXXXX"
    { nombre: "WhatsApp",           icono: "whatsapp",  url: "" }
  ],

  /* ---------- VIDEOS RECIENTES ----------
     Agrega o quita bloques { } libremente. Cada video necesita:
       url: enlace de YouTube, TikTok, Instagram, Facebook o archivo .mp4 local (ej. "videos/mi-video.mp4")
       titulo y descripcion: textos cortos
       miniatura (opcional): imagen local, ej. "img/video1.jpg"
  */
  videos: [
    { titulo: "Video destacado 1", descripcion: "Lo último de Grupo HM en Instagram.", url: "https://www.instagram.com/p/Dg3SM6gnNTl/", miniatura: "" },
    { titulo: "Video destacado 2", descripcion: "Reel reciente desde nuestro Facebook.", url: "https://www.facebook.com/reel/2259807841677855", miniatura: "" },
    { titulo: "Video destacado 3", descripcion: "No te pierdas esta publicación.", url: "https://www.instagram.com/p/DdRF9t_DcLc/", miniatura: "" }
  ]
};
