import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  content,
  obtenerFotoPrincipal,
  resolverRutaFoto,
  type AnioHistoria,
  type FotoRecuerdo,
} from '../content';
import { createBulb, setBulb } from '../core/bulb';
import { launchSparkBurst } from '../core/confetti';
import { createContinue } from '../core/continueButton';
import { attachFlood } from '../core/flood';
import { createInactivitySkip } from '../core/inactivity';
import { PhotoLightbox, type LightboxPhoto } from '../core/lightbox';
import { attachDragScroll } from '../core/dragScroll';
import { scrollToScene } from '../core/motion';
import { TAMANOS, pintarFoto, precargarFoto, tamanoCarrete } from '../core/photo';
import { loadLitYears, saveLitYears } from '../core/storage';
import { createBotanicalWatermark, type BotanicalKind } from '../core/watermarks';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

const LAYOUT_CYCLE = ['a', 'b', 'c'] as const;
const BOTANICAL_CYCLE: readonly BotanicalKind[] = ['pino', 'acebo', 'muerdago'];
const FEATURED = 3;
const revealCallbacks = new WeakMap<HTMLElement, () => void>();

function orderPhotos(anio: AnioHistoria): FotoRecuerdo[] {
  const principal = obtenerFotoPrincipal(anio);
  return principal ? [principal, ...anio.fotos.filter((foto) => foto !== principal)] : [];
}

function createArrow(label: string, path: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-round';
  button.setAttribute('aria-label', label);
  button.innerHTML = `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}" /></svg>`;
  return button;
}

/** Contenido del año: tres fotos destacadas, el mensaje y el carrete con el resto. */
function buildYearContent(
  anio: AnioHistoria,
  lightbox: PhotoLightbox
): { box: HTMLElement; featured: FotoRecuerdo[]; destroy: () => void } {
  let destroy = (): void => undefined;
  const photos = orderPhotos(anio);
  const items: LightboxPhoto[] = photos.map((foto) => ({
    src: resolverRutaFoto(foto.archivo),
    alt: foto.alt,
    foto,
    label: String(anio.anio),
  }));

  const createPhoto = (index: number, className: string, sizes: string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `anio-photo ${className}`;
    button.dataset.anioPhoto = 'true';
    button.setAttribute('aria-label', `Ver en grande: ${photos[index].alt}`);
    const img = document.createElement('img');
    pintarFoto(img, photos[index], sizes);
    button.append(img);
    button.addEventListener('click', () => lightbox.open(items[index], button, items, index));
    return button;
  };

  const box = document.createElement('div');
  box.className = 'anio__content';

  const spread = document.createElement('div');
  spread.className = 'anio-spread';

  const copy = document.createElement('div');
  copy.className = 'anio__copy';
  const title = document.createElement('h4');
  title.className = 'anio__title';
  title.textContent = anio.titulo;
  const message = document.createElement('p');
  message.className = 'anio__message';
  message.textContent = anio.mensaje;
  copy.append(title, message);

  const names = ['anio-photo--hero', 'anio-photo--s1', 'anio-photo--s2'];
  const featured = photos.slice(0, FEATURED).map((_, index) =>
    createPhoto(index, names[index], index === 0 ? TAMANOS.principal : TAMANOS.pequena)
  );
  spread.append(...featured.slice(0, 1), copy, ...featured.slice(1));
  box.append(spread);

  const restCount = photos.length - FEATURED;
  if (restCount > 0) {
    const reel = document.createElement('div');
    reel.className = 'anio-reel';

    const bar = document.createElement('div');
    bar.className = 'anio-reel__bar';
    const label = document.createElement('p');
    label.className = 'anio-reel__label';
    label.textContent = 'Más recuerdos';

    const prev = createArrow(`Fotos anteriores de ${anio.anio}`, 'M17 10 H3 M9 4 L3 10 L9 16');
    const next = createArrow(`Más fotos de ${anio.anio}`, 'M3 10 H17 M11 4 L17 10 L11 16');
    const arrows = document.createElement('div');
    arrows.className = 'anio-reel__arrows';
    arrows.append(prev, next);
    bar.append(label, arrows);

    const track = document.createElement('div');
    track.className = 'anio-reel__track';
    for (let index = FEATURED; index < photos.length; index += 1) {
      track.append(createPhoto(index, 'anio-photo--reel', tamanoCarrete(photos[index])));
    }

    const syncArrows = (): void => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    const step = (direction: number): void =>
      track.scrollBy({ left: direction * track.clientWidth * 0.75, behavior: 'smooth' });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    track.addEventListener('scroll', syncArrows, { passive: true });
    prev.disabled = true;
    destroy = attachDragScroll(track);

    reel.append(bar, track);
    box.append(reel);
  }

  return { box, featured: photos.slice(0, FEATURED), destroy };
}

export const scene03LosAnos: SceneModule = {
  id: 3,
  slug: 'los-anos',
  title: 'Los años',
  titleScale: 'display',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--anos');

    const years = content.anios;
    const lightbox = new PhotoLightbox();
    const cleanups: Array<() => void> = [() => lightbox.destroy()];
    const timelines: gsap.core.Timeline[] = [];
    const articles = new Map<number, HTMLElement>();
    const slots = new Map<number, HTMLElement>();
    const lightActions: Array<(instant: boolean) => void> = [];

    const litYears = new Set<number>(ctx.isCompleted() ? years.map((y) => y.anio) : loadLitYears());
    const pendingYears = (): AnioHistoria[] => years.filter((y) => !litYears.has(y.anio));

    // Portada de la escena
    const intro = document.createElement('div');
    intro.className = 'anos-intro';
    const introInner = document.createElement('div');
    introInner.className = 'anos-intro__inner';
    const heading = document.createElement('h2');
    heading.className = 'scene__title';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = 'Los años';
    const summary = document.createElement('p');
    summary.className = 'scene__message anos-intro__summary';
    summary.textContent =
      'Estas son algunas de las fotos que tenemos juntos y muchísimos momentos felices. Toca cada año para encenderlo.';
    introInner.append(heading, summary);
    intro.append(introInner);
    const garland = attachGarland(intro);
    cleanups.push(() => garland.destroy());

    const list = document.createElement('div');
    list.className = 'anos-list';

    // Cierre: continuar, o aviso con el año que falta por encender
    const outro = document.createElement('div');
    outro.className = 'anos-outro';
    const missingBtn = document.createElement('button');
    missingBtn.type = 'button';
    missingBtn.className = 'btn-pill btn-pill--ghost';
    missingBtn.addEventListener('click', () => {
      const article = articles.get(pendingYears()[0]?.anio);
      if (article) {
        scrollToScene(article);
      }
    });
    const next = createContinue(ctx, false);
    outro.append(missingBtn, next.element);
    section.append(intro, list, outro);

    function syncOutro(animate: boolean): void {
      const missing = pendingYears()[0];
      missingBtn.hidden = !missing;
      if (missing) {
        missingBtn.textContent = `Falta encender ${missing.anio}`;
        const slot = slots.get(missing.anio);
        if (slot) {
          inactivity.moveSlot(slot);
        }
      } else {
        inactivity.complete();
        next.show(animate);
      }
    }

    years.forEach((anioData, index) => {
      const year = anioData.anio;
      const article = document.createElement('article');
      article.className = 'anio-section';
      article.dataset.anio = String(year);
      article.dataset.layout = LAYOUT_CYCLE[index % LAYOUT_CYCLE.length];
      articles.set(year, article);

      let isLit = litYears.has(year);
      const flood = attachFlood(article, isLit);
      article.append(
        createBotanicalWatermark(
          BOTANICAL_CYCLE[index % BOTANICAL_CYCLE.length],
          index % 2 === 0 ? 'botanical-watermark--anio-right' : 'botanical-watermark--anio-left'
        )
      );

      const inner = document.createElement('div');
      inner.className = 'anio-section__inner';

      const header = document.createElement('header');
      header.className = 'anio__header';
      const yearHeading = document.createElement('h3');
      yearHeading.className = 'anio__heading';
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'anio-trigger';
      trigger.dataset.anioTrigger = String(year);
      const number = document.createElement('span');
      number.className = 'anio-number';
      number.innerHTML = `<span class="anio-number__outline">${year}</span><span class="anio-number__solid" aria-hidden="true">${year}</span>`;
      const bulb = createBulb(isLit, 'anio-bulb');
      trigger.append(number, bulb);
      yearHeading.append(trigger);

      const controls = document.createElement('div');
      controls.className = 'anio__controls';
      const hint = document.createElement('span');
      hint.className = 'pill-badge';
      hint.textContent = `Enciende ${year}`;
      controls.append(hint);
      slots.set(year, controls);
      header.append(yearHeading, controls);

      const { box, featured, destroy } = buildYearContent(anioData, lightbox);
      cleanups.push(destroy);
      inner.append(header, box);
      article.append(inner);
      list.append(article);

      const sync = (): void => {
        box.hidden = !isLit;
        hint.hidden = isLit;
        setBulb(bulb, isLit);
        trigger.setAttribute('aria-label', isLit ? `Año ${year}, encendido` : `Encender el año ${year}`);
      };
      sync();

      // Las fotos destacadas se piden cuando el año se acerca, para que estén listas al encender.
      const preloader = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            preloader.disconnect();
            featured.forEach((foto, order) => {
              void precargarFoto(foto, order === 0 ? TAMANOS.principal : TAMANOS.pequena);
            });
          }
        },
        { rootMargin: '60% 0px' }
      );
      preloader.observe(article);
      cleanups.push(() => preloader.disconnect(), () => flood.destroy());

      const lightYear = (instant: boolean): void => {
        if (isLit) {
          return;
        }
        isLit = true;
        litYears.add(year);
        saveLitYears(litYears);
        flood.ignite(bulb, instant);
        sync();
        syncOutro(!instant);
        ScrollTrigger.refresh();

        if (instant || ctx.prefersReducedMotion()) {
          return;
        }
        const stopBurst = launchSparkBurst(bulb, { count: 24, durationMs: 950, spread: 1.15 });
        cleanups.push(stopBurst);

        const tl = gsap.timeline();
        tl.fromTo(
          bulb,
          { scale: 0.88, rotation: 11 },
          {
            scale: 1,
            rotation: 0,
            transformOrigin: '50% 0%',
            duration: 1.9,
            ease: 'elastic.out(1.1, 0.28)',
            clearProps: 'transform,transformOrigin',
          },
          0
        );
        timelines.push(tl);
      };
      lightActions.push(lightYear);
      trigger.addEventListener('click', () => {
        inactivity.notifyInteraction();
        lightYear(false);
      });
    });

    const inactivity = createInactivitySkip({
      section,
      slot: slots.get(pendingYears()[0]?.anio) ?? outro,
      onSkip: () => {
        lightActions.forEach((action) => action(true));
        ctx.complete();
      },
    });
    syncOutro(false);

    revealCallbacks.set(section, () => garland.refresh());

    return () => {
      revealCallbacks.delete(section);
      timelines.forEach((tl) => tl.kill());
      cleanups.forEach((cleanup) => cleanup());
      inactivity.destroy();
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => revealCallbacks.get(section)?.());
  },
};
