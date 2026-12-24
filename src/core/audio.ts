import gsap from 'gsap';

const AUDIO_PREFS_KEY = 'el-hilo-de-luz:audio:v1';
const TARGET_VOLUME = 0.55;
const FADE_DURATION_SEC = 2.2;

interface AudioPrefs {
  started: boolean;
  muted: boolean;
}

function loadAudioPrefs(): AudioPrefs {
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) {
      return { started: false, muted: false };
    }
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      started: Boolean(parsed.started),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { started: false, muted: false };
  }
}

function saveAudioPrefs(prefs: AudioPrefs): void {
  try {
    window.localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Silencioso si localStorage no está disponible.
  }
}

function resolverRutaAudio(ruta: string): string {
  const limpia = ruta.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${limpia}`;
}

function createSpeakerSvg(muted: boolean): string {
  if (muted) {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>`;
  }

  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>`;
}

export class MusicController {
  private readonly enabled: boolean;
  private readonly audio: HTMLAudioElement | null = null;
  private readonly button: HTMLButtonElement | null = null;
  private prefs: AudioPrefs;
  private fadeTween: gsap.core.Tween | null = null;
  private isPlaying = false;
  private resumeArmed = false;

  constructor(musicPath?: string) {
    const trimmed = musicPath?.trim() ?? '';
    this.enabled = trimmed.length > 0;
    this.prefs = loadAudioPrefs();

    if (!this.enabled) {
      return;
    }

    const audio = new Audio(resolverRutaAudio(trimmed));
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.muted = this.prefs.muted;
    audio.addEventListener('error', () => {
      // Si el archivo no existe o no puede reproducirse, fallamos en silencio sin romper la web.
      this.isPlaying = false;
      this.disarmResume();
      if (this.button) {
        this.button.hidden = true;
      }
    });
    this.audio = audio;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'audio-toggle';
    button.dataset.audioToggle = 'true';
    button.addEventListener('click', this.handleToggleClick);
    document.body.append(button);
    this.button = button;

    this.syncButtonUI();
  }

  public hasMusic(): boolean {
    return this.enabled;
  }

  public isMuted(): boolean {
    return this.prefs.muted;
  }

  /** Inicia la música con volumen gradual (llamado desde un gesto del usuario). */
  public startWithFadeIn(): void {
    if (!this.enabled || !this.audio) {
      return;
    }

    this.prefs = { ...this.prefs, started: true };
    saveAudioPrefs(this.prefs);
    this.disarmResume();

    this.audio.muted = this.prefs.muted;

    if (this.prefs.muted) {
      this.syncButtonUI();
      return;
    }

    if (this.isPlaying && !this.audio.paused) {
      return;
    }

    this.fadeTween?.kill();
    this.audio.volume = 0;

    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.rampVolume(TARGET_VOLUME);
          this.syncButtonUI();
        })
        .catch(() => {
          // Si el navegador aún bloquea autoplay, reintentamos en el próximo gesto.
          this.isPlaying = false;
          this.armResumeOnNextGesture();
        });
    } else {
      this.isPlaying = true;
      this.rampVolume(TARGET_VOLUME);
      this.syncButtonUI();
    }
  }

  /**
   * Al recargar la página cuando la historia ya empezó, prepara la reanudación
   * automática de la música en el siguiente toque, clic o pulsación de tecla.
   */
  public armResumeIfAlreadyStarted(storyAlreadyStarted: boolean): void {
    if (!this.enabled || !this.audio) {
      return;
    }

    if (storyAlreadyStarted && !this.prefs.started) {
      this.prefs = { ...this.prefs, started: true };
      saveAudioPrefs(this.prefs);
    }

    if (this.prefs.started && !this.prefs.muted) {
      this.armResumeOnNextGesture();
    }
  }

  private armResumeOnNextGesture(): void {
    if (this.resumeArmed || !this.enabled) {
      return;
    }
    this.resumeArmed = true;
    window.addEventListener('pointerup', this.handleResumeGesture, { capture: true });
    window.addEventListener('touchend', this.handleResumeGesture, { capture: true, passive: true });
    window.addEventListener('click', this.handleResumeGesture, { capture: true });
    window.addEventListener('keydown', this.handleResumeGesture, { capture: true });
  }

  private disarmResume(): void {
    if (!this.resumeArmed) {
      return;
    }
    this.resumeArmed = false;
    window.removeEventListener('pointerup', this.handleResumeGesture, { capture: true });
    window.removeEventListener('touchend', this.handleResumeGesture, { capture: true });
    window.removeEventListener('click', this.handleResumeGesture, { capture: true });
    window.removeEventListener('keydown', this.handleResumeGesture, { capture: true });
  }

  private readonly handleResumeGesture = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-audio-toggle]')) {
      return;
    }
    this.disarmResume();
    if (!this.prefs.muted) {
      this.startWithFadeIn();
    }
  };

  private readonly handleToggleClick = (): void => {
    if (!this.enabled || !this.audio) {
      return;
    }

    const nextMuted = !this.prefs.muted;
    this.prefs = { ...this.prefs, muted: nextMuted };
    saveAudioPrefs(this.prefs);
    this.audio.muted = nextMuted;

    if (nextMuted) {
      this.fadeTween?.kill();
      this.disarmResume();
      this.audio.pause();
      this.isPlaying = false;
    } else if (this.prefs.started) {
      this.startWithFadeIn();
    }

    this.syncButtonUI();
  };

  private rampVolume(target: number): void {
    if (!this.audio) {
      return;
    }
    this.fadeTween?.kill();
    const proxy = { volume: this.audio.volume };
    this.fadeTween = gsap.to(proxy, {
      volume: target,
      duration: FADE_DURATION_SEC,
      ease: 'power1.out',
      onUpdate: () => {
        if (this.audio) {
          this.audio.volume = Math.max(0, Math.min(1, proxy.volume));
        }
      },
    });
  }

  private syncButtonUI(): void {
    if (!this.button) {
      return;
    }

    const muted = this.prefs.muted;
    this.button.innerHTML = createSpeakerSvg(muted);
    this.button.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
    this.button.dataset.muted = String(muted);
  }

  public destroy(): void {
    this.disarmResume();
    this.fadeTween?.kill();
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }
    if (this.button) {
      this.button.removeEventListener('click', this.handleToggleClick);
      this.button.remove();
    }
  }
}
