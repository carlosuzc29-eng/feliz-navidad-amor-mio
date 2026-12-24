import { navidad } from '../navidad';
import { mountChristmasAtmosphere } from './atmosphere';
import { ahora, ajustarReloj } from './clock';
import { launchSparkBurst } from './confetti';
import { createGateTree } from './gateTree';
import { prefersReducedMotion } from './motion';

type App = typeof import('../app');

const SEEN_KEY = 'el-hilo-de-luz:navidad:v1';
const FINAL_SECONDS = 10;
const LOADING_MIN_MS = 1300;
const LOADING_MAX_MS = 7000;
const EASE = 'cubic-bezier(0.65, 0, 0.25, 1)';

const wait = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));
const pad = (value: number): string => String(value).padStart(2, '0');

function hasSeenArrival(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function markArrivalSeen(): void {
  try {
    window.localStorage.setItem(SEEN_KEY, 'true');
  } catch {
    // Sin almacenamiento, la llegada simplemente se vuelve a mostrar.
  }
}

/** Dígito que rueda: el anterior sube y el nuevo entra desde abajo. */
function createDigit(reduced: boolean): { element: HTMLElement; set: (value: string) => void } {
  const element = document.createElement('span');
  element.className = 'gate-digit';
  let current: HTMLElement | null = null;
  return {
    element,
    set(value): void {
      if (current?.textContent === value) {
        return;
      }
      const incoming = document.createElement('span');
      incoming.textContent = value;
      element.append(incoming);
      const outgoing = current;
      current = incoming;
      if (!outgoing) {
        return;
      }
      if (reduced) {
        outgoing.remove();
        return;
      }
      const timing: KeyframeAnimationOptions = { duration: 520, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' };
      incoming.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], timing);
      const exit = outgoing.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], timing);
      exit.onfinish = () => outgoing.remove();
    },
  };
}

function text(tag: string, className: string, value: string): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = value;
  return el;
}

/**
 * Portada de la historia. Antes de Navidad muestra la cuenta regresiva y va descargando todo;
 * a la hora exacta enciende el árbol y abre la historia. Después de Navidad es solo una carga breve.
 */
export async function abrirPortada(loadApp: () => Promise<App>): Promise<void> {
  const reduced = prefersReducedMotion();
  const preview = new URLSearchParams(window.location.search).get('navidad');
  const previewSeconds = preview && /^\d{1,6}$/.test(preview) ? Number(preview) : null;

  const gate = document.createElement('div');
  gate.className = 'gate';
  gate.dataset.fase = 'carga';

  const tree = createGateTree(reduced);
  const treeBox = document.createElement('div');
  treeBox.className = 'gate__tree';
  treeBox.append(tree.element);

  const panel = document.createElement('div');
  panel.className = 'gate__panel';
  const loading = text('p', 'gate__loading', navidad.cargando);
  loading.setAttribute('role', 'status');
  panel.append(loading);
  gate.append(treeBox, panel);
  document.body.append(gate);
  document.documentElement.classList.add('gate-open');
  const stopSnow = mountChristmasAtmosphere(gate);

  let appPromise: Promise<App> | null = null;
  const getApp = (): Promise<App> => {
    // Si la conexión falla, el siguiente intento vuelve a pedirla.
    appPromise ??= loadApp().catch((error: unknown) => {
      appPromise = null;
      throw error;
    });
    return appPromise;
  };
  const getAppWithRetry = async (): Promise<App> => {
    for (;;) {
      try {
        return await getApp();
      } catch {
        await wait(2000);
      }
    }
  };

  const open = async (app: App, celebrate: boolean): Promise<void> => {
    app.iniciarHistoria();
    // Dos cuadros para que la historia ya esté pintada detrás.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    document.documentElement.classList.remove('gate-open');
    gate.style.pointerEvents = 'none';
    if (celebrate) {
      app.celebrar(4600);
    }
    const x = window.innerWidth / 2;
    const y = window.innerHeight * 0.16;
    const radius = Math.hypot(window.innerWidth, window.innerHeight);
    const exit = reduced
      ? gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      : gate.animate(
          [
            { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
            { clipPath: `circle(0px at ${x}px ${y}px)` },
          ],
          { duration: 1150, easing: EASE, fill: 'forwards' }
        );
    await Promise.race([exit.finished, wait(1600)]);
    stopSnow();
    gate.remove();
  };

  /** El momento: la estrella se enciende, su luz dorada lo llena todo y se abre la historia. */
  const arrive = async (): Promise<void> => {
    gate.dataset.fase = 'llegada';
    tree.complete();
    launchSparkBurst(treeBox.querySelector<HTMLElement>('.gate-tree__star'), {
      count: 44,
      durationMs: 1400,
      spread: 1.9,
    });
    const ready = getAppWithRetry();
    await wait(reduced ? 600 : 1500);

    const star = tree.star.getBoundingClientRect();
    const x = star.left + star.width / 2;
    const y = star.top + star.height / 2;
    const light = document.createElement('div');
    light.className = 'gate__light';
    light.setAttribute('role', 'status');
    light.append(
      text('p', 'gate__arrival', navidad.llegada),
      text('p', 'gate__arrival-text', navidad.llegadaMensaje)
    );
    gate.append(light);
    if (!reduced) {
      const radius = Math.hypot(window.innerWidth, window.innerHeight);
      light.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
        ],
        { duration: 1100, easing: EASE }
      );
    }
    markArrivalSeen();
    const [app] = await Promise.all([ready, wait(3900)]);
    await open(app, true);
  };

  /** Ya es Navidad: las luces se encienden según avanza la descarga. */
  const loadAndOpen = async (): Promise<void> => {
    const startedAt = performance.now();
    tree.setLit(8);
    const app = await getAppWithRetry();
    tree.setLit(20);
    await Promise.race([
      Promise.all([
        app.precargarInicio((value) => tree.setLit(20 + Math.round(value * 40))),
        document.fonts.ready,
      ]),
      wait(LOADING_MAX_MS),
    ]);
    await wait(Math.max(0, LOADING_MIN_MS - (performance.now() - startedAt)));
    tree.complete();
    await wait(reduced ? 0 : 450);
    await open(app, false);
  };

  if (preview !== 'ya' && previewSeconds === null) {
    await ajustarReloj();
  }
  const target =
    previewSeconds !== null ? ahora() + previewSeconds * 1000 : Date.parse(navidad.fecha);

  if (preview === 'ya' || ahora() >= target) {
    if (preview === 'ya' || hasSeenArrival()) {
      await loadAndOpen();
    } else {
      await document.fonts.ready;
      await arrive();
    }
    return;
  }

  // Cuenta regresiva
  const clock = document.createElement('div');
  clock.className = 'gate__clock';
  clock.setAttribute('role', 'timer');
  const units = (['días', 'horas', 'minutos', 'segundos'] as const).map((label) => {
    const unit = document.createElement('div');
    unit.className = 'gate__unit';
    unit.setAttribute('aria-hidden', 'true');
    const digits = [createDigit(reduced), createDigit(reduced)];
    const number = document.createElement('span');
    number.className = 'gate__number';
    number.append(...digits.map((digit) => digit.element));
    const caption = text('span', 'gate__label', label);
    unit.append(number, caption);
    clock.append(unit);
    return {
      unit,
      set(value: number): void {
        const [tens, ones] = pad(Math.min(99, value));
        digits[0].set(tens);
        digits[1].set(ones);
        const singular = label === 'días' ? 'día' : label.slice(0, -1);
        caption.textContent = value === 1 ? singular : label;
      },
    };
  });
  const last = text('p', 'gate__last', '');
  last.setAttribute('aria-hidden', 'true');
  const stage = document.createElement('div');
  stage.className = 'gate__stage';
  stage.append(clock, last);
  panel.replaceChildren(
    text('h1', 'gate__title', navidad.titulo),
    text('p', 'gate__message', navidad.mensaje),
    stage,
    text('p', 'gate__note', navidad.nota)
  );
  gate.dataset.fase = 'espera';

  // Mientras espera, deja lista la historia para que abra al instante.
  window.setTimeout(() => {
    void getAppWithRetry().then((app) => app.precargarInicio(() => undefined));
  }, 1800);

  await new Promise<void>((resolve) => {
    let timer = 0;
    let firstTick = true;
    let announced = -1;

    const tick = (): void => {
      window.clearTimeout(timer);
      const remainingMs = target - ahora();
      if (remainingMs <= 0) {
        document.removeEventListener('visibilitychange', tick);
        resolve();
        return;
      }
      const seconds = Math.ceil(remainingMs / 1000);
      const days = Math.floor(seconds / 86400);
      units[0].unit.hidden = days === 0;
      clock.dataset.dias = String(days > 0);
      units[0].set(days);
      units[1].set(Math.floor(seconds / 3600) % 24);
      units[2].set(Math.floor(seconds / 60) % 60);
      units[3].set(seconds % 60);

      // Una luz por segundo: el árbol se completa cada minuto, y la última vez es Navidad.
      const elapsedInMinute = (60 - (seconds % 60)) % 60;
      tree.setLit(elapsedInMinute, !firstTick);

      const minutes = Math.ceil(seconds / 60);
      if (minutes !== announced) {
        announced = minutes;
        const hours = Math.floor(minutes / 60);
        clock.setAttribute('aria-label', `Faltan ${hours} horas y ${minutes % 60} minutos para Navidad`);
      }

      if (seconds <= FINAL_SECONDS) {
        gate.dataset.fase = 'final';
        last.textContent = String(seconds);
        if (!reduced) {
          last.animate(
            [
              { opacity: 0, transform: 'scale(1.5)' },
              { opacity: 1, transform: 'scale(1)', offset: 0.35 },
              { opacity: 1, transform: 'scale(0.96)' },
            ],
            { duration: 900, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
          );
        }
      }
      firstTick = false;
      timer = window.setTimeout(tick, remainingMs % 1000 || 1000);
    };

    document.addEventListener('visibilitychange', tick);
    tick();
  });
  await arrive();
}
