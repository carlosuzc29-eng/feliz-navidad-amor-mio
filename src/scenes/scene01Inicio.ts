import gsap from 'gsap';
import { content, obtenerFotoPrincipal } from '../content';
import { createBulb, setBulb } from '../core/bulb';
import { launchSparkBurst } from '../core/confetti';
import { createContinue } from '../core/continueButton';
import { attachFlood } from '../core/flood';
import { createInactivitySkip } from '../core/inactivity';
import { TAMANOS, pintarFoto } from '../core/photo';
import { createBotanicalWatermark } from '../core/watermarks';
import type { SceneContext, SceneModule } from '../types/scene';

const LINE_POSITIONS = [0.15, 0.325, 0.5, 0.675, 0.85];
const LINE_TILT = [-4, 3, -2, 4, -3];

function getNameScaleClass(name: string): string {
  const length = name.trim().length;
  if (length > 18) {
    return 'inicio-name--long';
  }
  return length > 10 ? 'inicio-name--medium' : '';
}

/** Tendedero con la foto principal de cada año: marcos vacíos hasta que se enciende la luz. */
function createPhotoLine(): HTMLElement {
  const line = document.createElement('div');
  line.className = 'inicio-line';
  line.setAttribute('aria-hidden', 'true');
  line.innerHTML =
    '<svg class="inicio-line__cable" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 Q50 200 100 0" /></svg>';

  content.anios.slice(0, LINE_POSITIONS.length).forEach((anio, index) => {
    const foto = obtenerFotoPrincipal(anio);
    if (!foto) {
      return;
    }
    const t = LINE_POSITIONS[index];
    const frame = document.createElement('div');
    frame.className = 'inicio-line__photo';
    frame.style.left = `${t * 100}%`;
    frame.style.setProperty('--sag', String(4 * t * (1 - t)));
    frame.style.setProperty('--tilt', `${LINE_TILT[index]}deg`);
    frame.style.setProperty('--delay', `${450 + index * 90}ms`);

    const img = document.createElement('img');
    pintarFoto(img, foto, TAMANOS.tendedero, { eager: true });
    img.alt = '';
    frame.append(img);
    line.append(frame);
  });
  return line;
}

export const scene01Inicio: SceneModule = {
  id: 1,
  slug: 'inicio',
  title: 'Inicio',
  titleScale: 'display',

  mount(section: HTMLElement, ctx: SceneContext): () => void {
    section.classList.add('scene--inicio');
    let isLit = ctx.isCompleted();
    const flood = attachFlood(section, isLit);
    const activeTweens: gsap.core.Animation[] = [];
    let stopSparks: (() => void) | null = null;

    section.append(
      createBotanicalWatermark('pino', 'botanical-watermark--inicio-left'),
      createBotanicalWatermark('acebo', 'botanical-watermark--inicio-right')
    );

    const stage = document.createElement('div');
    stage.className = 'inicio__stage';

    const bulbButton = document.createElement('button');
    bulbButton.type = 'button';
    bulbButton.className = 'bulb-trigger';
    bulbButton.dataset.inicioBulb = 'true';
    const bulb = createBulb(isLit);
    bulbButton.append(bulb);

    const copy = document.createElement('div');
    copy.className = 'inicio__copy';

    const nameWrapper = document.createElement('div');
    nameWrapper.className = `inicio-name ${getNameScaleClass(content.nombrePareja)}`.trim();

    const heading = document.createElement('h1');
    heading.className = 'inicio-name__outline';
    heading.tabIndex = -1;
    heading.dataset.sceneHeading = 'true';
    heading.textContent = content.nombrePareja;

    const solid = document.createElement('span');
    solid.className = 'inicio-name__solid';
    solid.setAttribute('aria-hidden', 'true');
    solid.textContent = content.nombrePareja;
    nameWrapper.append(heading, solid);

    const message = document.createElement('p');
    message.className = 'scene__message inicio__message';
    message.textContent = content.mensajeInicio;

    const actions = document.createElement('div');
    actions.className = 'inicio__actions';
    const instruction = document.createElement('span');
    instruction.className = 'pill-badge';
    instruction.textContent = 'Toca la luz';
    const next = createContinue(ctx, isLit, 'Empezar nuestra historia');
    actions.append(instruction, next.element);

    copy.append(nameWrapper, message, actions);
    stage.append(bulbButton, copy);
    section.append(stage, createPhotoLine());

    const inactivity = createInactivitySkip({
      section,
      slot: actions,
      onSkip: () => activateLight(),
    });

    function sync(): void {
      instruction.hidden = isLit;
      setBulb(bulb, isLit);
      bulbButton.setAttribute('aria-label', isLit ? 'Luz encendida' : 'Toca la luz para empezar');
    }

    function activateLight(): void {
      ctx.music.startWithFadeIn();
      if (isLit) {
        return;
      }
      isLit = true;
      inactivity.complete();
      flood.ignite(bulb);
      stopSparks?.();
      stopSparks = launchSparkBurst(bulb, { count: 28, durationMs: 1050, spread: 1.25 });
      if (!ctx.prefersReducedMotion()) {
        activeTweens.push(
          gsap.fromTo(
            bulb,
            { scale: 0.9 },
            { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' }
          )
        );
      }
      sync();
      next.show();
    }

    bulbButton.addEventListener('click', activateLight);
    sync();
    if (isLit) {
      inactivity.complete();
    } else if (!ctx.prefersReducedMotion()) {
      // Si la portada de la cuenta regresiva aún se está abriendo, la entrada la espera.
      const introTl = gsap.timeline({ delay: document.querySelector('.gate') ? 0.55 : 0 });
      introTl
        .from(bulbButton, { y: -36, opacity: 0, duration: 0.85, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.05)
        .from(nameWrapper, { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.2)
        .from([message, instruction], { y: 16, opacity: 0, duration: 0.65, stagger: 0.1, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.42);
      activeTweens.push(introTl);
    }

    return () => {
      bulbButton.removeEventListener('click', activateLight);
      stopSparks?.();
      activeTweens.forEach((t) => t.kill());
      inactivity.destroy();
      flood.destroy();
    };
  },
};
