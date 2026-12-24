import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

export interface GarlandHandle {
  refresh: () => void;
  destroy: () => void;
}

const HEIGHT = 128;

/**
 * Guirnalda navideña de luces cálidas que cuelga del borde superior de cada sección.
 * Sus bombillos alternan destellos dorados y crema, encendiéndose uno a uno al hacer scroll
 * y titilando suavemente cuando están encendidos.
 */
export function attachGarland(host: HTMLElement): GarlandHandle {
  const layer = document.createElement('div');
  layer.className = 'garland';
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);

  let trigger: ScrollTrigger | null = null;
  let bulbs: SVGGElement[] = [];
  let lastWidth = 0;
  let rafId = 0;

  function light(progress: number): void {
    const count = Math.round(progress * bulbs.length);
    bulbs.forEach((bulb, index) => {
      bulb.dataset.on = String(index < count);
    });
  }

  function draw(): void {
    const width = layer.clientWidth;
    if (width <= 0 || width === lastWidth) {
      return;
    }
    lastWidth = width;

    const swags = Math.max(2, Math.round(width / 360));
    const span = width / swags;
    const perSwag = width < 700 ? 5 : 7;
    let cable = 'M 0 14';
    let marks = '';
    let globalIdx = 0;

    for (let s = 0; s < swags; s += 1) {
      const x0 = s * span;
      const drop = s % 2 === 0 ? 112 : 80;
      cable += ` Q ${x0 + span / 2} ${14 + drop} ${x0 + span} 14`;
      for (let b = 0; b < perSwag; b += 1) {
        const t = (b + 0.5) / perSwag;
        const x = x0 + span * t;
        const y = 14 + 2 * t * (1 - t) * drop;
        const angle = (0.5 - t) * -28;
        const tone = globalIdx % 3 === 1 ? 'cream' : 'gold';
        const dur = (3.0 + (globalIdx % 5) * 0.48).toFixed(2);
        const delay = ((globalIdx * 0.37) % 2.8).toFixed(2);
        marks += `<g class="garland__bulb garland__bulb--${tone}" style="--g-dur:${dur}s;--g-delay:${delay}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})"><circle class="garland__halo" cx="0" cy="15" r="13" /><rect class="garland__cap" x="-3" y="-1" width="6" height="6" rx="1.2" /><path class="garland__glass" d="M-3 5 C-3 9 -7 11 -7 16 C-7 21 -4 25 0 25 C4 25 7 21 7 16 C7 11 3 9 3 5 Z" /><circle class="garland__dot" cx="-2" cy="14" r="1.4" /></g>`;
        globalIdx += 1;
      }
    }

    layer.innerHTML = `<svg width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" focusable="false"><path class="garland__cable" d="${cable}" />${marks}</svg>`;
    bulbs = Array.from(layer.querySelectorAll<SVGGElement>('.garland__bulb'));

    trigger?.kill();
    trigger = null;
    if (prefersReducedMotion()) {
      light(1);
      return;
    }
    // La guirnalda se mece con la velocidad del scroll y vuelve sola a su lugar.
    const svg = layer.firstElementChild as SVGSVGElement;
    gsap.set(svg, { transformOrigin: '50% 0%' });
    const sway = gsap.quickTo(svg, 'skewX', { duration: 1.1, ease: 'elastic.out(1, 0.45)' });
    const settle = gsap.delayedCall(0.12, () => sway(0)).pause();
    trigger = ScrollTrigger.create({
      trigger: host,
      start: 'top 85%',
      end: 'top 15%',
      onUpdate: (self) => {
        light(self.progress);
        sway(gsap.utils.clamp(-9, 9, self.getVelocity() / -260));
        settle.restart(true);
      },
      onRefresh: (self) => light(self.progress),
    });
  }

  function schedule(): void {
    window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(layer);

  return {
    refresh: schedule,
    destroy(): void {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      trigger?.kill();
      layer.remove();
    },
  };
}
