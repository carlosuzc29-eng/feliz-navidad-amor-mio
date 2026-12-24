import gsap from 'gsap';
import type { SceneContext } from '../types/scene';

export interface ContinueHandle {
  readonly element: HTMLElement;
  show: (animate?: boolean) => void;
}

/**
 * Cierre común de cada escena. La persona decide cuándo avanzar:
 * la siguiente escena se desbloquea y se desplaza hacia ella solo al pulsar.
 */
export function createContinue(
  ctx: SceneContext,
  visible: boolean,
  label = 'Continuar'
): ContinueHandle {
  const element = document.createElement('div');
  element.className = 'continue';
  element.hidden = !visible;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-pill btn-pill--primary continue__btn';
  button.dataset.continue = String(ctx.sceneId);
  button.innerHTML = `<span></span><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 V17 M4 11 L10 17 L16 11" /></svg>`;
  (button.firstElementChild as HTMLElement).textContent = label;
  button.addEventListener('click', () => ctx.complete());
  element.append(button);

  return {
    element,
    show(animate = true): void {
      if (!element.hidden) {
        return;
      }
      element.hidden = false;
      if (animate && !ctx.prefersReducedMotion()) {
        gsap.fromTo(
          element,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    },
  };
}
