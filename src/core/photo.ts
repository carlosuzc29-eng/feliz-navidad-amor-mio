import { resolverRutaFoto, type FotoRecuerdo } from '../content';
import metaJson from '../fotos-meta.json';

/** [ancho, alto, vista borrosa en base64]: lo genera scripts/miniaturas.mjs. */
type FotoMeta = [width: number, height: number, blur: string];
const META = metaJson as unknown as Record<string, FotoMeta | undefined>;
const WIDTHS = [480, 960];

/** Anchos aproximados en pantalla, para que el navegador pida solo la versión que necesita. */
export const TAMANOS = {
  tendedero: '(min-width: 900px) 180px, 108px',
  comienzo: '(min-width: 960px) 52vw, 100vw',
  principal: '(min-width: 900px) 48vw, 100vw',
  pequena: '(min-width: 900px) 32vw, 48vw',
  regalo: '(min-width: 1000px) 32vw, (min-width: 680px) 48vw, 100vw',
  adorno: '100px',
  album: '(min-width: 700px) 310px, 46vw',
  visor: '100vw',
} as const;

interface PhotoSource {
  src: string;
  srcset: string;
  meta: FotoMeta | undefined;
}

function getSource(foto: FotoRecuerdo, withOriginal = false): PhotoSource {
  const original = resolverRutaFoto(foto.archivo);
  const meta = META[foto.archivo];
  // Una foto nueva sin miniaturas todavía se muestra con su archivo original.
  if (!meta) {
    return { src: original, srcset: '', meta };
  }
  const variant = (width: number): string => original.replace(/fotos\//, `fotos-web/${width}/`);
  const entries = WIDTHS.map((width) => `${variant(width)} ${Math.min(width, meta[0])}w`);
  if (withOriginal && meta[0] > WIDTHS[1]) {
    entries.push(`${original} ${meta[0]}w`);
  }
  return { src: withOriginal ? original : variant(960), srcset: entries.join(', '), meta };
}

/** Ancho que ocupa una foto en el carrete, según su proporción. */
export function tamanoCarrete(foto: FotoRecuerdo): string {
  const meta = META[foto.archivo];
  return `${Math.round(400 * (meta ? meta[0] / meta[1] : 0.75))}px`;
}

export function proporcion(foto: FotoRecuerdo): number {
  const meta = META[foto.archivo];
  return meta ? meta[0] / meta[1] : 0.75;
}

/** Muestra la vista borrosa al instante y pide la versión justa para el tamaño en pantalla. */
export function pintarFoto(
  img: HTMLImageElement,
  foto: FotoRecuerdo,
  sizes: string,
  options: { eager?: boolean; original?: boolean } = {}
): void {
  const { src, srcset, meta } = getSource(foto, options.original);
  img.loading = options.eager ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.draggable = false;
  img.alt = foto.alt;
  img.style.objectPosition = foto.encuadre;
  if (meta) {
    if (!options.original) {
      img.width = meta[0];
      img.height = meta[1];
    }
    img.style.background = `url("data:image/webp;base64,${meta[2]}") ${foto.encuadre} / cover`;
  }
  img.sizes = sizes;
  img.srcset = srcset;
  img.src = src;
}

/** Descarga por adelantado la misma versión que luego pedirá `pintarFoto`. */
export function precargarFoto(foto: FotoRecuerdo, sizes: string, original = false): Promise<void> {
  const { src, srcset } = getSource(foto, original);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.sizes = sizes;
    img.srcset = srcset;
    img.src = src;
  });
}

/** Adelanta las primeras fotos de una escena que todavía está oculta. */
export function precargarEscena(section: HTMLElement, max = 6): void {
  const pending = Array.from(section.querySelectorAll('img')).slice(0, max);
  const run = (): void => {
    for (const source of pending) {
      const img = new Image();
      img.sizes = source.sizes;
      img.srcset = source.srcset;
      img.src = source.src;
    }
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 800);
  }
}
