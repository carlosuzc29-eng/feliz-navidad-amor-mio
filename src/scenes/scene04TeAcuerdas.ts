import gsap from 'gsap';
import { content } from '../content';
import { createInactivitySkip } from '../core/inactivity';
import { createBotanicalWatermark } from '../core/watermarks';
import { createBulb, setBulb } from '../core/bulb';
import { launchSparkBurst } from '../core/confetti';
import { createContinue } from '../core/continueButton';
import { attachFlood } from '../core/flood';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

const revealCallbacks = new WeakMap<HTMLElement, () => void>();

export const scene04TeAcuerdas: SceneModule = {
  id: 4,
  slug: 'te-acuerdas',
  title: '¿Adivinas?',
  titleScale: 'long',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--quiz');

    const { pregunta } = content;
    let isSolved = ctx.isCompleted();
    const cleanups: Array<() => void> = [];
    const activeTweens: gsap.core.Animation[] = [];

    const flood = attachFlood(section, isSolved);
    const wire = attachGarland(section);
    const next = createContinue(ctx, isSolved);
    const bulbs: HTMLElement[] = [];

    const watermark = createBotanicalWatermark('acebo', 'botanical-watermark--quiz');
    section.append(watermark);

    const inner = document.createElement('div');
    inner.className = 'scene__inner';

    const header = document.createElement('header');
    header.className = 'scene__header scene__header--split';

    const heading = document.createElement('h2');
    heading.className = 'scene__title scene__title--long';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = '¿Adivinas?';

    header.append(heading);

    const body = document.createElement('div');
    body.className = 'quiz__body';

    const questionEl = document.createElement('p');
    questionEl.className = 'quiz__question';
    questionEl.textContent = pregunta.texto;

    const optionsGroup = document.createElement('div');
    optionsGroup.className = 'quiz__options';
    optionsGroup.setAttribute('role', 'group');
    optionsGroup.setAttribute('aria-label', 'Opciones de respuesta');

    const optionButtons: HTMLButtonElement[] = [];

    const feedback = document.createElement('p');
    feedback.className = 'quiz__feedback';
    feedback.dataset.quizFeedback = 'true';
    feedback.setAttribute('aria-live', 'polite');
    feedback.hidden = !isSolved;
    if (isSolved) {
      feedback.dataset.state = 'correct';
      feedback.textContent = pregunta.mensajeAcierto;
    }

    function markSolved(instant = false): void {
      if (isSolved) {
        return;
      }
      isSolved = true;
      inactivity.complete();

      optionButtons.forEach((btn, idx) => {
        const isCorrect = idx === pregunta.correcta;
        btn.disabled = !isCorrect;
        btn.dataset.state = isCorrect ? 'correct' : 'dimmed';
        setBulb(bulbs[idx], isCorrect);
      });

      feedback.hidden = false;
      feedback.dataset.state = 'correct';
      feedback.textContent = pregunta.mensajeAcierto;

      if (!instant && !ctx.prefersReducedMotion()) {
        cleanups.push(launchSparkBurst(bulbs[pregunta.correcta], { count: 24, durationMs: 950, spread: 1.15 }));
        const anim = gsap.fromTo(
          feedback,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        activeTweens.push(anim);
      }

      flood.ignite(bulbs[pregunta.correcta], instant);
      next.show(!instant);
      // En pantallas pequeñas la respuesta queda bajo las opciones: se acerca lo justo para leerla.
      footerSlot.scrollIntoView({
        block: 'nearest',
        behavior: ctx.prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }

    function handleWrongOption(button: HTMLButtonElement): void {
      button.dataset.state = 'wrong';
      feedback.hidden = false;
      feedback.dataset.state = 'wrong';
      feedback.textContent = pregunta.mensajeError;

      if (!ctx.prefersReducedMotion()) {
        const wiggle = gsap.fromTo(
          button,
          { x: 0 },
          {
            keyframes: [
              { x: -8, duration: 0.06 },
              { x: 8, duration: 0.07 },
              { x: -6, duration: 0.06 },
              { x: 5, duration: 0.06 },
              { x: 0, duration: 0.06 },
            ],
            ease: 'power1.inOut',
            clearProps: 'transform',
          }
        );
        activeTweens.push(wiggle);

        const fbAnim = gsap.fromTo(
          feedback,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, clearProps: 'opacity' }
        );
        activeTweens.push(fbAnim);
      }

      wire.refresh();
    }

    pregunta.opciones.forEach((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isCorrect = index === pregunta.correcta;
      btn.className = 'quiz__option';
      btn.dataset.quizOption = String(index);
      const bulb = createBulb(isSolved && isCorrect, 'quiz__bulb');
      bulbs.push(bulb);
      const text = document.createElement('span');
      text.className = 'quiz__option-text';
      text.textContent = label;
      btn.append(bulb, text);

      if (isSolved) {
        btn.disabled = !isCorrect;
        btn.dataset.state = isCorrect ? 'correct' : 'dimmed';
      }

      const handleClick = (): void => {
        if (isSolved) {
          return;
        }
        inactivity.notifyInteraction();
        if (isCorrect) {
          markSolved(false);
        } else {
          handleWrongOption(btn);
        }
      };

      btn.addEventListener('click', handleClick);
      cleanups.push(() => btn.removeEventListener('click', handleClick));

      optionsGroup.append(btn);
      optionButtons.push(btn);
    });

    const footerSlot = document.createElement('div');
    footerSlot.className = 'quiz__footer';

    footerSlot.append(next.element);
    header.append(questionEl);
    body.append(optionsGroup, feedback, footerSlot);
    inner.append(header, body);
    section.append(inner);

    const inactivity = createInactivitySkip({
      section,
      slot: footerSlot,
      onSkip: () => markSolved(true),
    });

    if (isSolved) {
      inactivity.complete();
    }

    revealCallbacks.set(section, () => {
      wire.refresh();
    });

    return () => {
      revealCallbacks.delete(section);
      for (const anim of activeTweens) {
        anim.kill();
      }
      for (const fn of cleanups) {
        fn();
      }
      inactivity.destroy();
      wire.destroy();
      flood.destroy();
      watermark.remove();
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => {
      revealCallbacks.get(section)?.();
    });
  },
};
