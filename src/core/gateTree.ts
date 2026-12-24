const SVG_NS = 'http://www.w3.org/2000/svg';
const LIGHTS = 60;
const STAR = { x: 200, y: 46 };
const ROWS = 7;

export interface GateTree {
  readonly element: SVGSVGElement;
  readonly star: SVGGElement;
  /** Enciende las primeras `count` luces. Con `travel`, una chispa baja por el hilo hasta la última. */
  setLit: (count: number, travel?: boolean) => void;
  complete: () => void;
}

/** Un solo hilo que baja de la estrella en zigzag y dibuja la silueta del árbol. */
function threadPath(): string {
  let d = `M ${STAR.x} ${STAR.y}`;
  let side = 1;
  for (let row = 0; row < ROWS; row += 1) {
    const y = 104 + row * 54;
    const half = 34 + row * 21;
    const x = STAR.x + half * side;
    const previousY = row === 0 ? STAR.y : y - 54;
    d += ` Q ${STAR.x + half * side * 0.25} ${previousY + 62} ${x} ${y}`;
    side *= -1;
  }
  return d;
}

export function createGateTree(reduced: boolean): GateTree {
  const element = document.createElementNS(SVG_NS, 'svg');
  element.setAttribute('viewBox', '0 0 400 500');
  element.setAttribute('class', 'gate-tree');
  element.setAttribute('aria-hidden', 'true');
  element.innerHTML = `
    <path class="gate-tree__cable" d="M200 -900 V30" />
    <path class="gate-tree__base" d="M188 452 V484 M212 452 V484 M70 486 H330" />
    <path class="gate-tree__thread" pathLength="1" d="${threadPath()}" />
    <g class="gate-tree__lights"></g>
    <circle class="gate-tree__spark" r="4.5" cx="0" cy="0" />
    <g class="gate-tree__star">
      <path class="gate-tree__rays" d="M200 4 V-8 M166 20 L156 11 M234 20 L244 11 M158 50 H145 M242 50 H255" />
      <path class="gate-tree__star-shape" d="M200 18 L208.5 36.5 L228.500 39 L213.700 52.800 L217.600 72.500 L200 62.700 L182.400 72.500 L186.300 52.800 L171.500 39 L191.500 36.500 Z" />
    </g>`;

  // getPointAtLength necesita el trazo real, sin pathLength normalizado.
  const thread = element.querySelector<SVGPathElement>('.gate-tree__thread')!;
  const ruler = document.createElementNS(SVG_NS, 'path');
  ruler.setAttribute('d', threadPath());
  const total = ruler.getTotalLength();
  const at = (t: number): DOMPoint => ruler.getPointAtLength(total * t);
  const position = (index: number): number => 0.045 + ((index + 0.5) / LIGHTS) * 0.955;

  const group = element.querySelector<SVGGElement>('.gate-tree__lights')!;
  const lights = Array.from({ length: LIGHTS }, (_, index) => {
    const { x, y } = at(position(index));
    const light = document.createElementNS(SVG_NS, 'g');
    light.setAttribute('class', index % 4 === 2 ? 'gate-light gate-light--cream' : 'gate-light');
    light.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    light.style.setProperty('--i', String(index));
    light.innerHTML = '<circle class="gate-light__halo" r="13" /><circle class="gate-light__dot" r="5.4" />';
    group.append(light);
    return light;
  });

  const spark = element.querySelector<SVGCircleElement>('.gate-tree__spark')!;
  const star = element.querySelector<SVGGElement>('.gate-tree__star')!;
  let rafId = 0;
  let current = 0;

  const apply = (count: number): void => {
    lights.forEach((light, index) => {
      light.dataset.on = String(index < count);
    });
  };

  if (!reduced) {
    thread.classList.add('gate-tree__thread--draw');
  }

  return {
    element,
    star,
    setLit(count, travel = false): void {
      const next = Math.max(0, Math.min(LIGHTS, count));
      window.cancelAnimationFrame(rafId);
      spark.style.opacity = '0';
      const single = travel && !reduced && next === current + 1;
      if (!single) {
        // Al empezar o al cambiar de minuto, las luces cambian en cadena.
        group.dataset.cascade = 'true';
        apply(next);
        current = next;
        return;
      }
      delete group.dataset.cascade;
      apply(current);
      current = next;
      const end = position(next - 1);
      const duration = 260 + end * 420;
      const startedAt = performance.now();
      const step = (now: number): void => {
        const t = Math.min(1, (now - startedAt) / duration);
        const point = at(end * (1 - (1 - t) ** 2));
        spark.style.opacity = t < 1 ? '1' : '0';
        spark.setAttribute('transform', `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          apply(next);
        }
      };
      rafId = window.requestAnimationFrame(step);
    },
    complete(): void {
      window.cancelAnimationFrame(rafId);
      spark.style.opacity = '0';
      delete group.dataset.cascade;
      current = LIGHTS;
      apply(LIGHTS);
      element.dataset.complete = 'true';
    },
  };
}
