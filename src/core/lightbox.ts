import type { FotoRecuerdo } from '../content';
import { prefersReducedMotion } from './motion';
import { TAMANOS, pintarFoto, precargarFoto, proporcion } from './photo';

export interface LightboxPhoto {
  src: string;
  foto: FotoRecuerdo;
  alt: string;
  label?: string;
}

export class PhotoLightbox {
  private readonly dialog: HTMLDialogElement;
  private readonly img: HTMLImageElement;
  private readonly caption: HTMLElement;
  private readonly counter: HTMLElement;
  private readonly prevBtn: HTMLButtonElement;
  private readonly nextBtn: HTMLButtonElement;
  private readonly closeBtn: HTMLButtonElement;
  private lastTrigger: HTMLElement | null = null;
  private gallery: LightboxPhoto[] = [];
  private currentIndex = 0;
  private swipeStart: { x: number; y: number } | null = null;

  constructor() {
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-lightbox';
    dialog.dataset.photoLightbox = 'true';
    dialog.setAttribute('aria-label', 'Foto ampliada');

    const frame = document.createElement('div');
    frame.className = 'photo-lightbox__frame';

    const topBar = document.createElement('div');
    topBar.className = 'photo-lightbox__bar';

    const captionWrap = document.createElement('div');
    captionWrap.className = 'photo-lightbox__meta';

    const counter = document.createElement('span');
    counter.className = 'pill-badge photo-lightbox__counter';
    counter.hidden = true;

    const caption = document.createElement('p');
    caption.className = 'photo-lightbox__caption';

    captionWrap.append(counter, caption);

    const actions = document.createElement('div');
    actions.className = 'photo-lightbox__actions';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn-pill btn-pill--ghost photo-lightbox__nav';
    prevBtn.setAttribute('aria-label', 'Foto anterior');
    prevBtn.textContent = '←';
    prevBtn.hidden = true;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-pill btn-pill--ghost photo-lightbox__nav';
    nextBtn.setAttribute('aria-label', 'Foto siguiente');
    nextBtn.textContent = '→';
    nextBtn.hidden = true;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-pill btn-pill--primary photo-lightbox__close';
    closeBtn.setAttribute('aria-label', 'Cerrar foto');
    closeBtn.textContent = 'Cerrar ×';

    actions.append(prevBtn, nextBtn, closeBtn);
    topBar.append(captionWrap, actions);

    const figure = document.createElement('figure');
    figure.className = 'photo-lightbox__figure';

    const img = document.createElement('img');
    img.className = 'photo-lightbox__img';
    img.decoding = 'async';

    figure.append(img);
    frame.append(topBar, figure);
    dialog.append(frame);
    document.body.append(dialog);

    this.dialog = dialog;
    this.img = img;
    this.caption = caption;
    this.counter = counter;
    this.prevBtn = prevBtn;
    this.nextBtn = nextBtn;
    this.closeBtn = closeBtn;

    this.prevBtn.addEventListener('click', this.handlePrevClick);
    this.nextBtn.addEventListener('click', this.handleNextClick);
    this.closeBtn.addEventListener('click', this.handleCloseClick);
    this.dialog.addEventListener('click', this.handleBackdropClick);
    this.dialog.addEventListener('keydown', this.handleKeyDown);
    this.dialog.addEventListener('close', this.handleDialogClose);
    this.dialog.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.dialog.addEventListener('touchend', this.handleTouchEnd, { passive: true });
  }

  public open(
    photo: LightboxPhoto,
    trigger?: HTMLElement | null,
    gallery?: LightboxPhoto[],
    startIndex = 0
  ): void {
    this.lastTrigger = trigger ?? null;
    if (gallery && gallery.length > 0) {
      this.gallery = gallery;
      this.currentIndex = Math.max(0, Math.min(startIndex, gallery.length - 1));
    } else {
      this.gallery = [photo];
      this.currentIndex = 0;
    }

    this.renderCurrent();

    if (!this.dialog.open) {
      if (typeof this.dialog.showModal === 'function') {
        this.dialog.showModal();
      } else {
        this.dialog.setAttribute('open', 'true');
      }
    }

    this.closeBtn.focus();
    this.animateFrom(trigger);
  }

  private renderCurrent(): void {
    const current = this.gallery[this.currentIndex];
    if (!current) {
      return;
    }
    this.img.style.setProperty('--ratio', String(proporcion(current.foto)));
    pintarFoto(this.img, current.foto, TAMANOS.visor, { eager: true, original: true });
    // Las vecinas se adelantan para que pasar de foto sea inmediato.
    for (const neighbour of [this.currentIndex + 1, this.currentIndex - 1]) {
      const photo = this.gallery[neighbour];
      if (photo) {
        void precargarFoto(photo.foto, TAMANOS.visor, true);
      }
    }
    this.caption.textContent = current.label || current.alt;

    const multi = this.gallery.length > 1;
    this.counter.hidden = !multi || Boolean(current.label);
    this.prevBtn.hidden = !multi;
    this.nextBtn.hidden = !multi;

    if (multi) {
      this.counter.textContent = `${this.currentIndex + 1} / ${this.gallery.length}`;
      this.prevBtn.disabled = this.currentIndex <= 0;
      this.nextBtn.disabled = this.currentIndex >= this.gallery.length - 1;
    }
  }

  private step(delta: number): void {
    const next = this.currentIndex + delta;
    if (next >= 0 && next < this.gallery.length) {
      this.currentIndex = next;
      this.renderCurrent();
      if (!prefersReducedMotion()) {
        this.img.animate(
          [
            { opacity: 0, transform: `translateX(${delta * 64}px) scale(0.97)` },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 380, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
    }
  }

  /** La foto crece desde el lugar exacto donde estaba hasta llenar la pantalla. */
  private animateFrom(trigger?: HTMLElement | null): void {
    if (!trigger || prefersReducedMotion()) {
      return;
    }
    const from = trigger.getBoundingClientRect();
    const to = this.img.getBoundingClientRect();
    if (!from.width || !to.width) {
      return;
    }
    const scale = Math.max(from.width / to.width, from.height / to.height);
    const cropX = Math.max(0, (to.width - from.width / scale) / 2);
    const cropY = Math.max(0, (to.height - from.height / scale) / 2);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    this.img.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          clipPath: `inset(${cropY}px ${cropX}px round ${6 / scale}px)`,
        },
        { transform: 'none', clipPath: 'inset(0px 0px round 6px)' },
      ],
      { duration: 560, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
    );
  }

  public close(): void {
    if (this.dialog.open) {
      this.dialog.close();
    }
  }

  private readonly handlePrevClick = (): void => {
    this.step(-1);
  };

  private readonly handleNextClick = (): void => {
    this.step(1);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.step(1);
    }
  };

  private readonly handleTouchStart = (event: TouchEvent): void => {
    const touch = event.touches[0];
    this.swipeStart =
      event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  private readonly handleTouchEnd = (event: TouchEvent): void => {
    const touch = event.changedTouches[0];
    if (!this.swipeStart || !touch) {
      return;
    }
    const dx = touch.clientX - this.swipeStart.x;
    const dy = touch.clientY - this.swipeStart.y;
    this.swipeStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      this.step(dx < 0 ? 1 : -1);
    }
  };

  private readonly handleCloseClick = (): void => {
    this.close();
  };

  private readonly handleBackdropClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement;
    if (target === this.dialog || target.classList.contains('photo-lightbox__figure')) {
      this.close();
    }
  };

  private readonly handleDialogClose = (): void => {
    if (this.lastTrigger && this.lastTrigger.isConnected) {
      this.lastTrigger.focus();
    }
    this.lastTrigger = null;
  };

  public destroy(): void {
    this.prevBtn.removeEventListener('click', this.handlePrevClick);
    this.nextBtn.removeEventListener('click', this.handleNextClick);
    this.closeBtn.removeEventListener('click', this.handleCloseClick);
    this.dialog.removeEventListener('click', this.handleBackdropClick);
    this.dialog.removeEventListener('keydown', this.handleKeyDown);
    this.dialog.removeEventListener('close', this.handleDialogClose);
    this.dialog.remove();
  }
}
