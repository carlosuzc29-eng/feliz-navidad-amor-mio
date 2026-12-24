import { prefersReducedMotion } from './motion';

interface AmbientParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  twinkleSpeed: number;
  kind: 'mote' | 'snow' | 'star';
  color: string;
}

function readCssVar(name: string, fallback: string): string {
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Capa ambiental sutil: motas de luz dorada, destellos diminutos y copos crema flotando
 * suavemente durante toda la historia. Se desactiva con prefers-reduced-motion y al ocultar la pestaña.
 */
export function mountChristmasAtmosphere(host: HTMLElement = document.body): () => void {
  if (prefersReducedMotion()) {
    return () => undefined;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'atmosphere-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => undefined;
  }

  const gold = readCssVar('--color-gold', '#F6C667');
  const cream = readCssVar('--color-cream', '#FFF4E0');

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

  const count = width < 640 ? 22 : 38;
  const particles: AmbientParticle[] = Array.from({ length: count }, (_, i) => {
    const kind: AmbientParticle['kind'] =
      i % 5 === 0 ? 'star' : i % 2 === 0 ? 'mote' : 'snow';
    return {
      x: ((i * 97) % 1000) / 1000 * width,
      y: ((i * 173) % 1000) / 1000 * height,
      r: kind === 'star' ? 2.6 + (i % 3) * 0.7 : kind === 'mote' ? 1.8 + (i % 3) * 0.8 : 1.5 + (i % 3) * 0.55,
      vy: kind === 'mote' ? -(0.14 + (i % 5) * 0.04) : 0.22 + (i % 6) * 0.06,
      vx: (((i % 7) - 3) * 0.05),
      phase: i * 0.9,
      twinkleSpeed: 0.0012 + (i % 5) * 0.00035,
      kind,
      color: kind === 'snow' ? cream : gold,
    };
  });

  let rafId = 0;
  let running = true;
  let lastTime = performance.now();

  function drawFourPointStar(x: number, y: number, r: number): void {
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  function tick(now: number): void {
    if (!running || !ctx) {
      return;
    }

    const dt = Math.min(40, now - lastTime) / 16.67;
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += (p.vx + Math.sin(now * 0.0006 + p.phase) * 0.18) * dt;
      p.y += p.vy * dt;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = ((p.x + width * 0.37) % width + width) % width;
      } else if (p.y > height + 12) {
        p.y = -12;
        p.x = ((p.x + width * 0.29) % width + width) % width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      const pulse = 0.5 + 0.5 * Math.sin(now * p.twinkleSpeed + p.phase);
      const baseAlpha = p.kind === 'star' ? 0.18 + pulse * 0.42 : p.kind === 'mote' ? 0.12 + pulse * 0.28 : 0.1 + pulse * 0.22;

      ctx.globalAlpha = baseAlpha;
      ctx.fillStyle = p.color;

      if (p.kind === 'star') {
        drawFourPointStar(p.x, p.y, p.r * (0.8 + pulse * 0.45));
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  const handleVisibility = (): void => {
    if (document.hidden) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (running && !rafId) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', handleVisibility);
  rafId = window.requestAnimationFrame(tick);

  return () => {
    running = false;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    canvas.remove();
  };
}
