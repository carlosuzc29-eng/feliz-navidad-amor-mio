import { prefersReducedMotion } from './motion';

export interface FloodHandle {
  /** Enciende la sección: la luz se expande en círculo desde `origin`. */
  ignite: (origin?: HTMLElement | null, instant?: boolean) => void;
  destroy: () => void;
}

/**
 * Gesto central del diseño: cada sección empieza a oscuras y, al completar su dinámica,
 * un círculo plano de color crece desde la luz tocada hasta llenar la sección.
 */
export function attachFlood(section: HTMLElement, lit: boolean): FloodHandle {
  const layer = document.createElement('div');
  layer.className = 'flood';
  layer.setAttribute('aria-hidden', 'true');
  section.classList.add('has-flood');
  section.dataset.lit = String(lit);
  section.prepend(layer);

  let animation: Animation | null = null;

  return {
    ignite(origin, instant = false): void {
      if (section.dataset.lit === 'true') {
        return;
      }
      const box = section.getBoundingClientRect();
      const from = origin?.getBoundingClientRect();
      const x = from ? from.left + from.width / 2 - box.left : box.width / 2;
      const y = from ? from.top + from.height / 2 - box.top : 0;

      section.dataset.lit = 'true';

      if (instant || typeof layer.animate !== 'function') {
        return;
      }
      if (prefersReducedMotion()) {
        animation = layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        return;
      }
      // Basta con cubrir lo que se ve en pantalla; el resto queda encendido al terminar.
      const radius = Math.hypot(box.width, window.innerHeight * 1.4);
      animation = layer.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
        ],
        { duration: 1100, easing: 'cubic-bezier(0.65, 0, 0.25, 1)' }
      );
    },
    destroy(): void {
      animation?.cancel();
      layer.remove();
    },
  };
}
