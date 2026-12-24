import type { MusicController } from '../core/audio';

export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type TitleScale = 'display' | 'medium' | 'long';

export interface StoryProgress {
  highestUnlocked: SceneId;
  completedScenes: SceneId[];
}

export interface SceneContext {
  readonly sceneId: SceneId;
  readonly totalScenes: number;
  readonly nextSceneTitle: string | null;
  readonly music: MusicController;
  isCompleted: () => boolean;
  complete: (options?: { delayScrollMs?: number }) => void;
  scrollToNext: () => void;
  prefersReducedMotion: () => boolean;
}

export interface SceneModule {
  readonly id: SceneId;
  readonly slug: string;
  readonly title: string;
  readonly titleScale?: TitleScale;
  mount: (section: HTMLElement, ctx: SceneContext) => void | (() => void);
  onReveal?: (section: HTMLElement) => void;
  onCompletedChange?: (section: HTMLElement, completed: boolean) => void;
}
