import { TAMANOS, pintarFoto } from './photo';
import { type AnioHistoria } from '../content';

/**
 * Visor modal nativo (<dialog>) que abre todas las fotos y el mensaje de un año
 * al tocar su adorno en el árbol. Se cierra con botón, Escape o tocando fuera.
 */
export class YearMemoryModal {
  private readonly dialog: HTMLDialogElement;
  private readonly yearBadge: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly messageEl: HTMLElement;
  private readonly galleryEl: HTMLElement;
  private readonly closeBtn: HTMLButtonElement;
  private lastTrigger: HTMLElement | null = null;

  constructor() {
    const dialog = document.createElement('dialog');
    dialog.className = 'year-modal';
    dialog.dataset.yearModal = 'true';
    dialog.setAttribute('aria-labelledby', 'year-modal-title');

    const frame = document.createElement('div');
    frame.className = 'year-modal__frame';

    const header = document.createElement('header');
    header.className = 'year-modal__header';

    const meta = document.createElement('div');
    meta.className = 'year-modal__meta';

    const yearBadge = document.createElement('span');
    yearBadge.className = 'pill-badge pill-badge--solid';

    const titleEl = document.createElement('h3');
    titleEl.id = 'year-modal-title';
    titleEl.className = 'year-modal__title';

    meta.append(yearBadge, titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-pill btn-pill--primary year-modal__close';
    closeBtn.setAttribute('aria-label', 'Cerrar recuerdos del año');
    closeBtn.textContent = 'Cerrar ×';

    header.append(meta, closeBtn);

    const messageEl = document.createElement('p');
    messageEl.className = 'year-modal__message';

    const galleryEl = document.createElement('div');
    galleryEl.className = 'year-modal__gallery';

    frame.append(header, messageEl, galleryEl);
    dialog.append(frame);
    document.body.append(dialog);

    this.dialog = dialog;
    this.yearBadge = yearBadge;
    this.titleEl = titleEl;
    this.messageEl = messageEl;
    this.galleryEl = galleryEl;
    this.closeBtn = closeBtn;

    this.closeBtn.addEventListener('click', this.handleCloseClick);
    this.dialog.addEventListener('click', this.handleBackdropClick);
    this.dialog.addEventListener('close', this.handleDialogClose);
  }

  public open(anioData: AnioHistoria, trigger?: HTMLElement | null): void {
    this.lastTrigger = trigger ?? null;
    this.yearBadge.textContent = String(anioData.anio);
    this.titleEl.textContent = anioData.titulo;
    this.messageEl.textContent = anioData.mensaje;

    this.galleryEl.textContent = '';
    for (const foto of anioData.fotos) {
      const figure = document.createElement('figure');
      figure.className = 'year-modal__photo';

      const img = document.createElement('img');
      img.className = 'year-modal__img';
      pintarFoto(img, foto, TAMANOS.album);

      figure.append(img);
      this.galleryEl.append(figure);
    }

    if (!this.dialog.open) {
      if (typeof this.dialog.showModal === 'function') {
        this.dialog.showModal();
      } else {
        this.dialog.setAttribute('open', 'true');
      }
    }

    this.dialog.scrollTop = 0;
    this.closeBtn.focus();
  }

  public close(): void {
    if (this.dialog.open) {
      this.dialog.close();
    }
  }

  private readonly handleCloseClick = (): void => {
    this.close();
  };

  private readonly handleBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) {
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
    this.closeBtn.removeEventListener('click', this.handleCloseClick);
    this.dialog.removeEventListener('click', this.handleBackdropClick);
    this.dialog.removeEventListener('close', this.handleDialogClose);
    this.dialog.remove();
  }
}
