/**
 * Contenido principal de "El hilo de luz".
 *
 * Aquí editas todos los textos y fotos del regalo sin tocar el resto del código.
 */

/** Punto focal CSS (object-position) para evitar cortar rostros en las fotos. */
export type EncuadreFoto =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'center top'
  | 'center bottom'
  | (string & {});

export interface FotoRecuerdo {
  /** Ruta relativa dentro de /public/fotos/ (ej. "2023/foto-01.webp"). */
  archivo: string;
  /** Descripción accesible de la foto para lectores de pantalla. */
  alt: string;
  /** Encuadre CSS (object-position), por ejemplo "center", "top" o "50% 25%". */
  encuadre: EncuadreFoto;
}

export interface SeccionComienzo {
  /** Foto que acompaña el inicio de la historia. */
  foto: FotoRecuerdo;
  /** Título corto del recuerdo inicial. */
  titulo: string;
  /** Texto del comienzo de nuestra historia. */
  texto: string;
}

export interface AnioHistoria {
  /** Año del capítulo (se pueden añadir o quitar años libremente). */
  anio: number;
  /** Título breve para resumir este año. */
  titulo: string;
  /** Mensaje principal de este año. */
  mensaje: string;
  /** Lista flexible de fotos del año. */
  fotos: FotoRecuerdo[];
  /**
   * Ruta (mismo valor que `archivo`) de la foto principal del año.
   * Si se deja vacía o no coincide, se usará la primera foto de `fotos`.
   */
  fotoPrincipal: string;
}

export interface PreguntaRecuerdo {
  /** Pregunta de la escena "¿Adivinas?". */
  texto: string;
  /** Exactamente 3 opciones posibles. */
  opciones: [string, string, string];
  /** Índice de la respuesta correcta: 0 (primera), 1 (segunda) o 2 (tercera). */
  correcta: 0 | 1 | 2;
  /** Mensaje cariñoso cuando elige otra opción. */
  mensajeError: string;
  /** Mensaje al acertar la respuesta. */
  mensajeAcierto: string;
}

export interface SeccionTimba {
  /** Título de la escena y del menú. */
  titulo: string;
  /** Subtítulo de la escena. */
  subtitulo: string;
  /** Texto principal sobre Timba. */
  texto: string;
  /** Etiqueta del botón interactivo. */
  boton: string;
  /** Mensaje al tocar la huellita. */
  mensajeHuella: string;
  /** Lista de fotos de Timba (la primera es la foto principal). */
  fotos: FotoRecuerdo[];
}

export interface CartaNavidad {
  /** Párrafos de la carta (puedes agregar o quitar). Si uno empieza por "# ", se muestra como frase grande. */
  parrafos: string[];
  /** Despedida y firma al cierre de la carta. */
  firma: string;
}

export interface CierreHistoria {
  /** Mensaje final junto al árbol iluminado. */
  mensaje: string;
  /** Sorpresa o mensaje oculto opcional al final. */
  sorpresa?: string;
}

export interface ContenidoHistoria {
  /** Nombre o apodo de tu pareja. */
  nombrePareja: string;
  /** Tu nombre o firma corta. */
  miNombre: string;
  /** Mensaje breve de bienvenida en la escena 1 (Inicio). */
  mensajeInicio: string;
  /** Escena 2: El comienzo. */
  comienzo: SeccionComienzo;
  /** Escena 3: Los años (cantidad flexible de años y fotos). */
  anios: AnioHistoria[];
  /** Escena 4: ¿Adivinas? */
  pregunta: PreguntaRecuerdo;
  /** Escena 5: Lo que amo de ti (5 razones). */
  razones: [string, string, string, string, string];
  /** Foto que aparece dentro de cada regalo, en el mismo orden que `razones`. */
  fotosRazones: [FotoRecuerdo, FotoRecuerdo, FotoRecuerdo, FotoRecuerdo, FotoRecuerdo];
  /** Escena 6: Timba. */
  timba: SeccionTimba;
  /** Escena 7: La carta. */
  carta: CartaNavidad;
  /** Escena 8: Nuestro árbol. */
  cierre: CierreHistoria;
  /** Ruta opcional a un archivo de audio en /public (ej. "audio/cancion.mp3"). */
  musica?: string;
}

/** Convierte una ruta relativa (ej. "2023/foto-01.webp") en URL lista para <img src>. */
export function resolverRutaFoto(archivo: string): string {
  const limpia = archivo.replace(/^\/+/, '').replace(/^fotos\//, '');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}fotos/${limpia}`;
}

/** Devuelve la foto principal de un año (con respaldo seguro a la primera disponible). */
export function obtenerFotoPrincipal(anio: AnioHistoria): FotoRecuerdo | null {
  if (anio.fotos.length === 0) {
    return null;
  }
  return anio.fotos.find((foto) => foto.archivo === anio.fotoPrincipal) ?? anio.fotos[0];
}

export const content: ContenidoHistoria = {
  nombrePareja: 'Andrea Valentina',
  miNombre: 'Carlos',
  mensajeInicio:
    'Si la vida nos juntó de nuevo, es porque tiene algo maravilloso preparado para nosotros.',

  comienzo: {
    foto: {
      archivo: '2022/foto-01.webp',
      alt: 'Andrea Valentina y Carlos, muy juntos, en una foto de 2022',
      encuadre: 'center',
    },
    titulo: 'La vida nos juntó de nuevo',
    texto:
      'Nuestra historia comenzó en 2016. Éramos mucho más jóvenes y tal vez no sabíamos muy bien lo que era amar, pero vivimos años maravillosos. Después, por cosas de la vida, nos separamos, y con el tiempo lo nuestro terminó.\n\nPero ese amor que nació sin buscarlo nunca se fue. La llama siguió ahí, encendida bajito, durante todos los años que estuvimos separados.\n\nMucho tiempo después, el destino nos volvió a cruzar en el camino. Y poco a poco esa llama fue despertando y creciendo, hasta llegar a lo que somos hoy.\n\nVolver a coincidir contigo es lo mejor que me ha pasado en la vida. Entre risas, lágrimas y caricias, haces que mi vida se sienta completa.',
  },

  anios: [
    {
      anio: 2022,
      titulo: 'Donde volvimos a empezar',
      mensaje:
        'Ya no éramos los mismos muchachos de 2016. Habíamos crecido, cada uno por su lado, pero bastó volver a estar cerca para entender que lo que sentíamos seguía vivo.\n\nVolvimos poco a poco, con más madurez y con el corazón abierto. Y ese año comprendí que hay amores que no terminan, solo esperan su momento.',
      fotoPrincipal: '2022/foto-05.webp',
      fotos: [
        {
          archivo: '2022/foto-01.webp',
          alt: 'Nosotros en 2022, foto 1',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-02.webp',
          alt: 'Nosotros en 2022, foto 2',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-03.webp',
          alt: 'Nosotros en 2022, foto 3',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-04.webp',
          alt: 'Nosotros en 2022, foto 4',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-05.webp',
          alt: 'Nosotros en 2022, foto 5',
          encuadre: '50% 40%',
        },
        {
          archivo: '2022/foto-06.webp',
          alt: 'Nosotros en 2022, foto 6',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-07.webp',
          alt: 'Nosotros en 2022, foto 7',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-08.webp',
          alt: 'Nosotros en 2022, foto 8',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-09.webp',
          alt: 'Nosotros en 2022, foto 9',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-10.webp',
          alt: 'Nosotros en 2022, foto 10',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-11.webp',
          alt: 'Nosotros en 2022, foto 11',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-12.webp',
          alt: 'Nosotros en 2022, foto 12',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-13.webp',
          alt: 'Nosotros en 2022, foto 13',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-14.webp',
          alt: 'Nosotros en 2022, foto 14',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-15.webp',
          alt: 'Nosotros en 2022, foto 15',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-16.webp',
          alt: 'Nosotros en 2022, foto 16',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-17.webp',
          alt: 'Nosotros en 2022, foto 17',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-18.webp',
          alt: 'Nosotros en 2022, foto 18',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-19.webp',
          alt: 'Nosotros en 2022, foto 19',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-20.webp',
          alt: 'Nosotros en 2022, foto 20',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-21.webp',
          alt: 'Nosotros en 2022, foto 21',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-22.webp',
          alt: 'Nosotros en 2022, foto 22',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-23.webp',
          alt: 'Nosotros en 2022, foto 23',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-24.webp',
          alt: 'Nosotros en 2022, foto 24',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-25.webp',
          alt: 'Nosotros en 2022, foto 25',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-26.webp',
          alt: 'Nosotros en 2022, foto 26',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-27.webp',
          alt: 'Nosotros en 2022, foto 27',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-28.webp',
          alt: 'Nosotros en 2022, foto 28',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-29.webp',
          alt: 'Nosotros en 2022, foto 29',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-30.webp',
          alt: 'Nosotros en 2022, foto 30',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-31.webp',
          alt: 'Nosotros en 2022, foto 31',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-32.webp',
          alt: 'Nosotros en 2022, foto 32',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-33.webp',
          alt: 'Nosotros en 2022, foto 33',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-34.webp',
          alt: 'Nosotros en 2022, foto 34',
          encuadre: '50% 25%',
        },
        {
          archivo: '2022/foto-35.webp',
          alt: 'Nosotros en 2022, foto 35',
          encuadre: 'center',
        },
        {
          archivo: '2022/foto-36.webp',
          alt: 'Nosotros en 2022, foto 36',
          encuadre: '50% 25%',
        },
      ],
    },
    {
      anio: 2023,
      titulo: 'Nuestro amor siguió creciendo',
      mensaje:
        'Ese amor que había despertado se hacía más fuerte con cada día a tu lado. Me enamoré de lo que recordaba de ti y también de todo lo nuevo que fui encontrando.\n\nEntendí que los años separados no pudieron con lo nuestro, porque lo que sentíamos había estado ahí todo ese tiempo, esperando por nosotros.',
      fotoPrincipal: '2023/foto-10.webp',
      fotos: [
        {
          archivo: '2023/foto-01.webp',
          alt: 'Nosotros en 2023, foto 1',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-02.webp',
          alt: 'Nosotros en 2023, foto 2',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-03.webp',
          alt: 'Nosotros en 2023, foto 3',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-04.webp',
          alt: 'Nosotros en 2023, foto 4',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-05.webp',
          alt: 'Nosotros en 2023, foto 5',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-06.webp',
          alt: 'Nosotros en 2023, foto 6',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-07.webp',
          alt: 'Nosotros en 2023, foto 7',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-08.webp',
          alt: 'Nosotros en 2023, foto 8',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-09.webp',
          alt: 'Nosotros en 2023, foto 9',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-10.webp',
          alt: 'Nosotros en 2023, foto 10',
          encuadre: '50% 45%',
        },
        {
          archivo: '2023/foto-11.webp',
          alt: 'Nosotros en 2023, foto 11',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-12.webp',
          alt: 'Nosotros en 2023, foto 12',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-13.webp',
          alt: 'Nosotros en 2023, foto 13',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-14.webp',
          alt: 'Nosotros en 2023, foto 14',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-15.webp',
          alt: 'Nosotros en 2023, foto 15',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-16.webp',
          alt: 'Nosotros en 2023, foto 16',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-17.webp',
          alt: 'Nosotros en 2023, foto 17',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-18.webp',
          alt: 'Nosotros en 2023, foto 18',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-19.webp',
          alt: 'Nosotros en 2023, foto 19',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-20.webp',
          alt: 'Nosotros en 2023, foto 20',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-21.webp',
          alt: 'Nosotros en 2023, foto 21',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-22.webp',
          alt: 'Nosotros en 2023, foto 22',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-23.webp',
          alt: 'Nosotros en 2023, foto 23',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-24.webp',
          alt: 'Nosotros en 2023, foto 24',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-25.webp',
          alt: 'Nosotros en 2023, foto 25',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-26.webp',
          alt: 'Nosotros en 2023, foto 26',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-27.webp',
          alt: 'Nosotros en 2023, foto 27',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-28.webp',
          alt: 'Nosotros en 2023, foto 28',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-29.webp',
          alt: 'Nosotros en 2023, foto 29',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-30.webp',
          alt: 'Nosotros en 2023, foto 30',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-31.webp',
          alt: 'Nosotros en 2023, foto 31',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-32.webp',
          alt: 'Nosotros en 2023, foto 32',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-33.webp',
          alt: 'Nosotros en 2023, foto 33',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-34.webp',
          alt: 'Nosotros en 2023, foto 34',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-35.webp',
          alt: 'Nosotros en 2023, foto 35',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-36.webp',
          alt: 'Nosotros en 2023, foto 36',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-37.webp',
          alt: 'Nosotros en 2023, foto 37',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-38.webp',
          alt: 'Nosotros en 2023, foto 38',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-39.webp',
          alt: 'Nosotros en 2023, foto 39',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-40.webp',
          alt: 'Nosotros en 2023, foto 40',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-41.webp',
          alt: 'Nosotros en 2023, foto 41',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-42.webp',
          alt: 'Nosotros en 2023, foto 42',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-43.webp',
          alt: 'Nosotros en 2023, foto 43',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-44.webp',
          alt: 'Nosotros en 2023, foto 44',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-45.webp',
          alt: 'Nosotros en 2023, foto 45',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-46.webp',
          alt: 'Nosotros en 2023, foto 46',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-47.webp',
          alt: 'Nosotros en 2023, foto 47',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-48.webp',
          alt: 'Nosotros en 2023, foto 48',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-49.webp',
          alt: 'Nosotros en 2023, foto 49',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-50.webp',
          alt: 'Nosotros en 2023, foto 50',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-51.webp',
          alt: 'Nosotros en 2023, foto 51',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-52.webp',
          alt: 'Nosotros en 2023, foto 52',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-53.webp',
          alt: 'Nosotros en 2023, foto 53',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-54.webp',
          alt: 'Nosotros en 2023, foto 54',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-55.webp',
          alt: 'Nosotros en 2023, foto 55',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-56.webp',
          alt: 'Nosotros en 2023, foto 56',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-57.webp',
          alt: 'Nosotros en 2023, foto 57',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-58.webp',
          alt: 'Nosotros en 2023, foto 58',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-59.webp',
          alt: 'Nosotros en 2023, foto 59',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-60.webp',
          alt: 'Nosotros en 2023, foto 60',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-61.webp',
          alt: 'Nosotros en 2023, foto 61',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-62.webp',
          alt: 'Nosotros en 2023, foto 62',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-63.webp',
          alt: 'Nosotros en 2023, foto 63',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-64.webp',
          alt: 'Nosotros en 2023, foto 64',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-65.webp',
          alt: 'Nosotros en 2023, foto 65',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-66.webp',
          alt: 'Nosotros en 2023, foto 66',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-67.webp',
          alt: 'Nosotros en 2023, foto 67',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-68.webp',
          alt: 'Nosotros en 2023, foto 68',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-69.webp',
          alt: 'Nosotros en 2023, foto 69',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-70.webp',
          alt: 'Nosotros en 2023, foto 70',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-71.webp',
          alt: 'Nosotros en 2023, foto 71',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-72.webp',
          alt: 'Nosotros en 2023, foto 72',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-73.webp',
          alt: 'Nosotros en 2023, foto 73',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-74.webp',
          alt: 'Nosotros en 2023, foto 74',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-75.webp',
          alt: 'Nosotros en 2023, foto 75',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-76.webp',
          alt: 'Nosotros en 2023, foto 76',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-77.webp',
          alt: 'Nosotros en 2023, foto 77',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-78.webp',
          alt: 'Nosotros en 2023, foto 78',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-79.webp',
          alt: 'Nosotros en 2023, foto 79',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-80.webp',
          alt: 'Nosotros en 2023, foto 80',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-81.webp',
          alt: 'Nosotros en 2023, foto 81',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-82.webp',
          alt: 'Nosotros en 2023, foto 82',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-83.webp',
          alt: 'Nosotros en 2023, foto 83',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-84.webp',
          alt: 'Nosotros en 2023, foto 84',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-85.webp',
          alt: 'Nosotros en 2023, foto 85',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-86.webp',
          alt: 'Nosotros en 2023, foto 86',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-87.webp',
          alt: 'Nosotros en 2023, foto 87',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-88.webp',
          alt: 'Nosotros en 2023, foto 88',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-89.webp',
          alt: 'Nosotros en 2023, foto 89',
          encuadre: 'center',
        },
        {
          archivo: '2023/foto-90.webp',
          alt: 'Nosotros en 2023, foto 90',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-91.webp',
          alt: 'Nosotros en 2023, foto 91',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-92.webp',
          alt: 'Nosotros en 2023, foto 92',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-93.webp',
          alt: 'Nosotros en 2023, foto 93',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-94.webp',
          alt: 'Nosotros en 2023, foto 94',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-95.webp',
          alt: 'Nosotros en 2023, foto 95',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-96.webp',
          alt: 'Nosotros en 2023, foto 96',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-97.webp',
          alt: 'Nosotros en 2023, foto 97',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-98.webp',
          alt: 'Nosotros en 2023, foto 98',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-99.webp',
          alt: 'Nosotros en 2023, foto 99',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-100.webp',
          alt: 'Nosotros en 2023, foto 100',
          encuadre: '50% 25%',
        },
        {
          archivo: '2023/foto-101.webp',
          alt: 'Nosotros en 2023, foto 101',
          encuadre: '50% 25%',
        },
      ],
    },
    {
      anio: 2024,
      titulo: 'Contigo encontré mi hogar',
      mensaje:
        'Este año entendí que la vida no nos juntó de nuevo por casualidad. Cada risa, cada abrazo y hasta cada lágrima nos fue uniendo más, y aquel amor de muchachos se convirtió en un amor más fuerte y más maduro, de esos que se quedan para siempre.\n\nA tu lado encontré mi paz, mi alegría y mi hogar. Y desde entonces, cuando pienso en mi futuro, siempre estás tú.',
      fotoPrincipal: '2024/foto-29.webp',
      fotos: [
        {
          archivo: '2024/foto-01.webp',
          alt: 'Nosotros en 2024, foto 1',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-02.webp',
          alt: 'Nosotros en 2024, foto 2',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-03.webp',
          alt: 'Nosotros en 2024, foto 3',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-04.webp',
          alt: 'Nosotros en 2024, foto 4',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-05.webp',
          alt: 'Nosotros en 2024, foto 5',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-06.webp',
          alt: 'Nosotros en 2024, foto 6',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-07.webp',
          alt: 'Nosotros en 2024, foto 7',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-08.webp',
          alt: 'Nosotros en 2024, foto 8',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-09.webp',
          alt: 'Nosotros en 2024, foto 9',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-10.webp',
          alt: 'Nosotros en 2024, foto 10',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-11.webp',
          alt: 'Nosotros en 2024, foto 11',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-12.webp',
          alt: 'Nosotros en 2024, foto 12',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-13.webp',
          alt: 'Nosotros en 2024, foto 13',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-14.webp',
          alt: 'Nosotros en 2024, foto 14',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-15.webp',
          alt: 'Nosotros en 2024, foto 15',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-16.webp',
          alt: 'Nosotros en 2024, foto 16',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-17.webp',
          alt: 'Nosotros en 2024, foto 17',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-18.webp',
          alt: 'Nosotros en 2024, foto 18',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-19.webp',
          alt: 'Nosotros en 2024, foto 19',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-20.webp',
          alt: 'Nosotros en 2024, foto 20',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-21.webp',
          alt: 'Nosotros en 2024, foto 21',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-22.webp',
          alt: 'Nosotros en 2024, foto 22',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-23.webp',
          alt: 'Nosotros en 2024, foto 23',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-24.webp',
          alt: 'Nosotros en 2024, foto 24',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-25.webp',
          alt: 'Nosotros en 2024, foto 25',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-26.webp',
          alt: 'Nosotros en 2024, foto 26',
          encuadre: 'center',
        },
        {
          archivo: '2024/foto-27.webp',
          alt: 'Nosotros en 2024, foto 27',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-28.webp',
          alt: 'Nosotros en 2024, foto 28',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-29.webp',
          alt: 'Nosotros en 2024, foto 29',
          encuadre: '50% 35%',
        },
        {
          archivo: '2024/foto-30.webp',
          alt: 'Nosotros en 2024, foto 30',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-31.webp',
          alt: 'Nosotros en 2024, foto 31',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-32.webp',
          alt: 'Nosotros en 2024, foto 32',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-33.webp',
          alt: 'Nosotros en 2024, foto 33',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-34.webp',
          alt: 'Nosotros en 2024, foto 34',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-35.webp',
          alt: 'Nosotros en 2024, foto 35',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-36.webp',
          alt: 'Nosotros en 2024, foto 36',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-37.webp',
          alt: 'Nosotros en 2024, foto 37',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-38.webp',
          alt: 'Nosotros en 2024, foto 38',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-39.webp',
          alt: 'Nosotros en 2024, foto 39',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-40.webp',
          alt: 'Nosotros en 2024, foto 40',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-41.webp',
          alt: 'Nosotros en 2024, foto 41',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-42.webp',
          alt: 'Nosotros en 2024, foto 42',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-43.webp',
          alt: 'Nosotros en 2024, foto 43',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-44.webp',
          alt: 'Nosotros en 2024, foto 44',
          encuadre: 'center',
        },
        {
          archivo: '2024/foto-45.webp',
          alt: 'Nosotros en 2024, foto 45',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-46.webp',
          alt: 'Nosotros en 2024, foto 46',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-47.webp',
          alt: 'Nosotros en 2024, foto 47',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-48.webp',
          alt: 'Nosotros en 2024, foto 48',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-49.webp',
          alt: 'Nosotros en 2024, foto 49',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-50.webp',
          alt: 'Nosotros en 2024, foto 50',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-51.webp',
          alt: 'Nosotros en 2024, foto 51',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-52.webp',
          alt: 'Nosotros en 2024, foto 52',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-53.webp',
          alt: 'Nosotros en 2024, foto 53',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-54.webp',
          alt: 'Nosotros en 2024, foto 54',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-55.webp',
          alt: 'Nosotros en 2024, foto 55',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-56.webp',
          alt: 'Nosotros en 2024, foto 56',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-57.webp',
          alt: 'Nosotros en 2024, foto 57',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-58.webp',
          alt: 'Nosotros en 2024, foto 58',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-59.webp',
          alt: 'Nosotros en 2024, foto 59',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-60.webp',
          alt: 'Nosotros en 2024, foto 60',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-61.webp',
          alt: 'Nosotros en 2024, foto 61',
          encuadre: 'center',
        },
        {
          archivo: '2024/foto-62.webp',
          alt: 'Nosotros en 2024, foto 62',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-63.webp',
          alt: 'Nosotros en 2024, foto 63',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-64.webp',
          alt: 'Nosotros en 2024, foto 64',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-65.webp',
          alt: 'Nosotros en 2024, foto 65',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-66.webp',
          alt: 'Nosotros en 2024, foto 66',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-67.webp',
          alt: 'Nosotros en 2024, foto 67',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-68.webp',
          alt: 'Nosotros en 2024, foto 68',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-69.webp',
          alt: 'Nosotros en 2024, foto 69',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-70.webp',
          alt: 'Nosotros en 2024, foto 70',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-71.webp',
          alt: 'Nosotros en 2024, foto 71',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-72.webp',
          alt: 'Nosotros en 2024, foto 72',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-73.webp',
          alt: 'Nosotros en 2024, foto 73',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-74.webp',
          alt: 'Nosotros en 2024, foto 74',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-75.webp',
          alt: 'Nosotros en 2024, foto 75',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-76.webp',
          alt: 'Nosotros en 2024, foto 76',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-77.webp',
          alt: 'Nosotros en 2024, foto 77',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-78.webp',
          alt: 'Nosotros en 2024, foto 78',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-79.webp',
          alt: 'Nosotros en 2024, foto 79',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-80.webp',
          alt: 'Nosotros en 2024, foto 80',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-81.webp',
          alt: 'Nosotros en 2024, foto 81',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-82.webp',
          alt: 'Nosotros en 2024, foto 82',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-83.webp',
          alt: 'Nosotros en 2024, foto 83',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-84.webp',
          alt: 'Nosotros en 2024, foto 84',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-85.webp',
          alt: 'Nosotros en 2024, foto 85',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-86.webp',
          alt: 'Nosotros en 2024, foto 86',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-87.webp',
          alt: 'Nosotros en 2024, foto 87',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-88.webp',
          alt: 'Nosotros en 2024, foto 88',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-89.webp',
          alt: 'Nosotros en 2024, foto 89',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-90.webp',
          alt: 'Nosotros en 2024, foto 90',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-91.webp',
          alt: 'Nosotros en 2024, foto 91',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-92.webp',
          alt: 'Nosotros en 2024, foto 92',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-93.webp',
          alt: 'Nosotros en 2024, foto 93',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-94.webp',
          alt: 'Nosotros en 2024, foto 94',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-95.webp',
          alt: 'Nosotros en 2024, foto 95',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-96.webp',
          alt: 'Nosotros en 2024, foto 96',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-97.webp',
          alt: 'Nosotros en 2024, foto 97',
          encuadre: 'center',
        },
        {
          archivo: '2024/foto-98.webp',
          alt: 'Nosotros en 2024, foto 98',
          encuadre: 'center',
        },
        {
          archivo: '2024/foto-99.webp',
          alt: 'Nosotros en 2024, foto 99',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-100.webp',
          alt: 'Nosotros en 2024, foto 100',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-101.webp',
          alt: 'Nosotros en 2024, foto 101',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-102.webp',
          alt: 'Nosotros en 2024, foto 102',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-103.webp',
          alt: 'Nosotros en 2024, foto 103',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-104.webp',
          alt: 'Nosotros en 2024, foto 104',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-105.webp',
          alt: 'Nosotros en 2024, foto 105',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-106.webp',
          alt: 'Nosotros en 2024, foto 106',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-107.webp',
          alt: 'Nosotros en 2024, foto 107',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-108.webp',
          alt: 'Nosotros en 2024, foto 108',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-109.webp',
          alt: 'Nosotros en 2024, foto 109',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-110.webp',
          alt: 'Nosotros en 2024, foto 110',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-111.webp',
          alt: 'Nosotros en 2024, foto 111',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-112.webp',
          alt: 'Nosotros en 2024, foto 112',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-113.webp',
          alt: 'Nosotros en 2024, foto 113',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-114.webp',
          alt: 'Nosotros en 2024, foto 114',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-115.webp',
          alt: 'Nosotros en 2024, foto 115',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-116.webp',
          alt: 'Nosotros en 2024, foto 116',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-117.webp',
          alt: 'Nosotros en 2024, foto 117',
          encuadre: '50% 25%',
        },
        {
          archivo: '2024/foto-118.webp',
          alt: 'Nosotros en 2024, foto 118',
          encuadre: '50% 25%',
        },
      ],
    },
    {
      anio: 2025,
      titulo: 'Qué orgulloso estoy de ti',
      mensaje:
        'Te vi cumplir uno de tus sueños y sentí una felicidad inmensa, como si ese logro también fuera mío. Solo tú sabes todo lo que hubo detrás: el esfuerzo, el cansancio y esas ganas de no rendirte nunca. Yo tuve la dicha de acompañarte y de verte brillar.\n\nEse día confirmé lo que siempre he sabido: que eres capaz de lograr todo lo que te propongas. Te admiro con todo mi corazón, y quiero estar a tu lado en cada sueño que te falta por cumplir.',
      fotoPrincipal: '2025/foto-13.webp',
      fotos: [
        {
          archivo: '2025/foto-01.webp',
          alt: 'Nosotros en 2025, foto 1',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-02.webp',
          alt: 'Nosotros en 2025, foto 2',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-03.webp',
          alt: 'Nosotros en 2025, foto 3',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-04.webp',
          alt: 'Nosotros en 2025, foto 4',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-05.webp',
          alt: 'Nosotros en 2025, foto 5',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-06.webp',
          alt: 'Nosotros en 2025, foto 6',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-07.webp',
          alt: 'Nosotros en 2025, foto 7',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-08.webp',
          alt: 'Nosotros en 2025, foto 8',
          encuadre: 'center',
        },
        {
          archivo: '2025/foto-09.webp',
          alt: 'Nosotros en 2025, foto 9',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-10.webp',
          alt: 'Nosotros en 2025, foto 10',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-11.webp',
          alt: 'Nosotros en 2025, foto 11',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-12.webp',
          alt: 'Nosotros en 2025, foto 12',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-13.webp',
          alt: 'Nosotros en 2025, foto 13',
          encuadre: '50% 55%',
        },
        {
          archivo: '2025/foto-14.webp',
          alt: 'Nosotros en 2025, foto 14',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-15.webp',
          alt: 'Nosotros en 2025, foto 15',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-16.webp',
          alt: 'Nosotros en 2025, foto 16',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-17.webp',
          alt: 'Nosotros en 2025, foto 17',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-18.webp',
          alt: 'Nosotros en 2025, foto 18',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-19.webp',
          alt: 'Nosotros en 2025, foto 19',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-20.webp',
          alt: 'Nosotros en 2025, foto 20',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-21.webp',
          alt: 'Nosotros en 2025, foto 21',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-22.webp',
          alt: 'Nosotros en 2025, foto 22',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-23.webp',
          alt: 'Nosotros en 2025, foto 23',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-24.webp',
          alt: 'Nosotros en 2025, foto 24',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-25.webp',
          alt: 'Nosotros en 2025, foto 25',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-26.webp',
          alt: 'Nosotros en 2025, foto 26',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-27.webp',
          alt: 'Nosotros en 2025, foto 27',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-28.webp',
          alt: 'Nosotros en 2025, foto 28',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-29.webp',
          alt: 'Nosotros en 2025, foto 29',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-30.webp',
          alt: 'Nosotros en 2025, foto 30',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-31.webp',
          alt: 'Nosotros en 2025, foto 31',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-32.webp',
          alt: 'Nosotros en 2025, foto 32',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-33.webp',
          alt: 'Nosotros en 2025, foto 33',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-34.webp',
          alt: 'Nosotros en 2025, foto 34',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-35.webp',
          alt: 'Nosotros en 2025, foto 35',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-36.webp',
          alt: 'Nosotros en 2025, foto 36',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-37.webp',
          alt: 'Nosotros en 2025, foto 37',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-38.webp',
          alt: 'Nosotros en 2025, foto 38',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-39.webp',
          alt: 'Nosotros en 2025, foto 39',
          encuadre: 'center',
        },
        {
          archivo: '2025/foto-40.webp',
          alt: 'Nosotros en 2025, foto 40',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-41.webp',
          alt: 'Nosotros en 2025, foto 41',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-42.webp',
          alt: 'Nosotros en 2025, foto 42',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-43.webp',
          alt: 'Nosotros en 2025, foto 43',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-44.webp',
          alt: 'Nosotros en 2025, foto 44',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-45.webp',
          alt: 'Nosotros en 2025, foto 45',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-46.webp',
          alt: 'Nosotros en 2025, foto 46',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-47.webp',
          alt: 'Nosotros en 2025, foto 47',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-48.webp',
          alt: 'Nosotros en 2025, foto 48',
          encuadre: 'center',
        },
        {
          archivo: '2025/foto-49.webp',
          alt: 'Nosotros en 2025, foto 49',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-50.webp',
          alt: 'Nosotros en 2025, foto 50',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-51.webp',
          alt: 'Nosotros en 2025, foto 51',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-52.webp',
          alt: 'Nosotros en 2025, foto 52',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-53.webp',
          alt: 'Nosotros en 2025, foto 53',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-54.webp',
          alt: 'Nosotros en 2025, foto 54',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-55.webp',
          alt: 'Nosotros en 2025, foto 55',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-56.webp',
          alt: 'Nosotros en 2025, foto 56',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-57.webp',
          alt: 'Nosotros en 2025, foto 57',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-58.webp',
          alt: 'Nosotros en 2025, foto 58',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-59.webp',
          alt: 'Nosotros en 2025, foto 59',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-60.webp',
          alt: 'Nosotros en 2025, foto 60',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-61.webp',
          alt: 'Nosotros en 2025, foto 61',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-62.webp',
          alt: 'Nosotros en 2025, foto 62',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-63.webp',
          alt: 'Nosotros en 2025, foto 63',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-64.webp',
          alt: 'Nosotros en 2025, foto 64',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-65.webp',
          alt: 'Nosotros en 2025, foto 65',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-66.webp',
          alt: 'Nosotros en 2025, foto 66',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-67.webp',
          alt: 'Nosotros en 2025, foto 67',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-68.webp',
          alt: 'Nosotros en 2025, foto 68',
          encuadre: '50% 25%',
        },
        {
          archivo: '2025/foto-69.webp',
          alt: 'Nosotros en 2025, foto 69',
          encuadre: '50% 25%',
        },
      ],
    },
    {
      anio: 2026,
      titulo: 'Hoy te amo más',
      mensaje:
        'Diez años después de aquel 2016, te sigo mirando con la misma ilusión. La diferencia es que ahora sí sé lo que es amar: es cuidarte, escucharte y elegirte también en los días difíciles.\n\nAquella llama que se mantuvo encendida bajito hoy ilumina toda mi vida.',
      fotoPrincipal: '2026/foto-20.webp',
      fotos: [
        {
          archivo: '2026/foto-01.webp',
          alt: 'Nosotros en 2026, foto 1',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-02.webp',
          alt: 'Nosotros en 2026, foto 2',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-03.webp',
          alt: 'Nosotros en 2026, foto 3',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-04.webp',
          alt: 'Nosotros en 2026, foto 4',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-05.webp',
          alt: 'Nosotros en 2026, foto 5',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-06.webp',
          alt: 'Nosotros en 2026, foto 6',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-07.webp',
          alt: 'Nosotros en 2026, foto 7',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-08.webp',
          alt: 'Nosotros en 2026, foto 8',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-09.webp',
          alt: 'Nosotros en 2026, foto 9',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-10.webp',
          alt: 'Nosotros en 2026, foto 10',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-11.webp',
          alt: 'Nosotros en 2026, foto 11',
          encuadre: 'center',
        },
        {
          archivo: '2026/foto-12.webp',
          alt: 'Nosotros en 2026, foto 12',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-13.webp',
          alt: 'Nosotros en 2026, foto 13',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-14.webp',
          alt: 'Nosotros en 2026, foto 14',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-15.webp',
          alt: 'Nosotros en 2026, foto 15',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-16.webp',
          alt: 'Nosotros en 2026, foto 16',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-17.webp',
          alt: 'Nosotros en 2026, foto 17',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-18.webp',
          alt: 'Nosotros en 2026, foto 18',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-19.webp',
          alt: 'Nosotros en 2026, foto 19',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-20.webp',
          alt: 'Nosotros en 2026, foto 20',
          encuadre: '50% 12%',
        },
        {
          archivo: '2026/foto-21.webp',
          alt: 'Nosotros en 2026, foto 21',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-22.webp',
          alt: 'Nosotros en 2026, foto 22',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-23.webp',
          alt: 'Nosotros en 2026, foto 23',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-24.webp',
          alt: 'Nosotros en 2026, foto 24',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-25.webp',
          alt: 'Nosotros en 2026, foto 25',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-26.webp',
          alt: 'Nosotros en 2026, foto 26',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-27.webp',
          alt: 'Nosotros en 2026, foto 27',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-28.webp',
          alt: 'Nosotros en 2026, foto 28',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-29.webp',
          alt: 'Nosotros en 2026, foto 29',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-30.webp',
          alt: 'Nosotros en 2026, foto 30',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-31.webp',
          alt: 'Nosotros en 2026, foto 31',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-32.webp',
          alt: 'Nosotros en 2026, foto 32',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-33.webp',
          alt: 'Nosotros en 2026, foto 33',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-34.webp',
          alt: 'Nosotros en 2026, foto 34',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-35.webp',
          alt: 'Nosotros en 2026, foto 35',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-36.webp',
          alt: 'Nosotros en 2026, foto 36',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-37.webp',
          alt: 'Nosotros en 2026, foto 37',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-38.webp',
          alt: 'Nosotros en 2026, foto 38',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-39.webp',
          alt: 'Nosotros en 2026, foto 39',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-40.webp',
          alt: 'Nosotros en 2026, foto 40',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-41.webp',
          alt: 'Nosotros en 2026, foto 41',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-42.webp',
          alt: 'Nosotros en 2026, foto 42',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-43.webp',
          alt: 'Nosotros en 2026, foto 43',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-44.webp',
          alt: 'Nosotros en 2026, foto 44',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-45.webp',
          alt: 'Nosotros en 2026, foto 45',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-46.webp',
          alt: 'Nosotros en 2026, foto 46',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-47.webp',
          alt: 'Nosotros en 2026, foto 47',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-48.webp',
          alt: 'Nosotros en 2026, foto 48',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-49.webp',
          alt: 'Nosotros en 2026, foto 49',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-50.webp',
          alt: 'Nosotros en 2026, foto 50',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-51.webp',
          alt: 'Nosotros en 2026, foto 51',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-52.webp',
          alt: 'Nosotros en 2026, foto 52',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-53.webp',
          alt: 'Nosotros en 2026, foto 53',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-54.webp',
          alt: 'Nosotros en 2026, foto 54',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-55.webp',
          alt: 'Nosotros en 2026, foto 55',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-56.webp',
          alt: 'Nosotros en 2026, foto 56',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-57.webp',
          alt: 'Nosotros en 2026, foto 57',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-58.webp',
          alt: 'Nosotros en 2026, foto 58',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-59.webp',
          alt: 'Nosotros en 2026, foto 59',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-60.webp',
          alt: 'Nosotros en 2026, foto 60',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-61.webp',
          alt: 'Nosotros en 2026, foto 61',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-62.webp',
          alt: 'Nosotros en 2026, foto 62',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-63.webp',
          alt: 'Nosotros en 2026, foto 63',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-64.webp',
          alt: 'Nosotros en 2026, foto 64',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-65.webp',
          alt: 'Nosotros en 2026, foto 65',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-66.webp',
          alt: 'Nosotros en 2026, foto 66',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-67.webp',
          alt: 'Nosotros en 2026, foto 67',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-68.webp',
          alt: 'Nosotros en 2026, foto 68',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-69.webp',
          alt: 'Nosotros en 2026, foto 69',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-70.webp',
          alt: 'Nosotros en 2026, foto 70',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-71.webp',
          alt: 'Nosotros en 2026, foto 71',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-72.webp',
          alt: 'Nosotros en 2026, foto 72',
          encuadre: '50% 25%',
        },
        {
          archivo: '2026/foto-73.webp',
          alt: 'Nosotros en 2026, foto 73',
          encuadre: '50% 25%',
        },
      ],
    },
  ],

  pregunta: {
    texto: '¿Qué es lo que más me gusta de ti?',
    opciones: ['Tu sonrisa', 'Todo', 'Tus abrazos'],
    correcta: 1,
    mensajeError: 'Eso también me encanta, mi amor, pero hay una respuesta mejor.',
    mensajeAcierto:
      'Todo, mi amor. Tu sonrisa, tus abrazos, tu compañía y cada día que paso contigo.',
  },

  razones: [
    'Tu sonrisa. Puedo tener el peor de los días, y al verla siento que todo va a estar bien.',
    'Tu autenticidad. Contigo puedo ser yo mismo, y me haces sentir amado tal como soy.',
    'Tus besos. En ellos encuentro una calma que no encuentro en ningún otro lugar.',
    'Tu compañía. Llegaste a llenar un espacio en mi vida que siempre había sido tuyo.',
    'Tu corazón. Amas con una entrega que me inspira a ser mejor cada día.',
  ],

  fotosRazones: [
    { archivo: '2026/foto-08.webp', alt: 'Los dos sonriendo en 2026', encuadre: '50% 70%' },
    { archivo: '2022/foto-16.webp', alt: 'Andrea sacando la lengua en 2022', encuadre: '50% 100%' },
    { archivo: '2023/foto-15.webp', alt: 'Un beso en la montaña en 2023', encuadre: '50% 70%' },
    { archivo: '2024/foto-25.webp', alt: 'Los dos comiendo en una fiesta en 2024', encuadre: '50% 50%' },
    { archivo: '2026/foto-03.webp', alt: 'Andrea abrazando al perrito en 2026', encuadre: '50% 40%' },
  ],

  timba: {
    titulo: 'Timba',
    subtitulo: 'El más consentido de la familia',
    texto:
      'Timba nos llenó la vida de ternura. Con él somos una familia, y ningún paseo se siente igual si no está con nosotros.\n\nMe derrite ver cómo lo abrazas y cómo te busca. Ahí, en ustedes dos, está todo lo que quiero cuidar siempre.',
    boton: 'Toca la huellita',
    mensajeHuella: '¡Timba también te desea una feliz Navidad!',
    fotos: [
      { archivo: '2026/foto-03.webp', alt: 'Timba con Andrea y Carlos en 2026', encuadre: '50% 42%' },
      { archivo: '2026/foto-20.webp', alt: 'Timba posando en el bosque en 2026', encuadre: '50% 25%' },
      { archivo: '2023/foto-22.webp', alt: 'Recuerdo con Timba en 2023', encuadre: '50% 35%' },
      { archivo: '2024/foto-20.webp', alt: 'Recuerdo con Timba en 2024', encuadre: '50% 35%' },
      { archivo: '2025/foto-05.webp', alt: 'Recuerdo con Timba en 2025', encuadre: '50% 35%' },
      { archivo: '2025/foto-18.webp', alt: 'Recuerdo con Timba en 2025', encuadre: '50% 35%' },
      { archivo: '2026/foto-12.webp', alt: 'Recuerdo con Timba en 2026', encuadre: '50% 35%' },
      { archivo: '2026/foto-16.webp', alt: 'Recuerdo con Timba en 2026', encuadre: '50% 35%' },
      { archivo: '2026/foto-19.webp', alt: 'Recuerdo con Timba en 2026', encuadre: '50% 35%' },
    ],
  },

  carta: {
    parrafos: [
      'Amor mío:',
      '# Te amé cuando apenas aprendíamos a vivir, y hoy te amo con la certeza de quien por fin volvió a casa.',
      'Si alguien les hubiera susurrado a aquellos muchachos de 2016 que diez años después volveríamos a mirarnos así, quizá no habrían sabido cómo sostener tanta dicha. La vida nos separó, pasaron estaciones enteras en silencio, y sin embargo lo nuestro nunca se extinguió: se quedó esperando, como una brasa quieta que el tiempo no supo apagar.',
      'Volver a encontrarte fue descubrir que el corazón tiene memoria propia. Gracias por abrirme de nuevo la puerta de tu alma, por sostenerme cuando me faltan las palabras y por creer en mí incluso en las horas en que la duda me pesa.',
      'Me conmueve profundamente la mujer en la que floreciste: tu nobleza sin ruido, la valentía con la que conquistas tus sueños y esa luz tan tuya que vuelve más amable todo lo que toca. Mirarte vivir y crecer a mi lado es el privilegio más grande de mis días.',
      '# Porque ya conocí el silencio de un mundo sin ti, hoy te cuido como al milagro más verdadero de mi vida.',
      'Quiero ser el refugio donde descanses cuando el día pese, la risa que te despierte por las mañanas y la mano que no te suelte nunca. Quiero recorrer contigo los caminos que aún no conocemos, cuidar a Timba a nuestro lado, levantar nuestro hogar y descubrir juntos cómo se vuelve plateado el tiempo.',
      'Esta Nochebuena no le pido nada al cielo. Todo lo que alguna vez busqué, todo lo que le da sentido a mis días, ya tiene tu nombre y respira a mi lado.',
      'Feliz Navidad, mi Andrea Valentina. Te amo hoy, mañana y en cada vida donde volvamos a encontrarnos.',
    ],
    firma: 'Siempre tuyo,\nCarlos',
  },

  cierre: {
    mensaje:
      'Cada una de estas luces es un momento que la vida nos regaló juntos. Que vengan muchas Navidades más a tu lado. Te amo, Andrea Valentina.',
    sorpresa:
      'Vale por una cita especial. Tú eliges el lugar y yo me encargo de todo lo demás. Puedes usarlo cuando quieras.',
  },

  // Opcional: coloca un MP3 en /public/audio/ y escribe aquí "audio/tu-cancion.mp3".
  musica: undefined,
};
