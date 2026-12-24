import gsap from 'gsap';
import { content, resolverRutaFoto } from '../content';
import { launchPawRain, launchSparkBurst } from '../core/confetti';
import { createContinue } from '../core/continueButton';
import { attachFlood } from '../core/flood';
import { attachDragScroll } from '../core/dragScroll';
import { PhotoLightbox, type LightboxPhoto } from '../core/lightbox';
import { TAMANOS, pintarFoto, tamanoCarrete } from '../core/photo';
import { loadTimbaPetted, saveTimbaPetted } from '../core/storage';
import { createBotanicalWatermark } from '../core/watermarks';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

const revealCallbacks = new WeakMap<HTMLElement, () => void>();

function createPawIconSvg(): string {
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <ellipse cx="6.2" cy="9.2" rx="2.1" ry="2.8" transform="rotate(-18 6.2 9.2)" />
    <ellipse cx="10.2" cy="6.2" rx="2" ry="2.9" transform="rotate(-6 10.2 6.2)" />
    <ellipse cx="14.2" cy="6.5" rx="2" ry="2.9" transform="rotate(8 14.2 6.5)" />
    <ellipse cx="17.9" cy="9.7" rx="2.1" ry="2.7" transform="rotate(20 17.9 9.7)" />
    <path d="M12 11.2 C8.8 11.2 6.4 14 6.8 17.2 C7.1 19.3 9 20.4 10.8 19.8 C11.6 19.6 12.4 19.6 13.2 19.8 C15 20.4 16.9 19.3 17.2 17.2 C17.6 14 15.2 11.2 12 11.2 Z" />
  </svg>`;
}

function createArrow(label: string, path: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-round';
  button.setAttribute('aria-label', label);
  button.innerHTML = `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}" /></svg>`;
  return button;
}

export const scene06Timba: SceneModule = {
  id: 6,
  slug: 'timba',
  title: 'Timba',
  titleScale: 'display',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--timba');

    const { timba } = content;
    let isPetted = loadTimbaPetted();
    let stopPawRain: (() => void) | null = null;
    let stopDrag: (() => void) | null = null;
    let stopPawBurst: (() => void) | null = null;
    const activeTweens: gsap.core.Animation[] = [];

    const flood = attachFlood(section, isPetted);
    const garland = attachGarland(section);
    const lightbox = new PhotoLightbox();

    const wmLeft = createBotanicalWatermark('huella', 'botanical-watermark--timba-left');
    const wmRight = createBotanicalWatermark('huella', 'botanical-watermark--timba-right');
    section.append(wmLeft, wmRight);

    const inner = document.createElement('div');
    inner.className = 'scene__inner';

    const header = document.createElement('header');
    header.className = 'scene__header scene__header--split';

    const heading = document.createElement('h2');
    heading.className = 'scene__title';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = timba.titulo;

    const subtitle = document.createElement('p');
    subtitle.className = 'timba__subtitle';
    subtitle.textContent = timba.subtitulo;

    header.append(heading, subtitle);

    const photos = timba.fotos;
    const items: LightboxPhoto[] = photos.map((foto) => ({
      src: resolverRutaFoto(foto.archivo),
      alt: foto.alt,
      foto,
      label: timba.titulo,
    }));

    const createPhotoBtn = (index: number, className: string): HTMLButtonElement => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `anio-photo ${className}`;
      btn.dataset.timbaPhoto = 'true';
      btn.setAttribute('aria-label', `Ver en grande: ${photos[index].alt}`);
      const img = document.createElement('img');
      pintarFoto(img, photos[index], index === 0 ? TAMANOS.principal : tamanoCarrete(photos[index]));
      btn.append(img);
      btn.addEventListener('click', () => lightbox.open(items[index], btn, items, index));
      return btn;
    };

    const spread = document.createElement('div');
    spread.className = 'timba__spread';

    if (photos.length > 0) {
      spread.append(createPhotoBtn(0, 'timba-photo--hero'));
    }

    const copy = document.createElement('div');
    copy.className = 'timba__copy';

    const textEl = document.createElement('p');
    textEl.className = 'timba__text';
    textEl.textContent = timba.texto;

    const pawActions = document.createElement('div');
    pawActions.className = 'timba__paw-actions';

    const pawBtn = document.createElement('button');
    pawBtn.type = 'button';
    pawBtn.className = 'btn-pill btn-pill--ghost timba__paw-btn';
    pawBtn.dataset.timbaPaw = 'true';
    pawBtn.innerHTML = `${createPawIconSvg()}<span></span>`;
    (pawBtn.lastElementChild as HTMLElement).textContent = timba.boton;

    pawActions.append(pawBtn);

    const pawMsg = document.createElement('p');
    pawMsg.className = 'timba__paw-msg';
    pawMsg.dataset.timbaMessage = 'true';
    pawMsg.setAttribute('aria-live', 'polite');
    pawMsg.textContent = timba.mensajeHuella;
    pawMsg.hidden = !isPetted;

    const next = createContinue(ctx, true);

    copy.append(textEl, pawActions, pawMsg);
    spread.append(copy);
    inner.append(header, spread);

    // Galería deslizable con las demás fotos de Timba
    const restCount = photos.length - 1;
    if (restCount > 0) {
      const reel = document.createElement('div');
      reel.className = 'anio-reel';

      const bar = document.createElement('div');
      bar.className = 'anio-reel__bar';
      const label = document.createElement('p');
      label.className = 'anio-reel__label';
      label.textContent = 'Más fotos de Timba';

      const prev = createArrow('Fotos anteriores de Timba', 'M17 10 H3 M9 4 L3 10 L9 16');
      const nextArrow = createArrow('Más fotos de Timba', 'M3 10 H17 M11 4 L17 10 L11 16');
      const arrows = document.createElement('div');
      arrows.className = 'anio-reel__arrows';
      arrows.append(prev, nextArrow);
      bar.append(label, arrows);

      const track = document.createElement('div');
      track.className = 'anio-reel__track';
      for (let index = 1; index < photos.length; index += 1) {
        track.append(createPhotoBtn(index, 'anio-photo--reel'));
      }

      const syncArrows = (): void => {
        prev.disabled = track.scrollLeft < 8;
        nextArrow.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
      };
      const step = (direction: number): void =>
        track.scrollBy({ left: direction * track.clientWidth * 0.75, behavior: 'smooth' });
      prev.addEventListener('click', () => step(-1));
      nextArrow.addEventListener('click', () => step(1));
      track.addEventListener('scroll', syncArrows, { passive: true });
      prev.disabled = true;
      stopDrag = attachDragScroll(track);

      reel.append(bar, track);
      inner.append(reel);
    }

    const outro = document.createElement('div');
    outro.className = 'timba__outro';
    outro.append(next.element);
    inner.append(outro);

    section.append(inner);

    const handlePawClick = (): void => {
      const wasPetted = isPetted;
      isPetted = true;
      saveTimbaPetted(true);

      flood.ignite(pawBtn, false);
      pawMsg.hidden = false;

      if (!ctx.prefersReducedMotion()) {
        activeTweens.push(
          gsap.fromTo(
            pawBtn,
            { scale: 0.92 },
            { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' }
          )
        );
        if (!wasPetted) {
          activeTweens.push(
            gsap.fromTo(
              pawMsg,
              { opacity: 0, y: 14, scale: 0.96 },
              { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' }
            )
          );
        }
      }

      stopPawBurst?.();
      stopPawBurst = launchSparkBurst(pawBtn, { count: 16, durationMs: 900, spread: 1.1, mode: 'paw' });
      stopPawRain?.();
      stopPawRain = launchPawRain(2800);
    };

    pawBtn.addEventListener('click', handlePawClick);
    revealCallbacks.set(section, () => garland.refresh());

    return () => {
      revealCallbacks.delete(section);
      pawBtn.removeEventListener('click', handlePawClick);
      stopPawBurst?.();
      stopPawRain?.();
      activeTweens.forEach((anim) => anim.kill());
      stopDrag?.();
      lightbox.destroy();
      garland.destroy();
      flood.destroy();
      wmLeft.remove();
      wmRight.remove();
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => revealCallbacks.get(section)?.());
  },
};
