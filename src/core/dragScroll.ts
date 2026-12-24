import gsap from 'gsap';

const DRAG_THRESHOLD = 6;

/** Permite arrastrar un carrete con el mouse, con inercia al soltar. En táctil manda el gesto nativo. */
export function attachDragScroll(track: HTMLElement): () => void {
  let pointerId: number | null = null;
  let startX = 0;
  let startScroll = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocity = 0;
  let dragged = false;
  let glide: gsap.core.Tween | null = null;

  const stopGlide = (): void => {
    glide?.kill();
    glide = null;
    delete track.dataset.dragging;
  };

  const onDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }
    stopGlide();
    pointerId = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = event.timeStamp;
    startScroll = track.scrollLeft;
    velocity = 0;
    dragged = false;
  };

  const onMove = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) {
      return;
    }
    const distance = event.clientX - startX;
    if (!dragged && Math.abs(distance) < DRAG_THRESHOLD) {
      return;
    }
    dragged = true;
    track.dataset.dragging = 'true';
    const elapsed = Math.max(1, event.timeStamp - lastTime);
    velocity = velocity * 0.6 + ((event.clientX - lastX) / elapsed) * 0.4;
    lastX = event.clientX;
    lastTime = event.timeStamp;
    track.scrollLeft = startScroll - distance;
  };

  const onUp = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) {
      return;
    }
    pointerId = null;
    if (!dragged) {
      return;
    }
    if (event.timeStamp - lastTime > 80) {
      velocity = 0;
    }
    const max = track.scrollWidth - track.clientWidth;
    glide = gsap.to(track, {
      scrollLeft: Math.max(0, Math.min(max, track.scrollLeft - velocity * 420)),
      duration: 0.9,
      ease: 'power3.out',
      onComplete: stopGlide,
    });
  };

  // Un arrastre no debe abrir la foto que quedó debajo del cursor.
  const onClick = (event: MouseEvent): void => {
    if (dragged) {
      event.preventDefault();
      event.stopPropagation();
      dragged = false;
    }
  };

  track.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  track.addEventListener('click', onClick, true);
  track.addEventListener('wheel', stopGlide, { passive: true });

  return () => {
    stopGlide();
    track.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    track.removeEventListener('click', onClick, true);
    track.removeEventListener('wheel', stopGlide);
  };
}
