import gsap from 'gsap';
import { content } from '../content';
import { launchSparkBurst } from '../core/confetti';
import { createInactivitySkip } from '../core/inactivity';
import { TAMANOS, pintarFoto } from '../core/photo';
import { createBotanicalWatermark } from '../core/watermarks';
import { attachFlood } from '../core/flood';
import { createContinue } from '../core/continueButton';
import { attachGarland } from '../core/wire';
import type { SceneContext, SceneModule } from '../types/scene';

const HOLD_DURATION_SEC = 1.5;
const MOVE_CANCEL_PX = 12;
const SVG_NS = 'http://www.w3.org/2000/svg';
const revealCallbacks = new WeakMap<HTMLElement, () => void>();

export const scene02ElComienzo: SceneModule = {
  id: 2,
  slug: 'el-comienzo',
  title: 'El reencuentro',
  titleScale: 'medium',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--comienzo');

    let isRevealed = ctx.isCompleted();
    const state = { progress: isRevealed ? 1 : 0 };
    let activeTween: gsap.core.Tween | null = null;
    let stopSparks: (() => void) | null = null;
    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    // Punto (0–1) desde donde se expande el color: el lugar exacto que se toca.
    let originX = 0.5;
    let originY = 0.5;
    let borderPerimeter = 0;

    const flood = attachFlood(section, isRevealed);
    const wire = attachGarland(section);

    const watermark = createBotanicalWatermark('acebo', 'botanical-watermark--comienzo');
    section.append(watermark);

    const inner = document.createElement('div');
    inner.className = 'scene__inner';

    const header = document.createElement('header');
    header.className = 'scene__header';

    const heading = document.createElement('h2');
    heading.className = 'scene__title scene__title--medium';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = 'El reencuentro';

    header.append(heading);

    const layout = document.createElement('div');
    layout.className = 'comienzo__layout';

    // Columna de foto interactiva
    const media = document.createElement('div');
    media.className = 'comienzo__media';

    const photoButton = document.createElement('button');
    photoButton.type = 'button';
    photoButton.className = 'comienzo-photo';
    photoButton.dataset.comienzoPhoto = 'true';
    photoButton.dataset.revealed = String(isRevealed);
    photoButton.setAttribute(
      'aria-label',
      isRevealed
        ? `${content.comienzo.foto.alt}. Recuerdo revelado.`
        : `${content.comienzo.foto.alt}. Mantén presionada 1,5 segundos o pulsa Enter para revelar el color.`
    );

    const colorImg = document.createElement('img');
    colorImg.className = 'comienzo-photo__img';
    pintarFoto(colorImg, content.comienzo.foto, TAMANOS.comienzo, { eager: true });

    const bwImg = document.createElement('img');
    bwImg.className = 'comienzo-photo__img comienzo-photo__img--bw';
    pintarFoto(bwImg, content.comienzo.foto, TAMANOS.comienzo, { eager: true });
    bwImg.alt = '';
    bwImg.setAttribute('aria-hidden', 'true');

    // Trazo dorado SVG alrededor del borde de 6px
    const borderSvg = document.createElementNS(SVG_NS, 'svg');
    borderSvg.classList.add('comienzo-photo__stroke');
    borderSvg.setAttribute('aria-hidden', 'true');
    borderSvg.setAttribute('focusable', 'false');

    const borderRect = document.createElementNS(SVG_NS, 'rect');
    borderRect.classList.add('comienzo-photo__rect');
    borderRect.setAttribute('rx', '6');
    borderRect.setAttribute('ry', '6');
    borderSvg.append(borderRect);

    photoButton.append(bwImg, colorImg, borderSvg);

    const controls = document.createElement('div');
    controls.className = 'comienzo__controls';

    const instructionId = 'escena-2-instruccion';
    const instruction = document.createElement('span');
    instruction.id = instructionId;
    instruction.className = isRevealed ? 'pill-badge pill-badge--solid' : 'pill-badge';
    instruction.dataset.comienzoInstruction = 'true';
    instruction.textContent = isRevealed ? 'Recuerdo revelado' : 'Mantén presionada la foto';
    photoButton.setAttribute('aria-describedby', instructionId);

    controls.append(instruction);
    media.append(photoButton, controls);

    // Bloque de historia que aparece al terminar los 1.5s
    const storyCard = document.createElement('article');
    storyCard.className = 'comienzo__story';
    storyCard.dataset.comienzoStory = 'true';
    storyCard.hidden = !isRevealed;

    const storyTitle = document.createElement('h3');
    storyTitle.className = 'comienzo__story-title';
    storyTitle.textContent = content.comienzo.titulo;

    const storyText = document.createElement('p');
    storyText.className = 'comienzo__story-text';
    storyText.textContent = content.comienzo.texto;

    storyCard.append(storyTitle, storyText);

    const next = createContinue(ctx, isRevealed);
    const aside = document.createElement('div');
    aside.className = 'comienzo__aside';
    aside.append(storyCard, next.element);
    layout.append(header, media, aside);
    inner.append(layout);
    section.append(inner);

    const inactivity = createInactivitySkip({
      section,
      slot: controls,
      onSkip: () => revealImmediately(),
    });

    if (isRevealed) {
      inactivity.complete();
    }

    function applyVisualProgress(progress: number): void {
      const clamped = Math.max(0, Math.min(1, progress));
      if (clamped >= 1) {
        colorImg.style.clipPath = 'none';
      } else {
        const width = photoButton.clientWidth;
        const height = photoButton.clientHeight;
        const radius = Math.hypot(width, height) * clamped;
        colorImg.style.clipPath = `circle(${radius}px at ${originX * width}px ${originY * height}px)`;
      }
      if (borderPerimeter > 0) {
        borderRect.style.strokeDashoffset = String(borderPerimeter * (1 - clamped));
      }
    }

    function updateBorderGeometry(): void {
      const width = photoButton.clientWidth;
      const height = photoButton.clientHeight;
      if (width <= 0 || height <= 0) {
        return;
      }

      const inset = 2;
      borderSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      borderRect.setAttribute('x', String(inset));
      borderRect.setAttribute('y', String(inset));
      borderRect.setAttribute('width', String(Math.max(1, width - inset * 2)));
      borderRect.setAttribute('height', String(Math.max(1, height - inset * 2)));

      borderPerimeter = borderRect.getTotalLength();
      borderRect.style.strokeDasharray = `${borderPerimeter}`;
      applyVisualProgress(state.progress);
    }

    let photoResizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      photoResizeObserver = new ResizeObserver(() => {
        updateBorderGeometry();
      });
      photoResizeObserver.observe(photoButton);
    }
    window.requestAnimationFrame(updateBorderGeometry);

    function finishReveal(instant = false): void {
      if (isRevealed) {
        return;
      }

      isRevealed = true;
      activePointerId = null;
      photoButton.dataset.holding = 'false';
      activeTween?.kill();
      activeTween = null;

      state.progress = 1;
      applyVisualProgress(1);

      photoButton.dataset.holding = 'false';
      photoButton.dataset.revealed = 'true';
      photoButton.setAttribute('aria-label', `${content.comienzo.foto.alt}. Recuerdo revelado.`);
      instruction.textContent = 'Recuerdo revelado';
      instruction.className = 'pill-badge pill-badge--solid';
      inactivity.complete();

      storyCard.hidden = false;
      if (!instant && !ctx.prefersReducedMotion()) {
        stopSparks?.();
        stopSparks = launchSparkBurst(photoButton, { count: 26, durationMs: 1000, spread: 1.2 });
        gsap.fromTo(
          photoButton,
          { scale: 0.985 },
          { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.55)', clearProps: 'transform' }
        );
        gsap.fromTo(
          [storyTitle, storyText],
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      flood.ignite(photoButton, instant);
      next.show(!instant);
    }

    function revealImmediately(): void {
      if (isRevealed) {
        return;
      }
      if (ctx.prefersReducedMotion()) {
        finishReveal(true);
        return;
      }
      activeTween?.kill();
      activeTween = gsap.to(state, {
        progress: 1,
        duration: 0.75,
        ease: 'power1.inOut',
        onUpdate: () => applyVisualProgress(state.progress),
        onComplete: () => finishReveal(false),
      });
    }

    function startHold(event: PointerEvent): void {
      if (isRevealed) {
        return;
      }
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      activePointerId = event.pointerId;
      photoButton.dataset.holding = 'true';
      startX = event.clientX;
      startY = event.clientY;
      if (state.progress === 0) {
        const rect = photoButton.getBoundingClientRect();
        originX = (event.clientX - rect.left) / rect.width;
        originY = (event.clientY - rect.top) / rect.height;
      }
      inactivity.notifyInteraction();

      activeTween?.kill();
      const remainingDuration = Math.max(0.05, (1 - state.progress) * HOLD_DURATION_SEC);

      activeTween = gsap.to(state, {
        progress: 1,
        duration: remainingDuration,
        ease: 'none',
        onUpdate: () => applyVisualProgress(state.progress),
        onComplete: () => finishReveal(false),
      });
    }

    function cancelHold(): void {
      if (isRevealed || activePointerId === null) {
        return;
      }

      activePointerId = null;
      photoButton.dataset.holding = 'false';
      activeTween?.kill();

      if (state.progress <= 0) {
        return;
      }

      const rewindDuration = ctx.prefersReducedMotion()
        ? 0.01
        : Math.max(0.22, state.progress * 0.65);

      activeTween = gsap.to(state, {
        progress: 0,
        duration: rewindDuration,
        ease: 'power2.out',
        onUpdate: () => applyVisualProgress(state.progress),
      });
    }

    const handlePointerMove = (event: PointerEvent): void => {
      if (activePointerId === null || event.pointerId !== activePointerId) {
        return;
      }
      const distance = Math.hypot(event.clientX - startX, event.clientY - startY);
      if (distance > MOVE_CANCEL_PX) {
        cancelHold();
      }
    };

    const handlePointerLeave = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse') {
        cancelHold();
      }
    };

    const handleWindowPointerEnd = (event: PointerEvent): void => {
      if (activePointerId !== null && event.pointerId === activePointerId) {
        cancelHold();
      }
    };

    const handleContextMenu = (event: Event): void => {
      event.preventDefault();
    };

    const handleDragStart = (event: Event): void => {
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' || isRevealed) {
        return;
      }
      event.preventDefault();
      inactivity.notifyInteraction();
      revealImmediately();
    };

    photoButton.addEventListener('pointerdown', startHold);
    photoButton.addEventListener('pointermove', handlePointerMove);
    photoButton.addEventListener('pointerleave', handlePointerLeave);
    photoButton.addEventListener('contextmenu', handleContextMenu);
    photoButton.addEventListener('dragstart', handleDragStart);
    photoButton.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);

    revealCallbacks.set(section, () => {
      updateBorderGeometry();
      wire.refresh();
    });

    return () => {
      revealCallbacks.delete(section);
      stopSparks?.();
      activeTween?.kill();
      photoResizeObserver?.disconnect();
      photoButton.removeEventListener('pointerdown', startHold);
      photoButton.removeEventListener('pointermove', handlePointerMove);
      photoButton.removeEventListener('pointerleave', handlePointerLeave);
      photoButton.removeEventListener('contextmenu', handleContextMenu);
      photoButton.removeEventListener('dragstart', handleDragStart);
      photoButton.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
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
