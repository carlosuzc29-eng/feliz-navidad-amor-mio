import gsap from 'gsap';
import { content } from '../content';
import { launchSparkBurst } from '../core/confetti';
import { createContinue } from '../core/continueButton';
import { createInactivitySkip } from '../core/inactivity';
import { TAMANOS, pintarFoto } from '../core/photo';
import { loadOpenedReasons, saveOpenedReasons } from '../core/storage';
import { createBotanicalWatermark } from '../core/watermarks';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

const MIN_TO_CONTINUE = 3;
const revealCallbacks = new WeakMap<HTMLElement, () => void>();

/** Papeles de regalo: motivos planos repetidos, uno distinto por paquete. */
const PAPERS: ReadonlyArray<{ size: number; shape: string }> = [
  { size: 44, shape: '<circle cx="11" cy="11" r="5" /><circle cx="33" cy="33" r="5" />' },
  { size: 48, shape: '<path d="M0 12 L12 0 L24 12 L36 0 L48 12 V19 L36 7 L24 19 L12 7 L0 19Z M0 36 L12 24 L24 36 L36 24 L48 36 V43 L36 31 L24 43 L12 31 L0 43Z" />' },
  { size: 60, shape: '<path d="M15 3 L18 12 L27 15 L18 18 L15 27 L12 18 L3 15 L12 12Z M45 33 L48 42 L57 45 L48 48 L45 57 L42 48 L33 45 L42 42Z" />' },
  { size: 36, shape: '<path d="M0 0 H12 V36 H0Z" />' },
  { size: 64, shape: '<path d="M16 4 L26 20 H20 L28 32 H4 L12 20 H6Z M48 36 L58 52 H52 L60 64 H36 L44 52 H38Z" />' },
];

function createWrap(index: number): string {
  const paper = PAPERS[index % PAPERS.length];
  const id = `papel-${index}`;
  const half = (side: 'left' | 'right'): string => `
    <span class="gift__half gift__half--${side}">
      <svg width="100%" height="100%" focusable="false">
        <defs><pattern id="${id}-${side}" width="${paper.size}" height="${paper.size}" patternUnits="userSpaceOnUse">${paper.shape}</pattern></defs>
        <rect width="100%" height="100%" fill="url(#${id}-${side})" />
      </svg>
    </span>`;
  return `${half('left')}${half('right')}
    <span class="gift__bow">
      <svg viewBox="0 0 160 110" focusable="false">
        <path d="M80 52 L52 106 L64 100 L72 110 L84 58Z M80 52 L108 106 L96 100 L88 110 L76 58Z" />
        <path d="M80 50 C58 8 14 0 8 26 C3 52 46 64 80 50Z M80 50 C102 8 146 0 152 26 C157 52 114 64 80 50Z" />
        <path class="gift__bow-line" d="M70 46 C54 26 34 20 26 28 M90 46 C106 26 126 20 134 28" />
        <rect class="gift__knot" x="66" y="34" width="28" height="30" rx="8" />
      </svg>
    </span>`;
}

export const scene05LoQueAmoDeTi: SceneModule = {
  id: 5,
  slug: 'lo-que-amo-de-ti',
  title: 'Lo que amo de ti',
  titleScale: 'long',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--razones');
    const total = content.razones.length;
    const opened = new Set<number>(loadOpenedReasons());
    const cleanups: Array<() => void> = [];
    const activeTweens: gsap.core.Animation[] = [];

    section.append(createBotanicalWatermark('pino', 'botanical-watermark--razones'));
    const garland = attachGarland(section);

    const inner = document.createElement('div');
    inner.className = 'scene__inner';
    const header = document.createElement('header');
    header.className = 'scene__header scene__header--split';
    const heading = document.createElement('h2');
    heading.className = 'scene__title scene__title--long';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = 'Lo que amo de ti';
    const status = document.createElement('p');
    status.className = 'scene__message';
    status.setAttribute('aria-live', 'polite');
    header.append(heading, status);

    const grid = document.createElement('div');
    grid.className = 'gifts';

    const actions = document.createElement('div');
    actions.className = 'scene__actions';
    const next = createContinue(ctx, ctx.isCompleted() || opened.size >= MIN_TO_CONTINUE);
    actions.append(next.element);

    function syncStatus(): void {
      const count = opened.size;
      status.textContent =
        count === 0
          ? 'Cinco regalos. Toca uno para abrirlo.'
          : count < total
            ? `${count} de ${total} abiertos.`
            : 'Los abriste todos.';
      if (count >= MIN_TO_CONTINUE) {
        inactivity.complete();
        next.show();
      }
    }

    content.razones.forEach((reason, index) => {
      const card = document.createElement('article');
      card.className = 'gift';
      card.dataset.opened = String(opened.has(index));

      const inside = document.createElement('div');
      inside.className = 'gift__inside';
      const foto = content.fotosRazones[index];
      if (foto) {
        const img = document.createElement('img');
        img.className = 'gift__photo';
        pintarFoto(img, foto, TAMANOS.regalo);
        inside.append(img);
      }
      const text = document.createElement('p');
      text.className = 'gift__text';
      text.tabIndex = -1;
      text.textContent = reason;
      inside.append(text);
      inside.inert = !opened.has(index);

      const wrap = document.createElement('button');
      wrap.type = 'button';
      wrap.className = 'gift__wrap';
      wrap.dataset.reasonTrigger = String(index);
      wrap.setAttribute('aria-label', `Abrir regalo ${index + 1}`);
      wrap.innerHTML = createWrap(index);
      wrap.disabled = opened.has(index);

      wrap.addEventListener('click', () => {
        if (opened.has(index)) {
          return;
        }
        inactivity.notifyInteraction();
        opened.add(index);
        saveOpenedReasons(opened);
        card.dataset.opened = 'true';
        inside.inert = false;
        text.focus({ preventScroll: true });
        wrap.disabled = true;
        if (!ctx.prefersReducedMotion()) {
          cleanups.push(launchSparkBurst(wrap, { count: 18, durationMs: 800, spread: 0.95 }));
          activeTweens.push(
            gsap.fromTo(
              inside,
              { scale: 0.96, opacity: 0.4 },
              { scale: 1, opacity: 1, duration: 0.65, delay: 0.12, ease: 'power3.out', clearProps: 'transform,opacity' }
            )
          );
        }
        syncStatus();
      });

      card.append(inside, wrap);
      grid.append(card);
    });

    inner.append(header, grid, actions);
    section.append(inner);

    const inactivity = createInactivitySkip({
      section,
      slot: actions,
      onSkip: () => ctx.complete(),
    });
    if (ctx.isCompleted()) {
      inactivity.complete();
    }
    syncStatus();
    revealCallbacks.set(section, () => garland.refresh());

    return () => {
      revealCallbacks.delete(section);
      activeTweens.forEach((t) => t.kill());
      cleanups.forEach((fn) => fn());
      inactivity.destroy();
      garland.destroy();
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => revealCallbacks.get(section)?.());
  },
};
