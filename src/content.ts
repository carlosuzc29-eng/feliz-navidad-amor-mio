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
      'Nos conocimos una vez y cada quien siguió su camino. Tiempo después volvimos a encontrarnos, y desde ese momento todo ha sido más bonito.\n\nA veces pienso en todo lo que tuvo que pasar para que nos volviéramos a ver, y no le cambiaría nada, porque me trajo hasta ti.\n\nGracias por darnos esta oportunidad, mi amor. Estar contigo es lo mejor que me ha pasado.',
  },

  anios: [
    {
      anio: 2022,
      titulo: 'Donde empezó todo',
      mensaje:
        'Al principio solo quería verte una vez más. Después otra, y otra, hasta que me di cuenta de que ya no quería pasar un día sin ti.\n\nMe enamoré casi sin darme cuenta, y hoy volvería a hacerlo todo igual.',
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
      titulo: 'Nuestras primeras aventuras',
      mensaje:
        'En cada viaje y en cada paseo te fui conociendo más, y mientras más te conocía, más me enamoraba.\n\nEn tus abrazos encontré una paz que no sabía que me hacía falta. Desde entonces, cuando algo sale mal, lo único que quiero es llegar a ti.',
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
      titulo: 'Un año lleno de viajes',
      mensaje:
        'Vivimos muchísimas cosas este año, pero lo que más guardo en el corazón es cómo me sentí a tu lado: querido, acompañado y en casa.\n\nGracias por quedarte también en los días que no fueron fáciles. Ahí entendí que lo nuestro es de verdad.',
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
        'Este año te vi graduarte, con esa sonrisa tan linda. Sé todo lo que te esforzaste, y verte lograrlo me llenó de orgullo.\n\nGracias por dejarme acompañarte en ese camino. Quiero estar en primera fila cada vez que cumplas un sueño, aplaudiéndote más fuerte que nadie.',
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
        'Pensé que ya no se podía querer más a alguien, y cada día contigo me demuestra que sí. Te amo con más calma, con más fuerza y con más ganas que al principio.\n\nCon Timba y contigo tengo mi lugar favorito en el mundo. Y lo mejor de nosotros todavía está por venir.',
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
    'Tu sonrisa. Cuando sonríes, me alegras el día completo.',
    'Tu forma de ser. Contigo siempre me divierto y puedo ser yo mismo.',
    'Tus besos y tus abrazos. Ahí es donde más tranquilo me siento.',
    'Tu compañía. Contigo, hasta una salida a comer se vuelve un recuerdo bonito.',
    'Tu corazón. Eres noble, cariñosa y haces felices a quienes te rodean.',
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
      'Con Timba nuestra familia está completa. Nos acompaña en los paseos, en los viajes y en los días de quedarnos en casa.\n\nMe encanta ver cómo lo cuidas y todo el amor que le das. Con ustedes dos soy muy feliz.',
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
      'Mi Andrea Valentina:',
      '# Eres el regalo más bonito que me ha dado la vida.',
      'Hay cosas que siento todos los días y no siempre te digo. A veces por la prisa, a veces porque no encuentro las palabras. Esta Navidad quiero que las leas despacio y que las guardes contigo.',
      'Cuando la vida nos juntó de nuevo, yo no sabía cuánto te necesitaba. Llegaste y todo se sintió más liviano. Contigo puedo estar cansado, tener miedo o equivocarme, y aun así sentir que estoy en el lugar correcto.',
      'Gracias por tu amor, por tu paciencia y por estar conmigo en los días buenos y en los difíciles. Gracias por creer en mí, incluso cuando yo dejo de hacerlo.',
      'Me siento muy afortunado de tenerte. Admiro lo inteligente, lo trabajadora y lo cariñosa que eres, y me encanta verte cumplir tus sueños. Ojalá un día puedas verte como yo te veo.',
      '# Esta Navidad lo tengo todo, porque te tengo a ti.',
      'Quiero que sigamos viajando, riéndonos, cuidando a Timba y construyendo la vida que soñamos. Quiero verte reír cuando seamos viejitos y seguir sintiendo lo mismo que siento hoy.',
      'Si tuviera que vivir todo otra vez, volvería a encontrarte y volvería a elegirte a ti.',
      'La vida nos juntó de nuevo, y yo voy a cuidar ese regalo todos los días.',
      'Feliz Navidad, mi amor. Te amo muchísimo.',
    ],
    firma: 'Eternamente siempre,\nCarlos',
  },

  cierre: {
    mensaje:
      'Gracias por llenar mi vida de momentos felices. Que esta sea una de muchas Navidades juntos. Te amo, Andrea Valentina.',
    sorpresa:
      'Vale por una cita especial. Tú eliges el lugar y yo me encargo de todo lo demás. Puedes usarlo cuando quieras.',
  },

  // Opcional: coloca un MP3 en /public/audio/ y escribe aquí "audio/tu-cancion.mp3".
  musica: undefined,
};
