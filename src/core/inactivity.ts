const DEFAULT_DELAY_MS = 12_000;

export interface InactivitySkipOptions {
  /** Sección observada (el contador corre solo cuando la escena está visible y sin completar). */
  section: HTMLElement;
  /** Contenedor donde insertar el enlace discreto "Seguir". */
  slot: HTMLElement;
  /** Callback ejecutado cuando la persona pulsa "Seguir". */
  onSkip: () => void;
  /** Tiempo de inactividad en milisegundos (por defecto 12 segundos). */
  delayMs?: number;
}

export interface InactivitySkipHandle {
  /** Reinicia el temporizador al detectar interacción. */
  notifyInteraction: () => void;
  /** Mueve el enlace "Seguir" a otro contenedor (por ejemplo, al siguiente año sin encender). */
  moveSlot: (newSlot: HTMLElement) => void;
  /** Reactiva el temporizador para una segunda fase dentro de la misma escena. */
  reset: () => void;
  /** Detiene permanentemente el temporizador y oculta el enlace al completarse la escena. */
  complete: () => void;
  /** Limpia temporizadores y observadores. */
  destroy: () => void;
}

/**
 * Tras 12 segundos sin interacción en una dinámica visible, muestra un enlace discreto "Seguir".
 */
export function createInactivitySkip(options: InactivitySkipOptions): InactivitySkipHandle {
  const { section, slot, onSkip, delayMs = DEFAULT_DELAY_MS } = options;

  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'btn-link inactivity-skip';
  link.textContent = 'Seguir';
  link.hidden = true;
  link.dataset.inactivitySkip = 'true';

  const handleSkipClick = (): void => {
    completed = true;
    clearTimer();
    link.hidden = true;
    onSkip();
  };

  link.addEventListener('click', handleSkipClick);
  slot.append(link);

  let timerId: number | null = null;
  let completed = false;
  let inView = false;

  function clearTimer(): void {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function startTimer(): void {
    clearTimer();
    if (completed || !inView || section.hidden) {
      return;
    }
    timerId = window.setTimeout(() => {
      timerId = null;
      if (!completed && !section.hidden) {
        link.hidden = false;
      }
    }, delayMs);
  }

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        const minVisibleHeight = Math.min(80, Math.max(1, entry.boundingClientRect.height * 0.25));
        inView =
          entry.isIntersecting &&
          !section.hidden &&
          entry.intersectionRect.height >= minVisibleHeight;
        if (inView && !completed && link.hidden) {
          startTimer();
        } else if (!inView) {
          clearTimer();
        }
      },
      { threshold: [0, 0.05, 0.2] }
    );
    observer.observe(section);
  } else {
    inView = !section.hidden;
    startTimer();
  }

  return {
    notifyInteraction(): void {
      if (completed) {
        return;
      }
      if (link.hidden) {
        startTimer();
      }
    },

    moveSlot(newSlot: HTMLElement): void {
      if (link.parentElement !== newSlot) {
        newSlot.append(link);
      }
    },

    reset(): void {
      completed = false;
      link.hidden = true;
      startTimer();
    },

    complete(): void {
      completed = true;
      clearTimer();
      link.hidden = true;
    },

    destroy(): void {
      clearTimer();
      observer?.disconnect();
      link.removeEventListener('click', handleSkipClick);
      link.remove();
    },
  };
}
