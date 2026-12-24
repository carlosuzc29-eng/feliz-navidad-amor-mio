import type { SceneId, StoryProgress } from '../types/scene';

const STORAGE_KEY = 'el-hilo-de-luz:progreso:v1';
const LIT_YEARS_KEY = 'el-hilo-de-luz:anios-encendidos:v1';
const TREE_STATE_KEY = 'el-hilo-de-luz:arbol:v1';
const REASONS_KEY = 'el-hilo-de-luz:razones-abiertas:v1';
const TIMBA_KEY = 'el-hilo-de-luz:timba:v1';
const LETTER_KEY = 'el-hilo-de-luz:carta-abierta:v1';
const TOTAL_SCENES = 8;

export interface TreeSavedState {
  hungYears: number[];
  lightsLit: boolean;
  giftOpened: boolean;
}

const DEFAULT_PROGRESS: StoryProgress = {
  highestUnlocked: 1,
  completedScenes: [],
};

function isValidSceneId(value: unknown): value is SceneId {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= TOTAL_SCENES;
}

/** Migra un progreso antiguo de 7 escenas (sin Timba) al orden actual de 8 escenas. */
function migrateLegacySceneId(id: number): SceneId {
  if (id === 6) return 7;
  if (id === 7) return 8;
  return (Math.max(1, Math.min(TOTAL_SCENES, id))) as SceneId;
}

export function loadProgress(): StoryProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, completedScenes: [] };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PROGRESS, completedScenes: [] };
    }

    const record = parsed as Record<string, unknown>;
    const isLegacy7 = record.totalScenes !== TOTAL_SCENES;

    let highestUnlocked: SceneId = isValidSceneId(record.highestUnlocked)
      ? record.highestUnlocked
      : 1;

    let completedScenes: SceneId[] = Array.isArray(record.completedScenes)
      ? Array.from(new Set(record.completedScenes.filter(isValidSceneId))).sort((a, b) => a - b)
      : [];

    if (isLegacy7) {
      highestUnlocked = migrateLegacySceneId(highestUnlocked);
      completedScenes = Array.from(
        new Set(completedScenes.map((id) => migrateLegacySceneId(id)))
      ).sort((a, b) => a - b);
    }

    return {
      highestUnlocked,
      completedScenes,
    };
  } catch {
    return { ...DEFAULT_PROGRESS, completedScenes: [] };
  }
}

export function saveProgress(progress: StoryProgress): void {
  try {
    const payload = {
      totalScenes: TOTAL_SCENES,
      highestUnlocked: progress.highestUnlocked,
      completedScenes: Array.from(new Set(progress.completedScenes)).sort((a, b) => a - b),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LIT_YEARS_KEY);
    window.localStorage.removeItem(TREE_STATE_KEY);
    window.localStorage.removeItem(REASONS_KEY);
    window.localStorage.removeItem(TIMBA_KEY);
    window.localStorage.removeItem(LETTER_KEY);
    window.localStorage.removeItem('el-hilo-de-luz:audio:v1');
  } catch {
    // Sin acción si localStorage no está disponible.
  }
}

export function loadTreeState(): TreeSavedState {
  try {
    const raw = window.localStorage.getItem(TREE_STATE_KEY);
    if (!raw) {
      return { hungYears: [], lightsLit: false, giftOpened: false };
    }
    const parsed = JSON.parse(raw) as Partial<TreeSavedState>;
    const hungYears = Array.isArray(parsed.hungYears)
      ? Array.from(
          new Set(
            parsed.hungYears.filter(
              (item): item is number => typeof item === 'number' && Number.isInteger(item)
            )
          )
        )
      : [];
    return {
      hungYears,
      lightsLit: Boolean(parsed.lightsLit),
      giftOpened: Boolean(parsed.giftOpened),
    };
  } catch {
    return { hungYears: [], lightsLit: false, giftOpened: false };
  }
}

export function saveTreeState(state: TreeSavedState): void {
  try {
    const payload: TreeSavedState = {
      hungYears: Array.from(new Set(state.hungYears)).filter((item) => Number.isInteger(item)),
      lightsLit: Boolean(state.lightsLit),
      giftOpened: Boolean(state.giftOpened),
    };
    window.localStorage.setItem(TREE_STATE_KEY, JSON.stringify(payload));
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}

export function loadLitYears(): number[] {
  try {
    const raw = window.localStorage.getItem(LIT_YEARS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return Array.from(
      new Set(parsed.filter((item): item is number => typeof item === 'number' && Number.isInteger(item)))
    );
  } catch {
    return [];
  }
}

export function saveLitYears(years: Iterable<number>): void {
  try {
    const list = Array.from(new Set(years)).filter((item) => Number.isInteger(item));
    window.localStorage.setItem(LIT_YEARS_KEY, JSON.stringify(list));
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}

export function loadOpenedReasons(): number[] {
  try {
    const raw = window.localStorage.getItem(REASONS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return Array.from(
      new Set(
        parsed.filter(
          (item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 0 && item < 5
        )
      )
    );
  } catch {
    return [];
  }
}

export function saveOpenedReasons(indices: Iterable<number>): void {
  try {
    const list = Array.from(new Set(indices)).filter((n) => Number.isInteger(n) && n >= 0 && n < 5);
    window.localStorage.setItem(REASONS_KEY, JSON.stringify(list));
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}

export function loadTimbaPetted(): boolean {
  try {
    return window.localStorage.getItem(TIMBA_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveTimbaPetted(petted: boolean): void {
  try {
    window.localStorage.setItem(TIMBA_KEY, petted ? 'true' : 'false');
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}

export function loadLetterOpened(): boolean {
  try {
    return window.localStorage.getItem(LETTER_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveLetterOpened(opened: boolean): void {
  try {
    window.localStorage.setItem(LETTER_KEY, opened ? 'true' : 'false');
  } catch {
    // Silencioso en navegación privada o almacenamiento restringido.
  }
}
