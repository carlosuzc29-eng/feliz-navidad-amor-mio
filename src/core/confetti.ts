import { prefersReducedMotion } from './motion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  width: number;
  height: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'rect' | 'diamond' | 'paw' | 'star' | 'dot';
}

function readCssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') {
    return fallback;
  }
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function drawPaw(ctx: CanvasRenderingContext2D, size: number): void {
  const r = size * 0.5;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.25, r * 0.52, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  const toes: Array<[number, number, number]> = [
    [-r * 0.56, -r * 0.22, -0.3],
    [-r * 0.2, -r * 0.52, -0.1],
    [r * 0.2, -r * 0.52, 0.1],
    [r * 0.56, -r * 0.22, 0.3],
  ];
  for (const [tx, ty, angle] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, r * 0.19, r * 0.26, angle, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStar(ctx: CanvasRenderingContext2D, size: number): void {
  const r = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
}

function launchParticles(options: {
  durationMs: number;
  colors: readonly string[];
  mode: 'confetti' | 'paw';
  densityScale?: number;
}): () => void {
  if (prefersReducedMotion()) {
    return () => undefined;
  }

  const { durationMs, colors, mode, densityScale = 1 } = options;

  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => undefined;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = window.innerWidth;
  let height = window.innerHeight;

  function resize(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  const baseCount = width < 640 ? 48 : 84;
  const count = Math.max(20, Math.round(baseCount * densityScale));

  const pieces: Particle[] = Array.from({ length: count }, (_, idx) => {
    const spread = ((idx + 0.5) / count) * width;
    const jitter = ((idx * 37) % 41) - 20;
    const isPaw = mode === 'paw';
    const shape: Particle['shape'] = isPaw
      ? 'paw'
      : idx % 4 === 0
        ? 'star'
        : idx % 3 === 0
          ? 'diamond'
          : 'rect';
    return {
      x: Math.max(12, Math.min(width - 12, spread + jitter)),
      y: -20 - ((idx * 53) % Math.round(height * 0.45)),
      vx: (((idx * 29) % 21) - 10) * 0.08,
      vy: (isPaw ? 1.8 : 1.6) + ((idx * 17) % 15) * 0.14,
      gravity: 0,
      drag: 1,
      width: isPaw ? 16 + (idx % 9) : shape === 'star' ? 11 + (idx % 6) : 6 + (idx % 5),
      height: isPaw ? 16 + (idx % 9) : 10 + (idx % 6),
      rotation: isPaw ? (((idx % 7) - 3) * 0.14) : (idx * 0.7) % (Math.PI * 2),
      vRot: ((idx % 2 === 0 ? 1 : -1) * (2 + (idx % 4))) * (isPaw ? 0.008 : 0.015),
      color: colors[idx % colors.length],
      shape,
    };
  });

  const startTime = performance.now();
  let rafId = 0;
  let stopped = false;

  function cleanup(): void {
    if (stopped) {
      return;
    }
    stopped = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('resize', resize);
    canvas.remove();
  }

  function tick(now: number): void {
    if (stopped || !ctx) {
      return;
    }

    const elapsed = now - startTime;
    if (elapsed >= durationMs) {
      cleanup();
      return;
    }

    const fadeStart = durationMs * 0.72;
    const globalAlpha =
      elapsed > fadeStart ? Math.max(0, 1 - (elapsed - fadeStart) / (durationMs - fadeStart)) : 1;

    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = globalAlpha;

    for (const p of pieces) {
      p.x += p.vx + Math.sin(elapsed * 0.002 + p.rotation) * 0.35;
      p.y += p.vy;
      p.rotation += p.vRot;

      if (p.y > height + 24 && elapsed < durationMs * 0.65) {
        p.y = -22;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'paw') {
        drawPaw(ctx, p.width);
      } else if (p.shape === 'star') {
        drawStar(ctx, p.width);
      } else if (p.shape === 'diamond') {
        const hw = p.width * 0.6;
        const hh = p.height * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -hh);
        ctx.lineTo(hw, 0);
        ctx.lineTo(0, hh);
        ctx.lineTo(-hw, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
      }

      ctx.restore();
    }

    rafId = window.requestAnimationFrame(tick);
  }

  rafId = window.requestAnimationFrame(tick);
  return cleanup;
}

/**
 * Estallido radial de chispas doradas y estrellitas desde un elemento (bombillo, sello, regalo, estrella).
 * Respeta prefers-reduced-motion.
 */
export function launchSparkBurst(
  origin: HTMLElement | null | undefined,
  options?: { count?: number; durationMs?: number; spread?: number; mode?: 'spark' | 'paw' }
): () => void {
  if (prefersReducedMotion()) {
    return () => undefined;
  }

  const count = options?.count ?? 22;
  const durationMs = options?.durationMs ?? 950;
  const spread = options?.spread ?? 1;
  const mode = options?.mode ?? 'spark';

  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => undefined;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rect = origin?.getBoundingClientRect();
  const ox = rect ? rect.left + rect.width / 2 : width / 2;
  const oy = rect ? rect.top + rect.height / 2 : height * 0.4;

  const gold = readCssVar('--color-gold', '#F6C667');
  const cream = readCssVar('--color-cream', '#FFF4E0');
  const colors = [gold, gold, cream];

  const pieces: Particle[] = Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 + ((idx % 3) - 1) * 0.12;
    const speed = (2.6 + (idx % 5) * 1.15) * spread;
    const shape: Particle['shape'] =
      mode === 'paw' ? 'paw' : idx % 3 === 0 ? 'star' : idx % 2 === 0 ? 'dot' : 'diamond';
    return {
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      gravity: 0.08,
      drag: 0.955,
      width: mode === 'paw' ? 12 + (idx % 6) : shape === 'star' ? 9 + (idx % 5) : 5 + (idx % 4),
      height: 5 + (idx % 4),
      rotation: angle,
      vRot: (idx % 2 === 0 ? 1 : -1) * 0.06,
      color: colors[idx % colors.length],
      shape,
    };
  });

  const startTime = performance.now();
  let rafId = 0;
  let stopped = false;

  function cleanup(): void {
    if (stopped) return;
    stopped = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    canvas.remove();
  }

  function tick(now: number): void {
    if (stopped || !ctx) return;
    const elapsed = now - startTime;
    if (elapsed >= durationMs) {
      cleanup();
      return;
    }

    const progress = elapsed / durationMs;
    const alpha = Math.max(0, 1 - progress * progress);

    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = alpha;

    for (const p of pieces) {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      const scale = 1 - progress * 0.35;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(scale, scale);
      ctx.fillStyle = p.color;

      if (p.shape === 'paw') {
        drawPaw(ctx, p.width);
      } else if (p.shape === 'star') {
        drawStar(ctx, p.width);
      } else if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(0, 0, p.width * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const hw = p.width * 0.45;
        const hh = p.width * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, -hh);
        ctx.lineTo(hw, 0);
        ctx.lineTo(0, hh);
        ctx.lineTo(-hw, 0);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    rafId = window.requestAnimationFrame(tick);
  }

  rafId = window.requestAnimationFrame(tick);
  return cleanup;
}

/**
 * Lanza confeti navideño (dorado, crema, verde y rojo claro) con estrellitas durante 4.2 segundos.
 * Con prefers-reduced-motion se omite completamente.
 */
export function launchGoldenConfetti(durationMs = 4200): () => void {
  const colors = [
    readCssVar('--color-gold', '#F6C667'),
    readCssVar('--color-cream', '#FFF4E0'),
    readCssVar('--color-tree-green', '#1F6B4A'),
    readCssVar('--color-confetti-red', '#D9485A'),
  ];
  return launchParticles({ durationMs, colors, mode: 'confetti' });
}

/**
 * Lanza una lluvia corta de huellitas en dorado y crema.
 * Con prefers-reduced-motion se omite completamente.
 */
export function launchPawRain(durationMs = 2800): () => void {
  const colors = [
    readCssVar('--color-gold', '#F6C667'),
    readCssVar('--color-cream', '#FFF4E0'),
  ];
  return launchParticles({ durationMs, colors, mode: 'paw', densityScale: 0.65 });
}
