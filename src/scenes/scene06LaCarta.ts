import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '../content';
import { launchSparkBurst } from '../core/confetti';
import { createInactivitySkip } from '../core/inactivity';
import { loadLetterOpened, saveLetterOpened } from '../core/storage';
import { createBotanicalWatermark } from '../core/watermarks';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

const revealCallbacks = new WeakMap<HTMLElement, () => void>();

function createEnvelopeSvg(): string {
  return `<svg class="carta-envelope__svg" viewBox="0 0 520 340" aria-hidden="true" focusable="false">
    <rect class="env-back" x="2" y="2" width="516" height="336" rx="6" />
    <g class="carta-envelope__sheet">
      <rect class="env-sheet" x="36" y="24" width="448" height="270" rx="4" />
      <path class="env-lines" d="M76 70 H444 M76 98 H400 M76 126 H426" />
    </g>
    <path class="env-side" d="M2 8 L232 186 L2 334Z M518 8 L288 186 L518 334Z" />
    <path class="env-front" d="M4 338 L228 168 Q260 144 292 168 L516 338Z" />
    <g class="carta-envelope__flap">
      <path class="env-flap" d="M4 2 H516 L292 194 Q260 220 228 194Z" />
    </g>
    <g class="carta-envelope__seal">
      <circle cx="260" cy="196" r="36" />
      <path d="M260 217 C238 202 238 184 249 181 C255 180 259 184 260 188 C261 184 265 180 271 181 C282 184 282 202 260 217Z" />
    </g>
  </svg>`;
}

/** Separa el párrafo en palabras para poder encenderlas una a una. */
function splitWords(p: HTMLParagraphElement): HTMLSpanElement[] {
  const words: HTMLSpanElement[] = [];
  const parts = (p.textContent ?? '').split(' ');
  p.textContent = '';
  parts.forEach((part, idx) => {
    const word = document.createElement('span');
    word.textContent = part;
    p.append(idx > 0 ? ' ' : '', word);
    words.push(word);
  });
  return words;
}

export const scene06LaCarta: SceneModule = {
  id: 7,
  slug: 'la-carta',
  title: 'La carta',
  titleScale: 'display',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--carta');

    let isOpened = ctx.isCompleted() || loadLetterOpened();
    section.dataset.opened = String(isOpened);

    const cleanups: Array<() => void> = [];
    const activeTweens: gsap.core.Animation[] = [];
    const paragraphTriggers: ScrollTrigger[] = [];

    const wire = attachGarland(section);

    const watermark = createBotanicalWatermark('muerdago', 'botanical-watermark--carta');
    section.append(watermark);

    const inner = document.createElement('div');
    inner.className = 'scene__inner carta__inner';

    const header = document.createElement('header');
    header.className = 'scene__header carta__header';

    const badge = document.createElement('span');
    badge.className = 'pill-badge';
    badge.textContent = 'Toca el sobre';
    badge.hidden = isOpened;

    const heading = document.createElement('h2');
    heading.className = 'scene__title';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = 'La carta';

    header.append(heading);

    // Sobre cerrado interactivo sobre fondo verde pino oscuro
    const envelopeWrap = document.createElement('div');
    envelopeWrap.className = 'carta__envelope-wrap';

    const envelopeBtn = document.createElement('button');
    envelopeBtn.type = 'button';
    envelopeBtn.className = 'carta-envelope';
    envelopeBtn.dataset.cartaEnvelope = 'true';
    envelopeBtn.setAttribute('aria-expanded', String(isOpened));
    envelopeBtn.setAttribute(
      'aria-label',
      isOpened ? 'Sobre abierto' : 'Toca el sobre para abrir la carta'
    );
    envelopeBtn.innerHTML = createEnvelopeSvg();

    const envelopeFooter = document.createElement('div');
    envelopeFooter.className = 'carta__envelope-footer';
    envelopeFooter.append(badge);
    envelopeWrap.append(envelopeBtn, envelopeFooter);

    // Carta desplegada: párrafos 18–20px, max 60ch, firma en letra grande y "Ver nuestro árbol"
    const paper = document.createElement('article');
    paper.className = 'carta-paper';
    paper.dataset.cartaPaper = 'true';
    paper.hidden = !isOpened;

    const topRule = document.createElement('hr');
    topRule.className = 'dotted-rule';

    const paragraphsWrap = document.createElement('div');
    paragraphsWrap.className = 'carta-paper__paragraphs';

    const paragraphEls: HTMLParagraphElement[] = [];
    for (const text of content.carta.parrafos) {
      const p = document.createElement('p');
      const isHighlight = text.startsWith('# ');
      p.className = isHighlight
        ? 'carta-paper__paragraph carta-paper__paragraph--highlight'
        : 'carta-paper__paragraph';
      p.textContent = isHighlight ? text.slice(2) : text;
      paragraphsWrap.append(p);
      paragraphEls.push(p);
    }

    const signature = document.createElement('p');
    signature.className = 'carta-paper__signature';
    signature.textContent = content.carta.firma;

    const bottomRule = document.createElement('hr');
    bottomRule.className = 'dotted-rule';

    const nextWrap = document.createElement('div');
    nextWrap.className = 'carta-paper__actions';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-pill btn-pill--primary';
    nextBtn.dataset.cartaNext = 'true';
    nextBtn.textContent = 'Ver nuestro árbol';

    nextWrap.append(nextBtn);
    paper.append(topRule, paragraphsWrap, signature, bottomRule, nextWrap);

    inner.append(header, envelopeWrap, paper);
    section.append(inner);

    function killParagraphTriggers(): void {
      for (const trigger of paragraphTriggers) {
        trigger.kill();
      }
      paragraphTriggers.length = 0;
    }

    function setupParagraphScrollReveal(animateImmediately: boolean): void {
      killParagraphTriggers();

      if (ctx.prefersReducedMotion() || !animateImmediately) {
        for (const p of paragraphEls) {
          p.style.opacity = '1';
          p.style.transform = '';
        }
        signature.style.opacity = '1';
        signature.style.transform = '';
        return;
      }

      // Las palabras se encienden a ritmo de lectura cuando el párrafo entra en pantalla.
      let readyAt = 0;
      paragraphEls.forEach((p, idx) => {
        const words = splitWords(p);
        const isHighlight = p.classList.contains('carta-paper__paragraph--highlight');
        gsap.set(words, { opacity: 0.16 });
        const stagger = isHighlight ? 0.11 : 0.035;
        const trigger = ScrollTrigger.create({
          trigger: p,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            // Espera a que termine el párrafo anterior, sin frenar a quien baja rápido.
            const now = performance.now() / 1000;
            const delay = idx === 0 ? 0.3 : Math.min(Math.max(0, readyAt - now), 2.4);
            readyAt = now + delay + words.length * stagger;
            activeTweens.push(
              gsap.to(words, {
                opacity: 1,
                duration: 0.5,
                delay,
                stagger,
                ease: 'power1.out',
                clearProps: 'opacity',
              })
            );
          },
        });
        paragraphTriggers.push(trigger);
      });

      gsap.set(signature, { opacity: 0.12, y: 16 });
      const sigTween = gsap.to(signature, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: signature,
          start: 'top 96%',
          once: true,
        },
      });
      activeTweens.push(sigTween);
      if (sigTween.scrollTrigger) {
        paragraphTriggers.push(sigTween.scrollTrigger);
      }
    }

    function openEnvelope(instant = false): void {
      if (isOpened) {
        return;
      }
      isOpened = true;
      saveLetterOpened(true);
      inactivity.complete();

      section.dataset.opened = 'true';
      envelopeBtn.setAttribute('aria-expanded', 'true');
      envelopeBtn.setAttribute('aria-label', 'Sobre abierto');
      badge.hidden = true;

      paper.hidden = false;

      if (!instant && !ctx.prefersReducedMotion()) {
        cleanups.push(launchSparkBurst(envelopeBtn, { count: 24, durationMs: 950, spread: 1.15 }));
        const paperAnim = gsap.fromTo(
          paper,
          { opacity: 0, y: 28, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
        activeTweens.push(paperAnim);
      }

      setupParagraphScrollReveal(!instant);
      wire.refresh();
      ScrollTrigger.refresh();
    }

    const handleEnvelopeClick = (): void => {
      inactivity.notifyInteraction();
      openEnvelope(false);
    };

    const handleNextClick = (): void => {
      ctx.complete();
    };

    envelopeBtn.addEventListener('click', handleEnvelopeClick);
    nextBtn.addEventListener('click', handleNextClick);
    cleanups.push(() => {
      envelopeBtn.removeEventListener('click', handleEnvelopeClick);
      nextBtn.removeEventListener('click', handleNextClick);
    });

    const inactivity = createInactivitySkip({
      section,
      slot: envelopeFooter,
      onSkip: () => openEnvelope(true),
    });

    if (isOpened) {
      inactivity.complete();
      setupParagraphScrollReveal(false);
    }

    revealCallbacks.set(section, () => {
      wire.refresh();
      ScrollTrigger.refresh();
    });

    return () => {
      revealCallbacks.delete(section);
      killParagraphTriggers();
      for (const anim of activeTweens) {
        anim.kill();
      }
      for (const fn of cleanups) {
        fn();
      }
      inactivity.destroy();
      wire.destroy();
      watermark.remove();
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => {
      revealCallbacks.get(section)?.();
    });
  },
};
