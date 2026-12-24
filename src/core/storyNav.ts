import type { SceneId, SceneModule, StoryProgress } from '../types/scene';

/**
 * El hilo de luz siempre visible: un bombillo por escena.
 * Muestra el avance y permite volver a cualquier escena ya desbloqueada.
 */
export class StoryNav {
  private readonly nav: HTMLElement;
  private readonly buttons = new Map<SceneId, HTMLButtonElement>();
  private readonly sections: Map<SceneId, HTMLElement>;
  private readonly spark = document.createElement('span');
  private rafId = 0;

  constructor(
    scenes: readonly SceneModule[],
    sections: Map<SceneId, HTMLElement>,
    onSelect: (id: SceneId) => void
  ) {
    this.sections = sections;
    this.nav = document.createElement('nav');
    this.nav.className = 'story-nav';
    this.nav.setAttribute('aria-label', 'Escenas de la historia');

    const list = document.createElement('ol');
    list.className = 'story-nav__list';

    for (const scene of scenes) {
      const item = document.createElement('li');
      item.className = 'story-nav__item';
      // Tramo de cable que cae entre un bombillo y el siguiente.
      item.innerHTML =
        '<svg class="story-nav__cable" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3 Q50 21 100 3" /></svg>';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'story-nav__btn';
      button.innerHTML =
        '<svg viewBox="0 0 16 24" width="16" height="24" aria-hidden="true"><rect x="5.5" y="1" width="5" height="5" rx="1" /><path d="M5.5 6 C5.5 9 2 10 2 15 C2 19 4.7 22 8 22 C11.3 22 14 19 14 15 C14 10 10.5 9 10.5 6 Z" /></svg><span class="story-nav__label"></span>';
      (button.lastElementChild as HTMLElement).textContent = scene.title;
      button.addEventListener('click', () => onSelect(scene.id));

      item.append(button);
      list.append(item);
      this.buttons.set(scene.id, button);
    }

    this.spark.className = 'story-nav__spark';
    this.spark.setAttribute('aria-hidden', 'true');
    this.nav.append(list, this.spark);
    document.body.prepend(this.nav);
    window.addEventListener('scroll', this.schedule, { passive: true });
    window.addEventListener('resize', this.schedule);
  }

  public sync(progress: StoryProgress): void {
    this.nav.dataset.visible = String(progress.highestUnlocked > 1);
    for (const [id, button] of this.buttons) {
      const unlocked = id <= progress.highestUnlocked;
      button.disabled = !unlocked;
      button.dataset.done = String(progress.completedScenes.includes(id));
    }
    this.schedule();
  }

  private readonly schedule = (): void => {
    if (this.rafId) {
      return;
    }
    this.rafId = window.requestAnimationFrame(() => {
      this.rafId = 0;
      const middle = window.innerHeight * 0.45;
      let sparkFrom: HTMLButtonElement | undefined;
      let sparkProgress = 0;
      for (const [id, section] of this.sections) {
        const rect = section.getBoundingClientRect();
        const isCurrent = !section.hidden && rect.top <= middle && rect.bottom > middle;
        const button = this.buttons.get(id);
        if (isCurrent) {
          button?.setAttribute('aria-current', 'step');
          sparkFrom = button;
          sparkProgress = (middle - rect.top) / Math.max(1, rect.height);
        } else {
          button?.removeAttribute('aria-current');
        }
      }
      this.moveSpark(sparkFrom, sparkProgress);
    });
  };

  /** Viaja por el cable entre el bombillo actual y el siguiente, siguiendo su curva. */
  private moveSpark(from: HTMLButtonElement | undefined, progress: number): void {
    if (!from) {
      return;
    }
    const next = from.closest('li')?.nextElementSibling?.querySelector('button');
    const a = from.getBoundingClientRect();
    const x0 = a.left + a.width / 2;
    const b = next?.getBoundingClientRect();
    const x = b ? x0 + (b.left + b.width / 2 - x0) * progress : x0;
    const t = b ? progress : 0;
    // Misma curva del cable: Q de (0,3) a (100,3) con control en y = 21, a partir de los 6px.
    const y = 6 + 3 * (1 - t) ** 2 + 42 * t * (1 - t) + 3 * t * t;
    this.spark.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  public destroy(): void {
    window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('scroll', this.schedule);
    window.removeEventListener('resize', this.schedule);
    this.nav.remove();
  }
}
