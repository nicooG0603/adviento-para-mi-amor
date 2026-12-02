/**
 * =====================================================================
 *  CONFIGURACIÓN PERSONALIZABLE DE TU CALENDARIO DE ADVIENTO
 *  Edita este único archivo para poner sus nombres, fotos, canciones
 *  y mensajes propios. No necesitas tocar nada de código técnico.
 * =====================================================================
 */

const CALENDAR_CONFIG = {
  // Textos de portada y encabezado
  fromName: "Tu persona favorita",
  toName: "mi vida",
  title: "Para mi Amor",
  titleEmojis: "✨🎄",
  splashWhisper: "24 días recordándote por qué eres lo mejor que me pasó en la vida",
  footerLoveLine: "Hecho con todo mi corazón, solo para ti ♥",

  // Año y cantidad de días (puedes elegir 24 o 25; ya hay contenido listo para ambos)
  year: 2026,
  totalDays: 24,

  // Opcional: tu número de WhatsApp con código de país SIN "+" ni espacios (ej: "5491112345678").
  // Si lo dejas vacío "", igual funcionará el botón para elegir tu chat al canjear un cupón.
  whatsappNumber: "",

  // Opcional: clave secreta al abrir el sobre (ej: "1402" por su aniversario).
  // Déjalo vacío "" para que ella entre directo al tocar el sobre.
  pin: "",
  pinHint: "Nuestra fecha especial (4 números)"
};

/**
 * Mensajitos cursis que aparecen si ella intenta abrir un día futuro
 */
const LOCKED_MESSAGES = [
  "¡Qué linda ansiedad, amorcito! Mientras tanto, te mando un abrazo gigante a la distancia ♥",
  "Esa sorpresa todavía se está envolviendo con moño y besitos. ¡Vuelve ese día!",
  "Me encanta que tengas tantas ganas de abrirla… pero lo bueno se espera juntitos ✨",
  "Todavía falta un poquito, mi vida. Cierra los ojos 3 segundos e imagina que te doy un beso en la frente.",
  "Paciencia, corazón mío. Hoy ya puedes sacar una notita del Frasco de Amor 💌"
];

/**
 * Frasco de Amor: notitas cursis infinitas para cuando te extrañe
 */
const LOVE_JAR_NOTES = [
  "Si pudiera volver a elegir en esta vida y en mil más, volvería a correr directo hacia tus brazos.",
  "Tu risa es oficialmente mi sonido favorito en todo el planeta Tierra.",
  "A veces te miro distraída y pienso: ¿en qué momento tuve tanta suerte de coincidir contigo?",
  "Eres mi lugar seguro, mi hogar favorito y la calma de todos mis días agitados.",
  "Me encantan hasta tus manías más chiquitas, esas que ni siquiera sabes que haces.",
  "Cada mensaje tuyo me mejora el día en menos de un segundo. Sí, así de fácil me haces feliz.",
  "Gracias por enseñarme que el amor bonito, tranquilo y loco a la vez sí existe.",
  "Tus abrazos tienen superpoderes: reinician mi cerebro y me arreglan el alma.",
  "Si hoy te sientes cansada, recuerda que estoy absurdamente orgulloso de la mujer increíble que eres.",
  "No hay plan en el mundo que me guste más que no hacer nada, siempre y cuando sea a tu lado.",
  "Eres mi primer pensamiento bonito en la mañana y el último antes de quedarme dormido.",
  "Prometo cuidarte el corazón, celebrarte cada logro y sostenerte la mano cuando el día pese.",
  "Tus ojitos brillan distinto cuando hablas de algo que te emociona, y me derrito cada vez.",
  "Contigo aprendí que la Navidad no es una fecha: es cualquier momento donde te tengo cerquita.",
  "Te amo en tus días luminosos, en tus días grises, despeinada, dormida y muriéndote de risa.",
  "Eres mi persona favorita para compartir silencios, chismes, comidas ricas y sueños gigantes.",
  "Solo pasaba a recordarte que eres preciosa por fuera, pero aún más hermosa por dentro.",
  "Me gustas más hoy que ayer, y ya sé con certeza que mañana me vas a gustar todavía más.",
  "Gracias por existir y por hacer que mi vida sea mil veces más cálida desde que llegaste.",
  "Cuando quieras un beso infinito y un abrazo apachurrador, solo dime 'Frasco de Amor' y voy corriendo."
];

/**
 * =====================================================================
 *  LAS 24 (O 25) SORPRESAS DEL CALENDARIO
 *  Tipos disponibles:
 *   - "letter"  : Carta romántica (paragraphs[], signature, finale?)
 *   - "scratch" : Raspa y Gana táctil con el dedo (intro, emoji, prizeTitle, prizeText)
 *   - "coupon"  : Vale canjeable (headline, description, finePrint)
 *   - "photo"   : Polaroid 3D giratoria (image, caption, backNote, fallbackIcon)
 *   - "reasons" : Mazo interactivo de razones (reasons[])
 *   - "song"    : Disco de vinilo giratorio (songTitle, artist, lyric, note, url)
 *   - "riddle"  : Acertijo o promesa interactiva (question, buttonLabel, answer)
 * =====================================================================
 */
const CALENDAR_DAYS = [
  {
    day: 1,
    type: "letter",
    title: "Bienvenida a nuestro Diciembre ✨",
    paragraphs: [
      "Hola, mi amor. Si estás leyendo esto, significa que empezó nuestra cuenta regresiva más bonita del año.",
      "Quise hacerte este calendario con mis propias manos porque te mereces despertar cada mañana sabiendo lo muchísimo que te amo, lo especial que eres para mí y lo feliz que me hace compartir la vida contigo.",
      "Cada día de diciembre tiene un pedacito de mi corazón guardado solo para ti. Prométeme una cosa: disfrútalo despacito, una sorpresa por día, sabiendo que detrás de cada casilla estoy yo sonriendo como bobo pensando en ti."
    ],
    signature: "Con todo mi amor, siempre tuyo ♥"
  },
  {
    day: 2,
    type: "coupon",
    title: "Tu primer vale navideño 🎟️",
    headline: "Vale por una cita sorpresa planeada 100% por mí",
    description: "Tú solo tienes que ponerte preciosa (que ya lo eres sin intentar) y dejarte llevar. Yo me encargo de la comida, el plan y llenarte de besos todo el camino.",
    finePrint: "Válido cualquier día que digas «amor, quiero mi cita» ♥"
  },
  {
    day: 3,
    type: "reasons",
    title: "5 cositas tuyas que me derriten 💕",
    reasons: [
      "1. Cómo se te iluminan los ojos cuando me cuentas algo que te emocionó.",
      "2. La paz instantánea que siento apenas apoyo mi cabeza cerquita de ti.",
      "3. Tu forma tan linda y noble de cuidar a las personas que quieres.",
      "4. Esa risita contagiosa tuya que me hace olvidar cualquier problema.",
      "5. Que contigo puedo ser 100% yo mismo y sentirme el hombre más afortunado del mundo."
    ]
  },
  {
    day: 4,
    type: "scratch",
    title: "Raspa con tu dedito ✨",
    intro: "Frota la tarjetita dorada para descubrir tu sorpresa escondida de hoy:",
    emoji: "💆‍♀️🕯️",
    prizeTitle: "¡Sesión VIP de masajes y apapachos!",
    prizeText: "Te ganaste 30 minutos (o los que pidas) de masajes relajantes en espalda, cuello y pies, con música suavecita y cero quejas de mi parte."
  },
  {
    day: 5,
    type: "song",
    title: "Una canción que suena a nosotros 🎵",
    songTitle: "Perfect",
    artist: "Ed Sheeran",
    lyric: "«I found a love, to carry more than just my secrets, to carry love, to carry children of our own…»",
    note: "Puedes cambiar esta canción en data/calendar.js por ESA canción nuestra que apenas suena me hace pensar directo en tus ojitos y en bailarla lento contigo en la cocina.",
    url: "https://open.spotify.com/search/Ed%20Sheeran%20Perfect"
  },
  {
    day: 6,
    type: "photo",
    title: "Un recuerdo que guardo en el alma 📸",
    // Coloca una foto real en assets/photos/dia6.jpg y escribe "./assets/photos/dia6.jpg"
    image: "",
    fallbackIcon: "🎄💑",
    caption: "Nosotros, mi foto favorita del mundo ♥",
    backNote: "Toca 'Dar vuelta' siempre que necesites recordar que elegiría revivir este día contigo mil veces seguidas. (Aquí puedes poner una foto real nuestra cuando quieras ♥)"
  },
  {
    day: 7,
    type: "riddle",
    title: "Un acertijo bien cursi 💫",
    question: "Pregunta seria: ¿Qué lugar en todo el mapa tiene el clima más calentito, cura cualquier mal día al instante y es mi sitio favorito para vivir?",
    buttonLabel: "Ver la respuesta ♥",
    answer: "Tus brazos. Literalmente no existe hotel 5 estrellas ni playa paradisíaca que le gane a abrazarte fuerte."
  },
  {
    day: 8,
    type: "letter",
    title: "Lo que a veces no te digo suficiente 💌",
    paragraphs: [
      "A veces la rutina corre rápido y se me olvida frenar el reloj para decirte algo importantísimo: te admiro muchísimo.",
      "Admiro tu fuerza cuando algo cuesta, tu dulzura incluso en días pesados y la luz tan bonita que dejas en cada lugar al que entras.",
      "No solo estoy perdidamente enamorado de ti; también soy tu fan número uno. Siempre voy a estar en primera fila aplaudiéndote."
    ],
    signature: "Tu admirador eterno ✨"
  },
  {
    day: 9,
    type: "coupon",
    title: "Vale contra antojos nocturnos 🍫",
    headline: "Vale por tu postre o antojo favorito sin excusas",
    description: "Helado, chocolate, cafecito, algo salado o lo que se te cruce por la mente: yo invito, yo voy a buscarlo y lo comemos juntitos viendo algo lindo.",
    finePrint: "Canjeable incluso en pijama y sin importar la hora ♥"
  },
  {
    day: 10,
    type: "scratch",
    title: "Tu boleto dorado del día 10 🌟",
    intro: "Raspa suavemente con el dedo para revelar tu deseo concedido:",
    emoji: "🎬🍿",
    prizeTitle: "¡Noche de maratón elegida 100% por ti!",
    prizeText: "Tú eliges las películas navideñas (o la serie que quieras), yo preparo los snacks, las mantitas y te hago piojito hasta que te quedes dormida en mi pecho."
  },
  {
    day: 11,
    type: "reasons",
    title: "5 promesas chiquitas (y enormes) 💍",
    reasons: [
      "1. Prometo escucharte siempre con atención, incluso cuando me cuentes el chisme más largo del mundo.",
      "2. Prometo nunca acostarme enojado contigo sin antes abrazarte y recordarte que somos un equipo.",
      "3. Prometo sacarte fotos lindas cada vez que te sientas hermosa (o sea, todos los días).",
      "4. Prometo robarte besos inesperados en la cocina, en la calle y en los semáforos.",
      "5. Prometo seguir conquistándote como si fuera nuestra primera cita, todos los años que vengan."
    ]
  },
  {
    day: 12,
    type: "letter",
    title: "¡Mitad de camino hacia Navidad! 🎄",
    paragraphs: [
      "Ya vamos por la mitad de nuestro calendario de adviento y sigo pensando exactamente lo mismo que el día 1: qué suerte infinita tengo de tenerte en mi vida.",
      "Me encanta construir tradiciones contigo. Me encanta imaginar todas las Navidades que nos faltan por pasar juntos, decorando, riéndonos y brindando por nosotros.",
      "Gracias por ser mi compañera de aventuras, mi mejor amiga y el amor más bonito que pude soñar."
    ],
    signature: "Hasta la mitad del camino y hasta el infinito ♥"
  },
  {
    day: 13,
    type: "song",
    title: "Banda sonora para abrazarte lento 🎶",
    songTitle: "All I Want for Christmas Is You",
    artist: "Mariah Carey",
    lyric: "«I don't want a lot for Christmas, there is just one thing I need…»",
    note: "Suena súper cliché, lo sé… pero es 100% verdad: no necesito mil regalos debajo del árbol si te tengo a ti riéndote a mi lado.",
    url: "https://open.spotify.com/search/All%20I%20Want%20for%20Christmas%20Is%20You"
  },
  {
    day: 14,
    type: "coupon",
    title: "Vale de desayuno de reina ☕🥐",
    headline: "Vale por desayuno o merienda preparada con amor",
    description: "No mueves un solo dedo: te preparo algo delicioso, con tu bebida favorita bien calentita y una notita cursi al lado del plato.",
    finePrint: "Incluye besos de buenos días ilimitados ♥"
  },
  {
    day: 15,
    type: "photo",
    title: "Mi sonrisa favorita del universo 📷",
    image: "",
    fallbackIcon: "✨🥰",
    caption: "Si pudiera enmarcar tu risa, llenaría toda la casa",
    backNote: "Cada vez que sonríes así, el mundo entero se vuelve un poquito mejor. Gracias por regalarme momentos tan mágicos."
  },
  {
    day: 16,
    type: "riddle",
    title: "Adivina qué estoy pensando ahora 💭",
    question: "Si pudieras leer mi mente en este instante exacto, ¿cuál crees que es la frase que más se repite todos los días desde que te conocí?",
    buttonLabel: "Leer mi mente ✨",
    answer: "«Qué hermosa es, dios mío… cómo la amo». (Sí, lo pienso aproximadamente 437 veces al día)."
  },
  {
    day: 17,
    type: "scratch",
    title: "Sorpresa raspable navideña 🎁",
    intro: "Raspa con tu dedito para desbloquear tu comodín romántico:",
    emoji: "👑💖",
    prizeTitle: "¡Comodín de «Hoy tienes la razón en todo»!",
    prizeText: "Úsalo cuando quieras ganar un debate pequeño o decidir qué cenamos hoy sin discusión. Viene acompañado de 10 besos en el cachete."
  },
  {
    day: 18,
    type: "letter",
    title: "Si algún día dudas de ti… 🌸",
    paragraphs: [
      "Quiero que guardes este día para volver a leerlo siempre que tengas un día difícil o te sientas chiquita.",
      "Ojalá pudieras verte por 5 segundos a través de mis ojos: verías a una mujer brillante, valiente, tierna, divertida y capaz de todo lo que se proponga.",
      "No tienes que cargar nada sola nunca más. Aquí tienes mis manos, mi hombro y mi corazón entero para apoyarte siempre."
    ],
    signature: "Tu refugio seguro, hoy y siempre ♥"
  },
  {
    day: 19,
    type: "reasons",
    title: "5 momentos contigo que jamás olvidaré ✨",
    reasons: [
      "1. La primera vez que sentí esos nervios bonitos en la panza al verte llegar.",
      "2. Nuestras charlas largas que se pasan volando sin mirar el reloj.",
      "3. Esos ataques de risa tontos donde nos duele la panza y no podemos parar.",
      "4. Cada vez que me tomas la mano sin decir nada y todo se siente en paz.",
      "5. Cada día común y corriente que, solo por estar tú, se vuelve inolvidable."
    ]
  },
  {
    day: 20,
    type: "coupon",
    title: "Vale de aventura juntitos 🌅",
    headline: "Vale por una escapada o paseo romántico al atardecer",
    description: "Elegimos un lugar lindo para caminar de la mano, sacarnos mil fotos, tomar algo rico y ver caer la tarde hablando de nuestros sueños.",
    finePrint: "Prohibido apurarse; el reloj no manda ese día ♥"
  },
  {
    day: 21,
    type: "song",
    title: "Para escuchar cerrando los ojos 🎧",
    songTitle: "Lover",
    artist: "Taylor Swift",
    lyric: "«We could leave the Christmas lights up 'til January… This is our place, we make the rules…»",
    note: "Por mí dejaría las luces navideñas prendidas todo el año si eso significa seguir bailando contigo y armando nuestro propio mundo.",
    url: "https://open.spotify.com/search/Taylor%20Swift%20Lover"
  },
  {
    day: 22,
    type: "scratch",
    title: "¡Faltan solo 2 días! Raspa aquí 🎄",
    intro: "Una pista especial antes de Nochebuena… raspa suavemente:",
    emoji: "🤗💋",
    prizeTitle: "¡Abrazo de oso nivel máximo + deseo secreto!",
    prizeText: "Cuando nos veamos hoy o mañana, dime el código secreto «Estrella de Navidad» y te debo un abrazo larguísimo de esos que te levantan del piso."
  },
  {
    day: 23,
    type: "photo",
    title: "Víspera de la víspera ✨",
    image: "",
    fallbackIcon: "🌟🥂",
    caption: "Brindando por todo lo que vivimos y lo que viene",
    backNote: "Mañana es Nochebuena y ya se me llena el pecho de gratitud por haber terminado este año tomándote de la mano. Te amo con toda mi alma."
  },
  {
    day: 24,
    type: "letter",
    finale: true,
    title: "¡Feliz Nochebuena, amor de mi vida! 🎄♥",
    paragraphs: [
      "Llegamos al día 24, mi amor… y aunque hoy se termine este calendario, las ganas de cuidarte, mimarte y recordarte cuánto te amo no se terminan nunca.",
      "Gracias por ser el regalo más hermoso que me dio la vida. No existe nada envuelto en papel brillante que se compare con tenerte cerca, escuchar tu voz, sostener tu mano y mirar el futuro imaginándote siempre a mi lado.",
      "Esta noche, cuando brindemos y pidamos un deseo, ya sabes exactamente cuál va a ser el mío: seguir sumando diciembres, risas, abrazos y vida entera junto a ti.",
      "¡Feliz Navidad, mi persona favorita en el universo! Te amo hoy, mañana y en todas las Navidades que nos quedan por vivir."
    ],
    signature: "Tuyo para siempre, con todo mi corazón ♥✨"
  },
  {
    day: 25,
    type: "coupon",
    title: "¡Feliz Navidad! Regalo Bonus 🎅🎁",
    headline: "Vale maestro por un deseo libre de Navidad",
    description: "Hoy es 25 de diciembre y te ganaste un deseo libre: un plan, una cena, un capricho o un día entero dedicado 100% a consentirte.",
    finePrint: "¡Feliz Navidad, mi amor! ♥"
  }
];
