export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_LETTERS = 50;

export interface SolicitudCarta {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (datos: SolicitudCarta) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\n¡Jo, jo, jo! Acabo de recibir tu hermosa carta en mi escritorio del Polo Norte, y me dio muchísima alegría leerte desde ${ciudad}. Los elfos dejaron por un momento sus pinceles de madera para escuchar lo que escribiste, y hasta Rodolfo iluminó el taller con su nariz roja de pura emoción.\n\nGracias de corazón por tomarte el tiempo de escribirme. Ya guardé tu carta junto al mapa de nuestra ruta navideña para que el trineo pase con cuidado por ${ciudad} en Nochebuena.\n\nCon cariño,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `Hola ${nombre},\n\n¡Qué alegría recibir noticias tuyas desde ${ciudad}! Estábamos revisando las listas y preparando los últimos detalles del trineo cuando un elfo mensajero llegó corriendo con tu sobre.\n\nMuchas gracias por tu carta y por tus palabras tan especiales. Rodolfo y los demás renos ya están practicando sus vuelos nocturnos, y ten por seguro que ${ciudad} está marcada con una estrella dorada en nuestro recorrido.\n\nUn abrazo abrigado desde el Polo Norte,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre},\n\n¡Jo, jo, jo! Te escribo junto a la chimenea del taller mientras afuera cae nieve fresca. Tu carta viajó directo desde ${ciudad} hasta mis manos, y quiero agradecerte mucho por compartir tus deseos e ilusión conmigo.\n\nLos elfos ya están trabajando a toda marcha con cascabeles y lazos, mientras yo ajusto las riendas del trineo junto a Rodolfo. Sigue cuidando esa magia navideña en ${ciudad}; pronto nos veremos bajo el cielo estrellado.\n\nCon todo mi afecto,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} en ${ciudad},\n\n¡Muchas gracias por enviarme tu carta! Cada mensaje que llega desde ${ciudad} llena de calidez nuestro taller en el Polo Norte. Incluso los elfos más ocupados se detuvieron a sonreír cuando leí tus líneas en voz alta.\n\nRodolfo ya tiene su nariz brillante lista para guiar el trineo entre las nubes, y prometo llevar un poquito de alegría navideña rumbo a tu hogar.\n\nFelices fiestas,\nSanta Claus`,
];

/**
 * Genera la respuesta de Santa Claus para una carta recibida.
 * Diseñada como función asíncrona aislada para poder reemplazarla
 * fácilmente en el futuro por una llamada a un modelo de IA.
 */
export async function generarRespuesta(
  datos: SolicitudCarta
): Promise<string> {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];
  return plantilla(datos);
}

// Almacén en memoria persistente entre recargas en desarrollo
const globalForSanta = globalThis as typeof globalThis & {
  __cartasSanta?: CartaGuardada[];
};

function getStore(): CartaGuardada[] {
  if (!globalForSanta.__cartasSanta) {
    globalForSanta.__cartasSanta = [];
  }
  return globalForSanta.__cartasSanta;
}

export function guardarCarta(
  datos: SolicitudCarta & { respuesta: string }
): CartaGuardada {
  const store = getStore();
  const registro: CartaGuardada = {
    id: crypto.randomUUID(),
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    fecha: new Date().toISOString(),
  };

  store.unshift(registro);
  if (store.length > MAX_STORED_LETTERS) {
    store.length = MAX_STORED_LETTERS;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaGuardada[] {
  return [...getStore()];
}
