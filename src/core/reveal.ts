import { prefersReducedMotion } from './motion';

const STAGGER_MS = 90;
const MAX_WAIT_MS = 700;

const TITLES = '.scene__title';
const WORDS = '.anio__message, .comienzo__story-text, .timba__text, .quiz__question';
const PHOTOS = '.anio-photo';
const DROPS = '.gift';
const RISES =
  '.anio__title, .comienzo__story-title, .comienzo-photo, .anio-reel__bar, .quiz__option, .timba__subtitle, .anos-intro__summary, .scene--razones .scene__header > .scene__message, .timba__paw-actions';

/** Separa un título en letras, agrupadas por palabra para que los saltos de línea no cambien. */
function splitLetters(el: HTMLElement): void {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let index = 0;
  for (const part of text.split(/(\s+)/)) {
    if (!part.trim()) {
      el.append(part);
      continue;
    }
    const word = document.createElement('span');
    word.className = 'rv-word';
    word.setAttribute('aria-hidden', 'true');
    for (const char of part) {
      const letter = document.createElement('span');
      letter.className = 'rv-letter';
      letter.style.setProperty('--i', String(index));
      letter.textContent = char;
      word.append(letter);
      index += 1;
    }
    el.append(word);
  }
}

/**
 * Convierte un texto ya maquetado en renglones, para encenderlos uno tras otro.
 * Devuelve cuántos son; al terminar la animación se restaura el texto original.
 */
function splitLines(el: HTMLElement): { count: number; restore: () => void } {
  const text = el.textContent ?? '';
  const restore = (): void => {
    el.textContent = text;
  };
  el.textContent = '';
  const words: HTMLSpanElement[] = [];
  for (const part of text.split(/(\s+)/)) {
    if (!part.trim()) {
      el.append(part);
      continue;
    }
    const word = document.createElement('span');
    word.textContent = part;
    el.append(word);
    words.push(word);
  }

  const lineHeight = Number.parseFloat(window.getComputedStyle(el).lineHeight) || 27;
  const lines: Array<{ top: number; words: string[] }> = [];
  for (const word of words) {
    const top = word.offsetTop;
    const current = lines[lines.length - 1];
    if (current && Math.abs(current.top - top) < lineHeight / 2) {
      current.words.push(word.textContent ?? '');
    } else {
      lines.push({ top, words: [word.textContent ?? ''] });
    }
  }

  el.replaceChildren(
    ...lines.map((line, index) => {
      const span = document.createElement('span');
      span.className = 'rv-line';
      span.style.setProperty('--i', String(index));
      const gap = index > 0 ? line.top - lines[index - 1].top - lineHeight : 0;
      if (gap > lineHeight / 2) {
        span.style.marginBlockStart = `${gap}px`;
      }
      span.textContent = `${line.words.join(' ')} `;
      return span;
    })
  );
  return { count: lines.length, restore };
}

/** Espera a que la foto esté lista, pero nunca más de lo razonable: detrás está la vista borrosa. */
function whenPainted(el: HTMLElement): Promise<void> {
  const img = el.querySelector('img');
  if (!img || (img.complete && img.naturalWidth > 0)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.setTimeout(resolve, MAX_WAIT_MS);
    img.addEventListener('load', () => resolve(), { once: true });
  });
}

/**
 * Entradas al hacer scroll. Cada elemento se anima una sola vez, cuando de verdad se ve,
 * con animaciones CSS de transform, opacity y clip-path.
 */
export function attachReveals(root: HTMLElement): () => void {
  if (prefersReducedMotion() || typeof IntersectionObserver !== 'function') {
    return () => undefined;
  }

  const prepare = (selector: string, kind: string, setup?: (el: HTMLElement) => void): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>(selector)).map((el) => {
      setup?.(el);
      el.classList.add('rv', `rv--${kind}`);
      return el;
    });

  const targets = [
    ...prepare(TITLES, 'title', splitLetters),
    ...prepare(WORDS, 'words'),
    ...prepare(PHOTOS, 'photo'),
    ...prepare(DROPS, 'drop'),
    ...prepare(RISES, 'rise'),
  ];

  const reveal = async (el: HTMLElement, order: number): Promise<void> => {
    if (el.classList.contains('rv--photo')) {
      await whenPainted(el);
    }
    const delay = Math.min(order, 6) * STAGGER_MS;
    el.style.setProperty('--rv-delay', `${delay}ms`);
    const lines = el.classList.contains('rv--words') ? splitLines(el) : null;
    el.classList.add('is-in');
    const pieces = lines ? lines.count * 3 : el.querySelectorAll('.rv-letter').length;
    window.setTimeout(() => {
      lines?.restore();
      el.classList.remove('rv', 'rv--title', 'rv--words', 'rv--photo', 'rv--drop', 'rv--rise', 'is-in');
      el.style.removeProperty('--rv-delay');
    }, delay + 1500 + pieces * 42);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, order) => {
          observer.unobserve(entry.target);
          void reveal(entry.target as HTMLElement, order);
        });
    },
    { rootMargin: '0px 0px -9% 0px' }
  );
  targets.forEach((el) => observer.observe(el));

  return () => observer.disconnect();
}

/** Pausa los titileos infinitos de lo que no se ve: menos trabajo mientras se hace scroll. */
export function pauseOffscreen(root: HTMLElement): () => void {
  if (typeof IntersectionObserver !== 'function') {
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        (entry.target as HTMLElement).toggleAttribute('data-lejos', !entry.isIntersecting);
      }
    },
    { rootMargin: '120px 0px' }
  );
  root
    .querySelectorAll('.garland, .bulb, .bulb-trigger, .arbol-canvas')
    .forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
