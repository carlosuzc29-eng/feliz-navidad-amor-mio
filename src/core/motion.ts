import gsap from 'gsap';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let scrollTween: gsap.core.Tween | null = null;

function cancelScroll(): void {
  scrollTween?.kill();
  scrollTween = null;
}

// Si la persona toma el control, el desplazamiento automático se detiene al instante.
for (const eventName of ['wheel', 'touchstart', 'keydown'] as const) {
  window.addEventListener(eventName, cancelScroll, { passive: true });
}

/**
 * Desplaza hasta una escena y la deja justo debajo de la barra del hilo.
 * Recalcula el destino en cada cuadro: el scroll nativo suave se cancelaba cuando
 * ScrollTrigger.refresh() o una foto recién cargada cambiaban el alto de la página.
 */
export function scrollToScene(element: HTMLElement, instant = false): void {
  cancelScroll();
  const nav = document.querySelector<HTMLElement>('.story-nav[data-visible="true"]');
  const offset = nav?.offsetHeight ?? 0;
  const target = (): number =>
    Math.max(0, element.getBoundingClientRect().top + window.scrollY - offset);

  if (instant || prefersReducedMotion()) {
    window.scrollTo(0, target());
    return;
  }

  const start = window.scrollY;
  const state = { t: 0 };
  scrollTween = gsap.to(state, {
    t: 1,
    duration: 1.1,
    ease: 'power3.inOut',
    onUpdate: () => window.scrollTo(0, start + (target() - start) * state.t),
    onComplete: () => {
      scrollTween = null;
    },
  });
}
