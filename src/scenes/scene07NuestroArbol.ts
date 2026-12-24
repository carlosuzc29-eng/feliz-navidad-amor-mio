import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '../content';
import { launchGoldenConfetti, launchSparkBurst } from '../core/confetti';
import { attachFlood } from '../core/flood';
import { createInactivitySkip } from '../core/inactivity';
import { clearProgress, loadTreeState, saveTreeState, type TreeSavedState } from '../core/storage';
import {
  buildTreeOrnaments,
  TREE_GARLAND_PATH,
  TREE_TIER_PATHS,
  TREE_LIGHTS_BOTTOM_TO_TOP,
  TREE_TRUNK_PATH,
  TREE_VIEWBOX_HEIGHT,
  TREE_VIEWBOX_WIDTH,
  TREE_WIRE_PATH,
  type TreeOrnament,
} from '../core/treeGeometry';
import { createBotanicalWatermark } from '../core/watermarks';
import { YearMemoryModal } from '../core/yearModal';
import { TAMANOS, pintarFoto } from '../core/photo';
import type { SceneContext, SceneModule } from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

const SVG_NS = 'http://www.w3.org/2000/svg';
const revealCallbacks = new WeakMap<HTMLElement, () => void>();

function createHookSvg(): string {
  return `<svg class="arbol-ornament__hook" viewBox="0 0 12 9" aria-hidden="true" focusable="false">
    <path d="M6 8 V4.5 C6 2 8.8 1.5 8.8 3.2 C8.8 4.4 7.5 4.8 6 4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <rect x="3.5" y="7" width="5" height="2" rx="1" fill="currentColor" />
  </svg>`;
}

function createStarSvg(): string {
  return `<svg class="arbol-star__svg" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
    <g class="arbol-star__rays">
      <line x1="28" y1="2" x2="28" y2="8" />
      <line x1="28" y1="48" x2="28" y2="54" />
      <line x1="2" y1="28" x2="8" y2="28" />
      <line x1="48" y1="28" x2="54" y2="28" />
      <line x1="9" y1="9" x2="14" y2="14" />
      <line x1="42" y1="42" x2="47" y2="47" />
      <line x1="47" y1="9" x2="42" y2="14" />
      <line x1="14" y1="42" x2="9" y2="47" />
    </g>
    <polygon
      class="arbol-star__shape"
      points="28,11 32.8,21.2 44,22.7 35.8,30.5 37.9,41.6 28,36.2 18.1,41.6 20.2,30.5 12,22.7 23.2,21.2"
    />
  </svg>`;
}

function createGiftSvg(): string {
  return `<svg class="arbol-gift__svg" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="arbol-gift__lid">
      <rect class="arbol-gift__box" x="4" y="10" width="28" height="6" rx="2" />
      <path d="M18 10 C15 5 10 5 11 8.5 C11.5 10 15 10 18 10 Z" />
      <path d="M18 10 C21 5 26 5 25 8.5 C24.5 10 21 10 18 10 Z" />
    </g>
    <rect class="arbol-gift__box" x="6" y="16" width="24" height="16" rx="2" />
    <line x1="18" y1="10" x2="18" y2="32" />
    <line x1="6" y1="23" x2="30" y2="23" />
  </svg>`;
}

export const scene07NuestroArbol: SceneModule = {
  id: 8,
  slug: 'nuestro-arbol',
  title: 'Nuestro árbol',
  titleScale: 'medium',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--arbol');

    const sortedYears = content.anios.slice().sort((a, b) => a.anio - b.anio);
    const ornaments = buildTreeOrnaments(sortedYears);
    const validYearSet = new Set(sortedYears.map((item) => item.anio));

    const saved = loadTreeState();
    const hungYears = new Set<number>(saved.hungYears.filter((year) => validYearSet.has(year)));
    let lightsLit = saved.lightsLit && hungYears.size === sortedYears.length && sortedYears.length > 0;
    let giftOpened = saved.giftOpened && lightsLit;
    let isIgniting = false;

    const cleanups: Array<() => void> = [];
    const activeTweens: Array<gsap.core.Animation> = [];
    let stopConfetti: (() => void) | null = null;
    let drawTrigger: ScrollTrigger | null = null;

    const flood = attachFlood(section, lightsLit);
    cleanups.push(() => flood.destroy());

    const yearModal = new YearMemoryModal();
    cleanups.push(() => yearModal.destroy());

    const wmLeft = createBotanicalWatermark('pino', 'botanical-watermark--arbol-left');
    const wmRight = createBotanicalWatermark('muerdago', 'botanical-watermark--arbol-right');
    section.append(wmLeft, wmRight);
    cleanups.push(() => {
      wmLeft.remove();
      wmRight.remove();
    });

    const stage = document.createElement('div');
    stage.className = 'arbol__stage';

    // 1. Lienzo SVG del árbol (cabe completo en 390×700, 390×844 y 1440×900)
    const canvas = document.createElement('div');
    canvas.className = 'arbol-canvas';
    canvas.dataset.arbolCanvas = 'true';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.classList.add('arbol-svg');
    svg.setAttribute('viewBox', `0 0 ${TREE_VIEWBOX_WIDTH} ${TREE_VIEWBOX_HEIGHT}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Árbol de Navidad formado por nuestro hilo de luz');

    // Guía sutil oscura del cable
    const guideWire = document.createElementNS(SVG_NS, 'path');
    guideWire.classList.add('arbol-svg__guide');
    guideWire.setAttribute('d', TREE_WIRE_PATH);

    const guideGarland = document.createElementNS(SVG_NS, 'path');
    guideGarland.classList.add('arbol-svg__guide');
    guideGarland.setAttribute('d', TREE_GARLAND_PATH);

    // Trazos dorados que se dibujan con el scroll
    const wirePath = document.createElementNS(SVG_NS, 'path');
    wirePath.classList.add('arbol-svg__wire');
    wirePath.setAttribute('d', TREE_WIRE_PATH);

    const garlandPath = document.createElementNS(SVG_NS, 'path');
    garlandPath.classList.add('arbol-svg__garland');
    garlandPath.setAttribute('d', TREE_GARLAND_PATH);

    const trunkPath = document.createElementNS(SVG_NS, 'path');
    trunkPath.classList.add('arbol-svg__trunk');
    trunkPath.setAttribute('d', TREE_TRUNK_PATH);

    // 20 luces planas ordenadas de abajo hacia arriba
    const lightsGroup = document.createElementNS(SVG_NS, 'g');
    const lightNodes: SVGGElement[] = [];

    TREE_LIGHTS_BOTTOM_TO_TOP.forEach((pt, idx) => {
      const g = document.createElementNS(SVG_NS, 'g');
      g.classList.add('arbol-light');
      g.dataset.lightIndex = String(idx);
      g.dataset.lit = String(lightsLit);
      g.style.setProperty('--twinkle-duration', `${(3.8 + (idx % 5) * 0.42).toFixed(2)}s`);
      g.style.setProperty('--twinkle-delay', `${((idx * 0.37) % 3.4).toFixed(2)}s`);
      if (lightsLit) {
        g.dataset.twinkle = 'true';
      }

      const rays = document.createElementNS(SVG_NS, 'g');
      rays.classList.add('arbol-light__rays');
      const r1 = 7.5;
      const r2 = 11;
      const rayDirs: Array<[number, number]> = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ];
      for (const [dx, dy] of rayDirs) {
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', String(pt.x + dx * r1));
        line.setAttribute('y1', String(pt.y + dy * r1));
        line.setAttribute('x2', String(pt.x + dx * r2));
        line.setAttribute('y2', String(pt.y + dy * r2));
        rays.append(line);
      }

      const halo = document.createElementNS(SVG_NS, 'circle');
      halo.classList.add('arbol-light__halo');
      halo.setAttribute('cx', String(pt.x));
      halo.setAttribute('cy', String(pt.y));
      halo.setAttribute('r', '13');

      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.classList.add('arbol-light__dot');
      dot.setAttribute('cx', String(pt.x));
      dot.setAttribute('cy', String(pt.y));
      dot.setAttribute('r', '4.8');

      g.append(halo, rays, dot);
      lightsGroup.append(g);
      lightNodes.push(g);
    });

    const tiers = TREE_TIER_PATHS.map((d) => {
      const tier = document.createElementNS(SVG_NS, 'path');
      tier.classList.add('arbol-svg__tier');
      tier.setAttribute('d', d);
      return tier;
    });

    svg.append(...tiers, guideWire, guideGarland, wirePath, garlandPath, trunkPath, lightsGroup);

    // Capa interactiva para estrella y adornos circulares
    const overlay = document.createElement('div');
    overlay.className = 'arbol-overlay';

    // Estrella superior
    const starBtn = document.createElement('button');
    starBtn.type = 'button';
    starBtn.className = 'arbol-star';
    starBtn.dataset.arbolStar = 'true';
    starBtn.dataset.lit = String(lightsLit);
    starBtn.hidden = sortedYears.length > 0 ? hungYears.size < sortedYears.length : false;
    starBtn.setAttribute(
      'aria-label',
      lightsLit ? 'Estrella encendida' : 'Toca la estrella para encender el árbol'
    );
    starBtn.innerHTML = createStarSvg();
    overlay.append(starBtn);

    // Adornos circulares deterministas (de abajo hacia arriba según año)
    const ornamentsByYear = new Map<number, Array<{ ornament: TreeOrnament; button: HTMLButtonElement }>>();

    for (const ornament of ornaments) {
      const anchor = document.createElement('div');
      anchor.className = 'arbol-ornament-anchor';
      anchor.style.left = `${(ornament.slot.x / TREE_VIEWBOX_WIDTH) * 100}%`;
      anchor.style.top = `${(ornament.slot.y / TREE_VIEWBOX_HEIGHT) * 100}%`;
      anchor.style.width = `${(ornament.slot.size / TREE_VIEWBOX_WIDTH) * 100}%`;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'arbol-ornament';
      button.dataset.ornamentId = ornament.id;
      button.dataset.ornamentYear = String(ornament.anioData.anio);
      button.hidden = !hungYears.has(ornament.anioData.anio);
      button.setAttribute(
        'aria-label',
        `Abrir fotos y mensaje del año ${ornament.anioData.anio}: ${ornament.anioData.titulo}`
      );
      button.innerHTML = createHookSvg();

      const img = document.createElement('img');
      img.className = 'arbol-ornament__img';
      pintarFoto(img, ornament.foto, TAMANOS.adorno);

      button.append(img);
      anchor.append(button);
      overlay.append(anchor);

      const handleOrnamentClick = (): void => {
        yearModal.open(ornament.anioData, button);
      };
      button.addEventListener('click', handleOrnamentClick);
      cleanups.push(() => button.removeEventListener('click', handleOrnamentClick));

      const bucket = ornamentsByYear.get(ornament.anioData.anio) ?? [];
      bucket.push({ ornament, button });
      ornamentsByYear.set(ornament.anioData.anio, bucket);
    }

    canvas.append(svg, overlay);

    // Título accesible + instrucción viva
    const heading = document.createElement('h2');
    heading.className = 'arbol__heading';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = 'Nuestro árbol';

    const promptEl = document.createElement('p');
    promptEl.className = 'arbol__prompt';
    promptEl.dataset.arbolPrompt = 'true';

    // Píldoras por año + botón secundario "Colgar todas"
    const controls = document.createElement('div');
    controls.className = 'arbol-controls';

    const pillsRow = document.createElement('div');
    pillsRow.className =
      sortedYears.length > 6 ? 'arbol-pills arbol-pills--scroll' : 'arbol-pills';
    pillsRow.setAttribute('aria-label', 'Años para colgar en el árbol');

    const pillByYear = new Map<number, HTMLButtonElement>();

    for (const anioData of sortedYears) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'btn-pill btn-pill--ghost arbol-year-pill';
      pill.dataset.yearPill = String(anioData.anio);
      const alreadyHung = hungYears.has(anioData.anio);
      pill.dataset.hung = String(alreadyHung);
      pill.disabled = alreadyHung;
      pill.textContent = alreadyHung ? `${anioData.anio} ✓` : String(anioData.anio);
      pill.setAttribute(
        'aria-label',
        alreadyHung ? `Año ${anioData.anio} ya colgado` : `Colgar recuerdos de ${anioData.anio}`
      );

      const handlePillClick = (): void => {
        inactivity.notifyInteraction();
        hangYear(anioData.anio, pill, 0);
      };
      pill.addEventListener('click', handlePillClick);
      cleanups.push(() => pill.removeEventListener('click', handlePillClick));

      pillsRow.append(pill);
      pillByYear.set(anioData.anio, pill);
    }

    const actionsRow = document.createElement('div');
    actionsRow.className = 'arbol-controls__actions';

    const hangAllBtn = document.createElement('button');
    hangAllBtn.type = 'button';
    hangAllBtn.className = 'btn-pill btn-pill--ghost';
    hangAllBtn.dataset.hangAll = 'true';
    hangAllBtn.textContent = 'Colgar todas';
    hangAllBtn.hidden = hungYears.size >= sortedYears.length;

    actionsRow.append(hangAllBtn);
    controls.append(pillsRow, actionsRow);

    // Mensaje final de cierre
    const closingCard = document.createElement('article');
    closingCard.className = 'arbol-closing';
    closingCard.dataset.arbolClosing = 'true';
    closingCard.hidden = !lightsLit;

    const closingText = document.createElement('p');
    closingText.className = 'arbol-closing__message';
    closingText.textContent = content.cierre.mensaje;

    closingCard.append(closingText);

    // Regalo opcional (solo si existe cierre.sorpresa)
    const sorpresaText = content.cierre.sorpresa?.trim() ?? '';
    const hasSorpresa = sorpresaText.length > 0;
    let giftBox: HTMLDivElement | null = null;
    let giftTrigger: HTMLButtonElement | null = null;
    let surpriseEl: HTMLParagraphElement | null = null;

    if (hasSorpresa) {
      giftBox = document.createElement('div');
      giftBox.className = 'arbol-gift';
      giftBox.dataset.arbolGift = 'true';
      giftBox.dataset.opened = String(giftOpened);
      giftBox.hidden = !lightsLit;

      giftTrigger = document.createElement('button');
      giftTrigger.type = 'button';
      giftTrigger.className = 'arbol-gift__trigger';
      giftTrigger.dataset.giftTrigger = 'true';
      giftTrigger.disabled = giftOpened;
      giftTrigger.innerHTML = `${createGiftSvg()}<span>${giftOpened ? 'Regalo abierto' : 'Abrir regalo'}</span>`;

      surpriseEl = document.createElement('p');
      surpriseEl.className = 'arbol-gift__surprise';
      surpriseEl.dataset.giftSurprise = 'true';
      surpriseEl.textContent = sorpresaText;
      surpriseEl.hidden = !giftOpened;

      giftBox.append(giftTrigger, surpriseEl);
    }

    // Pie discreto: "Volver a empezar"
    const footer = document.createElement('div');
    footer.className = 'arbol-footer';

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'btn-link arbol-restart';
    restartBtn.dataset.arbolRestart = 'true';
    restartBtn.textContent = 'Volver a empezar';
    footer.append(restartBtn);

    const panel = document.createElement('div');
    panel.className = 'arbol__panel';
    panel.append(heading, promptEl, controls, closingCard);
    if (giftBox) {
      panel.append(giftBox);
    }
    panel.append(footer);
    stage.append(canvas, panel);
    section.append(stage);

    function persistState(): void {
      const next: TreeSavedState = {
        hungYears: Array.from(hungYears).sort((a, b) => a - b),
        lightsLit,
        giftOpened,
      };
      saveTreeState(next);
    }

    function syncPromptAndControls(): void {
      const allHung = hungYears.size >= sortedYears.length;
      hangAllBtn.hidden = allHung;
      controls.hidden = lightsLit;

      if (lightsLit) {
        heading.textContent = 'Feliz Navidad';
        promptEl.hidden = true;
        starBtn.hidden = false;
        starBtn.dataset.lit = 'true';
        starBtn.setAttribute('aria-label', 'Estrella encendida');
      } else if (allHung) {
        promptEl.textContent = 'Toca la estrella';
        starBtn.hidden = false;
        starBtn.dataset.lit = 'false';
        starBtn.setAttribute('aria-label', 'Toca la estrella para encender el árbol');
      } else {
        promptEl.textContent = 'Vamos a llenarlo de todo lo que hemos vivido.';
        starBtn.hidden = true;
      }
    }

    function animateOrnamentFlight(
      button: HTMLButtonElement,
      sourceEl: HTMLElement | null,
      delaySec: number
    ): void {
      button.hidden = false;

      if (ctx.prefersReducedMotion()) {
        const fade = gsap.fromTo(
          button,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.35,
            delay: delaySec,
            ease: 'power1.out',
            clearProps: 'opacity',
          }
        );
        activeTweens.push(fade);
        return;
      }

      const endRect = button.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const startRect = sourceEl?.getBoundingClientRect() ?? {
        left: canvasRect.left + canvasRect.width / 2 - 20,
        top: canvasRect.bottom + 24,
        width: 40,
        height: 40,
      };

      const dx =
        startRect.left + startRect.width / 2 - (endRect.left + endRect.width / 2);
      const dy =
        startRect.top + startRect.height / 2 - (endRect.top + endRect.height / 2);

      const treeCenterX = canvasRect.left + canvasRect.width / 2;
      const sideSign = endRect.left + endRect.width / 2 >= treeCenterX ? 1 : -1;
      const ctrlX = dx * 0.45 + sideSign * Math.min(84, Math.abs(dy) * 0.22 + 34);
      const ctrlY = Math.min(dy * 0.45, -36);

      const proxy = { t: 0 };
      gsap.set(button, { opacity: 0, x: dx, y: dy, scale: 0.45, rotation: 0 });

      const tl = gsap.timeline({ delay: delaySec });
      tl.to(proxy, {
        t: 1,
        duration: 0.72,
        ease: 'power2.out',
        onUpdate: () => {
          const t = proxy.t;
          const inv = 1 - t;
          const curX = inv * inv * dx + 2 * inv * t * ctrlX;
          const curY = inv * inv * dy + 2 * inv * t * ctrlY;
          const curScale = 0.45 + 0.55 * t;
          const curOpacity = Math.min(1, t * 2.2);
          gsap.set(button, {
            x: curX,
            y: curY,
            scale: curScale,
            opacity: curOpacity,
          });
        },
        onComplete: () => {
          gsap.set(button, { x: 0, y: 0, scale: 1, opacity: 1 });
        },
      });

      // Balanceo suave al quedar colgado del gancho
      tl.to(button, { rotation: sideSign * 9, duration: 0.16, ease: 'sine.out' })
        .to(button, { rotation: -sideSign * 6, duration: 0.22, ease: 'sine.inOut' })
        .to(button, { rotation: sideSign * 3.5, duration: 0.22, ease: 'sine.inOut' })
        .to(button, { rotation: -sideSign * 1.5, duration: 0.2, ease: 'sine.inOut' })
        .to(button, {
          rotation: 0,
          duration: 0.18,
          ease: 'sine.out',
          clearProps: 'transform,opacity',
        });

      activeTweens.push(tl);
    }

    function hangYear(year: number, sourceEl: HTMLElement | null, baseDelaySec: number): void {
      if (hungYears.has(year)) {
        return;
      }

      ensureTreeDrawn();
      hungYears.add(year);
      persistState();

      const pill = pillByYear.get(year);
      if (pill) {
        pill.dataset.hung = 'true';
        pill.disabled = true;
        pill.textContent = `${year} ✓`;
        pill.setAttribute('aria-label', `Año ${year} ya colgado`);
      }

      const items = ornamentsByYear.get(year) ?? [];
      items.forEach((item, idx) => {
        animateOrnamentFlight(item.button, sourceEl ?? pill ?? null, baseDelaySec + idx * 0.16);
      });

      syncPromptAndControls();

      if (hungYears.size >= sortedYears.length && !lightsLit && !ctx.prefersReducedMotion()) {
        const starAppear = gsap.fromTo(
          starBtn,
          { opacity: 0, scale: 0.6 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.45,
            delay: baseDelaySec + 0.55,
            ease: 'back.out(1.6)',
            clearProps: 'opacity,scale',
          }
        );
        activeTweens.push(starAppear);
      }
    }

    function hangAllRemaining(): void {
      const pending = sortedYears.filter((item) => !hungYears.has(item.anio));
      pending.forEach((anioData, idx) => {
        const pill = pillByYear.get(anioData.anio) ?? hangAllBtn;
        hangYear(anioData.anio, pill, idx * 0.16);
      });
    }

    function revealClosingAndGift(animate: boolean): void {
      closingCard.hidden = false;
      if (giftBox) {
        giftBox.hidden = false;
      }

      if (!animate) {
        return;
      }

      const targets: HTMLElement[] = giftBox ? [closingCard, giftBox] : [closingCard];
      if (ctx.prefersReducedMotion()) {
        const fade = gsap.fromTo(
          targets,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, stagger: 0.15, clearProps: 'opacity' }
        );
        activeTweens.push(fade);
      } else {
        const rise = gsap.fromTo(
          targets,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.18,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
        activeTweens.push(rise);
      }
    }

    function igniteTree(): void {
      if (lightsLit || isIgniting) {
        return;
      }
      ensureTreeDrawn();
      isIgniting = true;
      flood.ignite(starBtn);
      cleanups.push(launchSparkBurst(starBtn, { count: 34, durationMs: 1200, spread: 1.4 }));
      lightsLit = true;
      persistState();
      inactivity.complete();
      syncPromptAndControls();

      if (ctx.prefersReducedMotion()) {
        lightNodes.forEach((node) => {
          node.dataset.lit = 'true';
        });
        const fadeLights = gsap.fromTo(
          lightNodes,
          { opacity: 0.3 },
          {
            opacity: 1,
            duration: 0.5,
            clearProps: 'opacity',
            onComplete: () => {
              isIgniting = false;
              revealClosingAndGift(true);
              ctx.complete();
            },
          }
        );
        activeTweens.push(fadeLights);
        return;
      }

      // Enciende las luces una por una de abajo hacia arriba durante ~3 segundos
      const stepSec = lightNodes.length > 1 ? 2.75 / (lightNodes.length - 1) : 0;
      const ignitionTl = gsap.timeline({
        onComplete: () => {
          isIgniting = false;
          // 7. Quedan titilando muy lentamente
          lightNodes.forEach((node) => {
            node.dataset.twinkle = 'true';
          });
          // 6. Confeti dorado durante 4 segundos + aparece cierre.mensaje y regalo
          stopConfetti?.();
          stopConfetti = launchGoldenConfetti(4000);
          revealClosingAndGift(true);
          ctx.complete();
        },
      });

      lightNodes.forEach((node, idx) => {
        ignitionTl.call(
          () => {
            node.dataset.lit = 'true';
          },
          [],
          idx * stepSec
        );
        ignitionTl.fromTo(
          node,
          { opacity: 0.5 },
          { opacity: 1, duration: 0.25, ease: 'power1.out', clearProps: 'opacity' },
          idx * stepSec
        );
      });

      activeTweens.push(ignitionTl);
    }

    function openGift(): void {
      if (!giftBox || !giftTrigger || !surpriseEl || giftOpened) {
        return;
      }
      giftOpened = true;
      persistState();

      giftBox.dataset.opened = 'true';
      giftTrigger.disabled = true;
      const labelSpan = giftTrigger.querySelector('span');
      if (labelSpan) {
        labelSpan.textContent = 'Regalo abierto';
      }

      surpriseEl.hidden = false;
      if (ctx.prefersReducedMotion()) {
        const fade = gsap.fromTo(
          surpriseEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, clearProps: 'opacity' }
        );
        activeTweens.push(fade);
      } else {
        cleanups.push(launchSparkBurst(giftTrigger, { count: 22, durationMs: 900, spread: 1.05 }));
        const reveal = gsap.fromTo(
          surpriseEl,
          { opacity: 0, y: 16, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        activeTweens.push(reveal);
      }
    }

    function ensureTreeDrawn(): void {
      drawTrigger?.kill();
      drawTrigger = null;
      const paths = [wirePath, garlandPath, trunkPath];
      for (const p of paths) {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = '0';
      }
    }

    // Dibuja las líneas doradas del árbol con el scroll (de arriba hacia abajo)
    function setupTreeScrollDraw(): void {
      if (section.hidden) {
        return;
      }
      drawTrigger?.kill();
      drawTrigger = null;

      const paths = [wirePath, garlandPath, trunkPath];
      const lengths = paths.map((p) => p.getTotalLength());

      if (ctx.prefersReducedMotion() || lightsLit || hungYears.size > 0) {
        paths.forEach((p, idx) => {
          p.style.strokeDasharray = `${lengths[idx]}`;
          p.style.strokeDashoffset = '0';
        });
        return;
      }

      paths.forEach((p, idx) => {
        p.style.strokeDasharray = `${lengths[idx]}`;
        p.style.strokeDashoffset = `${lengths[idx]}`;
      });

      const drawTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'top 12%',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      drawTl
        .to(wirePath, { strokeDashoffset: 0, ease: 'none', duration: 0.65 }, 0)
        .to(garlandPath, { strokeDashoffset: 0, ease: 'none', duration: 0.25 }, 0.55)
        .to(trunkPath, { strokeDashoffset: 0, ease: 'none', duration: 0.2 }, 0.8);

      drawTrigger = drawTl.scrollTrigger ?? null;
      activeTweens.push(drawTl);
    }

    const handleHangAll = (): void => {
      inactivity.notifyInteraction();
      hangAllRemaining();
    };

    const handleStarClick = (): void => {
      inactivity.notifyInteraction();
      igniteTree();
    };

    const handleGiftClick = (): void => {
      openGift();
    };

    const handleRestart = (): void => {
      clearProgress();
      window.location.href = window.location.pathname;
    };

    hangAllBtn.addEventListener('click', handleHangAll);
    starBtn.addEventListener('click', handleStarClick);
    giftTrigger?.addEventListener('click', handleGiftClick);
    restartBtn.addEventListener('click', handleRestart);

    cleanups.push(() => {
      hangAllBtn.removeEventListener('click', handleHangAll);
      starBtn.removeEventListener('click', handleStarClick);
      giftTrigger?.removeEventListener('click', handleGiftClick);
      restartBtn.removeEventListener('click', handleRestart);
    });

    const inactivity = createInactivitySkip({
      section,
      slot: actionsRow,
      onSkip: () => {
        if (hungYears.size < sortedYears.length) {
          hangAllRemaining();
          inactivity.reset();
        } else if (!lightsLit) {
          igniteTree();
        }
      },
    });
    cleanups.push(() => inactivity.destroy());

    if (lightsLit) {
      inactivity.complete();
    }

    syncPromptAndControls();
    window.requestAnimationFrame(setupTreeScrollDraw);

    revealCallbacks.set(section, () => {
      setupTreeScrollDraw();
      ScrollTrigger.refresh();
    });

    return () => {
      revealCallbacks.delete(section);
      stopConfetti?.();
      drawTrigger?.kill();
      for (const anim of activeTweens) {
        anim.kill();
      }
      for (const fn of cleanups) {
        fn();
      }
    };
  },

  onReveal(section: HTMLElement): void {
    window.requestAnimationFrame(() => {
      revealCallbacks.get(section)?.();
    });
  },
};
