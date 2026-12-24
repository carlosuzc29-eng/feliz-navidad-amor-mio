/**
 * Bombillo navideño artesanal:
 * - Apagado: contorno dorado con filamento visible y destello sutil de vidrio.
 * - Encendido: halo cálido radial, vidrio dorado luminoso, núcleo crema incandescente y rayos vivos.
 */
export function createBulb(on: boolean, className = ''): HTMLSpanElement {
  const el = document.createElement('span');
  el.className = `bulb ${className}`.trim();
  el.dataset.on = String(on);
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 112 112" focusable="false">
    <circle class="bulb__halo" cx="56" cy="51" r="40" />
    <rect class="bulb__cap" x="45" y="2" width="22" height="16" rx="3" />
    <path class="bulb__thread" d="M45 7.5 H67 M45 12.5 H67" />
    <path class="bulb__glass" d="M47 18 C47 27 33 33 33 51 C33 66 43 76 56 76 C69 76 79 66 79 51 C79 33 65 27 65 18 Z" />
    <circle class="bulb__core" cx="56" cy="50" r="13" />
    <path class="bulb__filament" d="M51 24 L53 45 C54 41 58 41 59 45 L61 24" />
    <path class="bulb__glint" d="M42 40 C39 45 39 53 42 58" />
    <g class="bulb__rays">
      <path d="M56 86 V104 M21 51 H5 M91 51 H107 M31 75 L19 87 M81 75 L93 87 M29 29 L17 19 M83 29 L95 19" />
      <circle class="bulb__spark" cx="56" cy="108" r="2" />
      <circle class="bulb__spark" cx="15" cy="91" r="1.8" />
      <circle class="bulb__spark" cx="97" cy="91" r="1.8" />
    </g>
  </svg>`;
  return el;
}

export function setBulb(el: HTMLElement, on: boolean): void {
  el.dataset.on = String(on);
}
