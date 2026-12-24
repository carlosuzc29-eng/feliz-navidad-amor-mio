import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '../content';
import type { SceneContext, SceneId, SceneModule, StoryProgress } from '../types/scene';
import { mountChristmasAtmosphere } from './atmosphere';
import { MusicController } from './audio';
import { prefersReducedMotion, scrollToScene } from './motion';
import { precargarEscena } from './photo';
import { attachReveals, pauseOffscreen } from './reveal';
import { loadProgress, saveProgress } from './storage';
import { StoryNav } from './storyNav';

gsap.registerPlugin(ScrollTrigger);

function getDevTargetScene(): SceneId | null {
  if (!import.meta.env.DEV) {
    return null;
  }

  const raw = new URLSearchParams(window.location.search).get('escena');
  if (!raw || !/^[1-8]$/.test(raw)) {
    return null;
  }

  return Number(raw) as SceneId;
}

export class StoryController {
  private readonly root: HTMLElement;
  private readonly announcer: HTMLElement | null;
  private readonly scenes: readonly SceneModule[];
  private readonly sections = new Map<SceneId, HTMLElement>();
  private readonly cleanups: Array<() => void> = [];
  private readonly music: MusicController;
  private nav: StoryNav | null = null;
  private progress: StoryProgress;

  constructor(root: HTMLElement, scenes: readonly SceneModule[], announcer: HTMLElement | null) {
    this.root = root;
    this.scenes = scenes;
    this.announcer = announcer;
    this.progress = loadProgress();
    this.music = new MusicController(content.musica);
  }

  public init(): void {
    const devScene = getDevTargetScene();

    if (devScene !== null && devScene > this.progress.highestUnlocked) {
      this.progress = {
        ...this.progress,
        highestUnlocked: devScene,
      };
    }

    const alreadyStarted =
      this.progress.highestUnlocked > 1 || this.progress.completedScenes.includes(1);
    this.music.armResumeIfAlreadyStarted(alreadyStarted);

    this.root.textContent = '';

    for (let index = 0; index < this.scenes.length; index += 1) {
      const scene = this.scenes[index];
      const nextScene = this.scenes[index + 1] ?? null;
      const section = document.createElement('section');

      section.id = `escena-${scene.id}-${scene.slug}`;
      section.className = 'scene';
      section.dataset.scene = String(scene.id);
      section.hidden = scene.id > this.progress.highestUnlocked;

      const ctx: SceneContext = {
        sceneId: scene.id,
        totalScenes: this.scenes.length,
        nextSceneTitle: nextScene ? nextScene.title : null,
        music: this.music,
        isCompleted: () => this.progress.completedScenes.includes(scene.id),
        complete: (options) => this.completeScene(scene.id, options),
        scrollToNext: () => {
          if (nextScene) {
            this.focusAndScrollTo(nextScene.id, false);
          }
        },
        prefersReducedMotion,
      };

      const cleanup = scene.mount(section, ctx);
      if (typeof cleanup === 'function') {
        this.cleanups.push(cleanup);
      }

      if (this.progress.completedScenes.includes(scene.id)) {
        section.dataset.completed = 'true';
        scene.onCompletedChange?.(section, true);
      }

      this.sections.set(scene.id, section);
      this.root.append(section);
    }

    this.nav = new StoryNav(this.scenes, this.sections, (id) => this.focusAndScrollTo(id, false));
    this.nav.sync(this.progress);
    this.cleanups.push(
      mountChristmasAtmosphere(),
      attachReveals(this.root),
      pauseOffscreen(this.root)
    );
    this.prefetchAfter(this.progress.highestUnlocked);

    ScrollTrigger.refresh();

    const resumeAt =
      devScene ?? (this.progress.highestUnlocked > 1 ? this.progress.highestUnlocked : null);
    if (resumeAt !== null) {
      this.resume(resumeAt);
    }
  }

  /**
   * Vuelve a la última escena al recargar. Se repite cuando terminan de cargar la página y
   * las fuentes (cambian el alto y ScrollTrigger se recalcula), salvo que la persona ya se haya movido.
   */
  private resume(sceneId: SceneId): void {
    window.history.scrollRestoration = 'manual';
    let touched = false;
    const stop = (): void => {
      touched = true;
    };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    events.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));

    const go = (): void => {
      if (!touched) {
        this.focusAndScrollTo(sceneId, true);
      }
    };
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', () => resolve(), { once: true });
      }
    });

    window.requestAnimationFrame(go);
    void Promise.all([loaded, document.fonts.ready]).then(() => {
      window.setTimeout(() => {
        ScrollTrigger.refresh();
        go();
        events.forEach((name) => window.removeEventListener(name, stop));
      }, 250);
    });
  }

  public completeScene(sceneId: SceneId, options?: { delayScrollMs?: number }): void {
    const scene = this.scenes.find((item) => item.id === sceneId);
    const currentSection = this.sections.get(sceneId);
    if (!scene || !currentSection) {
      return;
    }

    const alreadyCompleted = this.progress.completedScenes.includes(sceneId);
    const completedScenes = alreadyCompleted
      ? this.progress.completedScenes
      : ([...this.progress.completedScenes, sceneId] as SceneId[]);

    const nextId = sceneId < this.scenes.length ? ((sceneId + 1) as SceneId) : null;
    const highestUnlocked =
      nextId !== null && nextId > this.progress.highestUnlocked
        ? nextId
        : this.progress.highestUnlocked;

    this.progress = {
      highestUnlocked,
      completedScenes,
    };

    saveProgress(this.progress);
    this.nav?.sync(this.progress);

    currentSection.dataset.completed = 'true';
    scene.onCompletedChange?.(currentSection, true);

    if (nextId === null) {
      this.announce('Has completado todas las escenas.');
      return;
    }

    const nextSection = this.sections.get(nextId);
    const nextScene = this.scenes.find((item) => item.id === nextId);
    if (!nextSection || !nextScene) {
      return;
    }

    const wasHidden = nextSection.hidden;
    if (wasHidden) {
      nextSection.hidden = false;
      nextScene.onReveal?.(nextSection);

      if (!prefersReducedMotion()) {
        gsap.fromTo(
          nextSection,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }

    this.prefetchAfter(nextId);
    ScrollTrigger.refresh();
    this.announce(`Escena ${nextScene.id} disponible: ${nextScene.title}.`);

    const delayMs = prefersReducedMotion() ? 0 : (options?.delayScrollMs ?? 0);
    if (delayMs > 0) {
      window.setTimeout(() => {
        this.focusAndScrollTo(nextId, false);
      }, delayMs);
    } else {
      this.focusAndScrollTo(nextId, false);
    }
  }

  /** Adelanta las primeras fotos de la escena que viene, mientras se disfruta la actual. */
  private prefetchAfter(sceneId: SceneId): void {
    const upcoming = this.sections.get((sceneId + 1) as SceneId);
    if (upcoming) {
      precargarEscena(upcoming);
    }
  }

  private focusAndScrollTo(sceneId: SceneId, instant: boolean): void {
    const section = this.sections.get(sceneId);
    if (!section || section.hidden) {
      return;
    }

    scrollToScene(section, instant);

    const heading = section.querySelector<HTMLElement>('[data-scene-heading]');
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  }

  private announce(message: string): void {
    if (!this.announcer) {
      return;
    }
    this.announcer.textContent = '';
    window.setTimeout(() => {
      if (this.announcer) {
        this.announcer.textContent = message;
      }
    }, 30);
  }

  public destroy(): void {
    for (const cleanup of this.cleanups) {
      cleanup();
    }
    this.cleanups.length = 0;
    this.nav?.destroy();
    this.music.destroy();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }
}
