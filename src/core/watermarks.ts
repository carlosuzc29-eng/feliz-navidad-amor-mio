export type BotanicalKind = 'pino' | 'acebo' | 'muerdago' | 'huella';

function pine(): string {
  let d = '';
  // Rama central curva con agujas que se acortan hacia la punta.
  for (let i = 0; i < 34; i += 1) {
    const t = i / 33;
    const x = 200 + Math.sin(t * 2.2) * 34;
    const y = 390 - t * 370;
    const len = 118 * (1 - t * 0.78);
    for (const side of [-1, 1]) {
      const tipX = x + side * len;
      const tipY = y - len * 0.62;
      d += `M${x.toFixed(1)} ${y.toFixed(1)} Q${(x + side * len * 0.6).toFixed(1)} ${(y - len * 0.2).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${(x + side * len * 0.45).toFixed(1)} ${(y - len * 0.38).toFixed(1)} ${x.toFixed(1)} ${(y - 5).toFixed(1)}Z`;
    }
  }
  return `<svg viewBox="0 0 400 400" fill="currentColor"><path d="${d}" /></svg>`;
}

/** Hoja de acebo: puntas afiladas unidas por curvas hacia adentro, con el nervio central calado. */
function hollyLeaf(): string {
  const length = 196;
  const spines = 5;
  const edge = (side: number): Array<[number, number]> =>
    Array.from({ length: spines }, (_, i) => {
      const t = (i + 0.7) / (spines + 0.4);
      return [t * length, side * (22 + Math.sin(Math.PI * t) * 46)];
    });
  const points: Array<[number, number]> = [
    ...edge(-1),
    [length + 14, 0],
    ...edge(1).reverse(),
    [0, 0],
  ];
  let d = 'M0 0';
  let previous: [number, number] = [0, 0];
  for (const point of points) {
    const cx = (previous[0] + point[0]) / 2;
    const cy = ((previous[1] + point[1]) / 2) * 0.5;
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${point[0].toFixed(1)} ${point[1].toFixed(1)}`;
    previous = point;
  }
  return `${d}Z M22 -1.6 L176 -0.6 L176 0.6 L22 1.6Z`;
}

function holly(): string {
  const leaf = hollyLeaf();
  const leaves = [
    [-158, 0.94],
    [-28, 1],
    [84, 0.82],
  ]
    .map(
      ([angle, scale]) =>
        `<path fill-rule="evenodd" d="${leaf}" transform="translate(200 170) rotate(${angle}) translate(20 0) scale(${scale})" />`
    )
    .join('');
  return `<svg viewBox="0 0 400 400" fill="currentColor">${leaves}<circle cx="184" cy="160" r="17" /><circle cx="217" cy="164" r="17" /><circle cx="198" cy="192" r="17" /></svg>`;
}

function mistletoe(): string {
  let parts = '<path d="M196 0 H204 V220 H196Z" />';
  const pairs: Array<[number, number]> = [[70, 0.72], [140, 0.9], [212, 1.1]];
  for (const [y, s] of pairs) {
    for (const side of [-1, 1]) {
      parts += `<path d="M0 0 C30 -34 96 -34 132 26 C104 58 34 52 0 0Z" transform="translate(200 ${y}) scale(${side * s} ${s}) rotate(14)" />`;
    }
    parts += `<circle cx="188" cy="${y + 26}" r="11" /><circle cx="213" cy="${y + 30}" r="11" />`;
  }
  return `<svg viewBox="0 0 400 320" fill="currentColor">${parts}</svg>`;
}

function paw(): string {
  return `<svg viewBox="0 0 360 360" fill="currentColor">
    <ellipse cx="110" cy="126" rx="28" ry="38" transform="rotate(-18 110 126)" />
    <ellipse cx="162" cy="86" rx="27" ry="39" transform="rotate(-6 162 86)" />
    <ellipse cx="220" cy="92" rx="27" ry="39" transform="rotate(8 220 92)" />
    <ellipse cx="268" cy="138" rx="28" ry="37" transform="rotate(22 268 138)" />
    <path d="M180 154 C132 154 96 196 102 244 C106 274 134 290 162 282 C173 279 187 279 198 282 C226 290 254 274 258 244 C264 196 228 154 180 154 Z" />
  </svg>`;
}

const DRAW: Record<BotanicalKind, () => string> = {
  pino: pine,
  acebo: holly,
  muerdago: mistletoe,
  huella: paw,
};

/** Silueta botánica plana y decorativa, casi del color del fondo. */
export function createBotanicalWatermark(
  kind: BotanicalKind,
  positionClass: string
): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = `botanical-watermark ${positionClass}`;
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.innerHTML = DRAW[kind]();
  return wrapper;
}
