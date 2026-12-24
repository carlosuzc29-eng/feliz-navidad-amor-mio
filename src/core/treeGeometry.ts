import { obtenerFotoPrincipal, type AnioHistoria, type FotoRecuerdo } from '../content';

export const TREE_VIEWBOX_WIDTH = 360;
export const TREE_VIEWBOX_HEIGHT = 440;

export interface TreePoint {
  x: number;
  y: number;
}

export interface OrnamentSlot {
  x: number;
  y: number;
  /** Diámetro en unidades del viewBox (360×440). */
  size: number;
}

export interface TreeOrnament {
  id: string;
  anioData: AnioHistoria;
  foto: FotoRecuerdo;
  isPrincipal: boolean;
  slot: OrnamentSlot;
}

/**
 * Coordenadas deterministas (ordenadas de abajo hacia arriba) para 1 a 12 adornos.
 * Garantizan:
 * - El año más antiguo queda abajo y el más reciente arriba.
 * - Cero solapamiento entre adornos (distancia mínima entre centros > diámetro + 14u).
 * - Ningún adorno cubre la estrella (centro en 180, 44; borde inferior en y = 66).
 */
const LAYOUT_PRESETS: Record<number, { size: number; points: TreePoint[] }> = {
  1: {
    size: 74,
    points: [{ x: 180, y: 242 }],
  },
  2: {
    size: 64,
    points: [
      { x: 144, y: 316 },
      { x: 212, y: 196 },
    ],
  },
  3: {
    size: 60,
    points: [
      { x: 122, y: 340 },
      { x: 238, y: 318 },
      { x: 180, y: 188 },
    ],
  },
  4: {
    size: 56,
    points: [
      { x: 118, y: 346 },
      { x: 242, y: 334 },
      { x: 146, y: 240 },
      { x: 196, y: 152 },
    ],
  },
  5: {
    size: 54,
    points: [
      { x: 112, y: 348 },
      { x: 248, y: 348 },
      { x: 138, y: 262 },
      { x: 222, y: 242 },
      { x: 180, y: 148 },
    ],
  },
  6: {
    size: 52,
    points: [
      { x: 96, y: 350 },
      { x: 180, y: 350 },
      { x: 264, y: 350 },
      { x: 136, y: 256 },
      { x: 224, y: 256 },
      { x: 180, y: 154 },
    ],
  },
  7: {
    size: 50,
    points: [
      { x: 96, y: 352 },
      { x: 180, y: 352 },
      { x: 264, y: 352 },
      { x: 130, y: 272 },
      { x: 230, y: 272 },
      { x: 180, y: 196 },
      { x: 180, y: 122 },
    ],
  },
  8: {
    size: 50,
    points: [
      { x: 96, y: 352 },
      { x: 180, y: 352 },
      { x: 264, y: 352 },
      { x: 128, y: 276 },
      { x: 232, y: 276 },
      { x: 146, y: 202 },
      { x: 214, y: 202 },
      { x: 180, y: 124 },
    ],
  },
  9: {
    size: 48,
    points: [
      { x: 96, y: 352 },
      { x: 180, y: 352 },
      { x: 264, y: 352 },
      { x: 108, y: 282 },
      { x: 180, y: 282 },
      { x: 252, y: 282 },
      { x: 144, y: 208 },
      { x: 216, y: 208 },
      { x: 180, y: 126 },
    ],
  },
  10: {
    size: 48,
    points: [
      { x: 78, y: 354 },
      { x: 146, y: 354 },
      { x: 214, y: 354 },
      { x: 282, y: 354 },
      { x: 108, y: 284 },
      { x: 180, y: 284 },
      { x: 252, y: 284 },
      { x: 144, y: 208 },
      { x: 216, y: 208 },
      { x: 180, y: 128 },
    ],
  },
  11: {
    size: 46,
    points: [
      { x: 78, y: 354 },
      { x: 146, y: 354 },
      { x: 214, y: 354 },
      { x: 282, y: 354 },
      { x: 106, y: 288 },
      { x: 180, y: 288 },
      { x: 254, y: 288 },
      { x: 118, y: 218 },
      { x: 180, y: 218 },
      { x: 242, y: 218 },
      { x: 180, y: 136 },
    ],
  },
  12: {
    size: 46,
    points: [
      { x: 76, y: 356 },
      { x: 145, y: 356 },
      { x: 215, y: 356 },
      { x: 284, y: 356 },
      { x: 104, y: 294 },
      { x: 180, y: 294 },
      { x: 256, y: 294 },
      { x: 136, y: 232 },
      { x: 224, y: 232 },
      { x: 148, y: 172 },
      { x: 212, y: 172 },
      { x: 180, y: 112 },
    ],
  },
};

/**
 * 20 puntos de luces sobre las guirnaldas del árbol, ordenados estrictamente
 * de abajo hacia arriba para el encendido secuencial de 3 segundos.
 */
export const TREE_LIGHTS_BOTTOM_TO_TOP: readonly TreePoint[] = [
  { x: 54, y: 378 },
  { x: 118, y: 374 },
  { x: 182, y: 376 },
  { x: 246, y: 374 },
  { x: 306, y: 378 },
  { x: 74, y: 322 },
  { x: 146, y: 318 },
  { x: 216, y: 318 },
  { x: 286, y: 322 },
  { x: 96, y: 264 },
  { x: 162, y: 258 },
  { x: 228, y: 260 },
  { x: 268, y: 264 },
  { x: 118, y: 206 },
  { x: 180, y: 202 },
  { x: 242, y: 206 },
  { x: 138, y: 152 },
  { x: 222, y: 152 },
  { x: 156, y: 104 },
  { x: 204, y: 104 },
];

interface Tier {
  top: number;
  bottom: number;
  halfTop: number;
  halfBottom: number;
  scallops: number;
}

/** Pisos del follaje, de abajo hacia arriba: cada uno monta sobre el anterior. */
const TIERS: readonly Tier[] = [
  { top: 236, bottom: 392, halfTop: 48, halfBottom: 160, scallops: 7 },
  { top: 166, bottom: 306, halfTop: 32, halfBottom: 126, scallops: 6 },
  { top: 104, bottom: 226, halfTop: 18, halfBottom: 94, scallops: 5 },
  { top: 46, bottom: 156, halfTop: 0, halfBottom: 66, scallops: 4 },
];

function scallopEdge(tier: Tier): string {
  const step = (tier.halfBottom * 2) / tier.scallops;
  let d = '';
  for (let i = 0; i < tier.scallops; i += 1) {
    const x = 180 + tier.halfBottom - step * i;
    d += ` Q ${(x - step / 2).toFixed(1)} ${tier.bottom + 22} ${(x - step).toFixed(1)} ${tier.bottom}`;
  }
  return d;
}

export const TREE_TIER_PATHS: readonly string[] = TIERS.map(
  (t) =>
    `M ${180 - t.halfTop} ${t.top} L ${180 + t.halfTop} ${t.top} Q ${180 + t.halfBottom * 0.62} ${t.bottom - 34} ${180 + t.halfBottom} ${t.bottom}${scallopEdge(t)} Q ${180 - t.halfBottom * 0.62} ${t.bottom - 34} ${180 - t.halfTop} ${t.top} Z`
);

/** Borde ondulado de cada piso. */
export const TREE_GARLAND_PATH = TIERS.slice()
  .reverse()
  .map((t) => `M ${180 + t.halfBottom} ${t.bottom}${scallopEdge(t)}`)
  .join(' ');

/**
 * El hilo de luz: entra por el centro superior y baja en zigzag
 * pasando exactamente por cada una de las luces.
 */
function buildWirePath(): string {
  const rows: TreePoint[][] = [];
  for (const point of TREE_LIGHTS_BOTTOM_TO_TOP) {
    const row = rows[rows.length - 1];
    if (row && Math.abs(row[0].y - point.y) < 20) {
      row.push(point);
    } else {
      rows.push([point]);
    }
  }
  rows.reverse();

  let d = 'M 180 0 L 180 46';
  let previous: TreePoint = { x: 180, y: 46 };
  rows.forEach((row, rowIndex) => {
    const ordered = rowIndex % 2 === 0 ? row : row.slice().reverse();
    ordered.forEach((point, index) => {
      const midX = (previous.x + point.x) / 2;
      const midY = (previous.y + point.y) / 2;
      d +=
        index === 0
          ? ` Q ${previous.x} ${point.y - 8} ${point.x} ${point.y}`
          : ` Q ${midX} ${midY + 20} ${point.x} ${point.y}`;
      previous = point;
    });
  });
  return d;
}

export const TREE_WIRE_PATH = buildWirePath();

/** Tronco geométrico minimalista y línea base del árbol. */
export const TREE_TRUNK_PATH = 'M 166 402 L 166 432 M 194 402 L 194 432 M 20 432 L 340 432';

export function getSlotsForCount(count: number): OrnamentSlot[] {
  if (count <= 0) {
    return [];
  }

  const preset = LAYOUT_PRESETS[Math.min(12, count)];
  if (count <= 12 && preset) {
    return preset.points.map((point) => ({
      x: point.x,
      y: point.y,
      size: preset.size,
    }));
  }

  // Respaldo determinista si hubiera más de 12 años en content.ts
  const slots: OrnamentSlot[] = [];
  const rows = Math.ceil(Math.sqrt(count * 1.8));
  let remaining = count;
  for (let row = 0; row < rows && remaining > 0; row += 1) {
    const t = rows > 1 ? row / (rows - 1) : 0.5;
    const y = 356 - t * 240;
    const maxInRow = Math.max(1, Math.round(4 - t * 3));
    const inRow = Math.min(remaining, maxInRow);
    const halfSpan = ((y - 74) / (386 - 74)) * 116;

    for (let i = 0; i < inRow; i += 1) {
      const frac = inRow === 1 ? 0.5 : i / (inRow - 1);
      const x = 180 - halfSpan + frac * halfSpan * 2;
      slots.push({ x: Math.round(x), y: Math.round(y), size: 46 });
    }
    remaining -= inRow;
  }
  return slots;
}

/**
 * Construye la lista determinista de adornos del árbol:
 * - Siempre incluye la foto principal de cada año (de más antiguo abajo a más reciente arriba).
 * - Si hay pocos años y queda espacio holgado (≤ 5 años), añade fotos secundarias sin superar 8 adornos.
 */
export function buildTreeOrnaments(anios: readonly AnioHistoria[]): TreeOrnament[] {
  if (anios.length === 0) {
    return [];
  }

  const sortedYears = anios.slice().sort((a, b) => a.anio - b.anio);

  interface DraftItem {
    anioData: AnioHistoria;
    foto: FotoRecuerdo;
    isPrincipal: boolean;
    orderInYear: number;
  }

  const drafts: DraftItem[] = [];

  for (const anioData of sortedYears) {
    const principal = obtenerFotoPrincipal(anioData);
    if (principal) {
      drafts.push({
        anioData,
        foto: principal,
        isPrincipal: true,
        orderInYear: 0,
      });
    }
  }

  // Si queda espacio en el árbol (p. ej. 1 a 5 años), añadimos fotos extra de esos mismos años.
  const targetWithExtras = sortedYears.length <= 5 ? Math.min(8, sortedYears.length * 2 + 1) : sortedYears.length;
  if (drafts.length < targetWithExtras) {
    const extrasByYear = sortedYears.map((anioData) => {
      const principal = obtenerFotoPrincipal(anioData);
      return {
        anioData,
        extras: anioData.fotos.filter((foto) => foto !== principal),
      };
    });

    let round = 0;
    let added = true;
    while (drafts.length < targetWithExtras && added) {
      added = false;
      for (const entry of extrasByYear) {
        if (drafts.length >= targetWithExtras) {
          break;
        }
        const foto = entry.extras[round];
        if (foto) {
          drafts.push({
            anioData: entry.anioData,
            foto,
            isPrincipal: false,
            orderInYear: round + 1,
          });
          added = true;
        }
      }
      round += 1;
    }
  }

  // Orden cronológico: años más antiguos abajo, más recientes arriba.
  drafts.sort((a, b) => {
    if (a.anioData.anio !== b.anioData.anio) {
      return a.anioData.anio - b.anioData.anio;
    }
    return a.orderInYear - b.orderInYear;
  });

  const slots = getSlotsForCount(drafts.length);

  return drafts.map((item, idx) => ({
    id: `${item.anioData.anio}-${item.orderInYear}`,
    anioData: item.anioData,
    foto: item.foto,
    isPrincipal: item.isPrincipal,
    slot: slots[idx] ?? { x: 180, y: 240, size: 46 },
  }));
}
