import { ElementRef, Signal, afterRenderEffect, signal, untracked } from '@angular/core';

/** La de `motion.css`, para la API de animaciones, que no lee variables de CSS. */
const MOTION_OUT = 'cubic-bezier(0.2, 0.9, 0.3, 1)';

/** Si se puede animar: no en jsdom ni cuando la persona pidió reducir el movimiento. */
export function canAnimate(el: Element | null | undefined): el is HTMLElement {
  return (
    typeof el?.animate === 'function' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Desliza un contenido hacia el lado al que se avanza cuando cambia `key`: el mes de un calendario.
 * No anima la primera vez. Se llama desde el constructor del componente.
 */
export function slideOnChange(
  key: Signal<string | number>,
  targets: () => Iterable<HTMLElement>,
): void {
  let last: string | number | undefined;
  afterRenderEffect(() => {
    const next = key();
    const from = last;
    last = next;
    if (from === undefined || from === next) return;
    for (const el of untracked(targets)) {
      if (!canAnimate(el)) continue;
      el.animate([{ opacity: 0, translate: `${next > from ? 16 : -16}px` }, {}], {
        duration: 260,
        easing: MOTION_OUT,
      });
    }
  });
}

/**
 * La pieza que se desliza hasta la opción elegida, en tabs y segmented. Se llama desde el
 * constructor o un campo del componente.
 */
export function slidingIndicator(
  track: Signal<ElementRef<HTMLElement>>,
  options: Signal<readonly ElementRef<HTMLElement>[]>,
  active: () => number,
  onMeasure?: () => void,
) {
  /** Posición dentro de la pista; null hasta poder medirla. */
  const at = signal<{ left: number; width: number } | null>(null);
  /** El primer posicionamiento es inmediato; a partir de ahí se desliza. */
  const sliding = signal(false);

  const measure = () => {
    onMeasure?.();
    const option = untracked(options)[untracked(active)]?.nativeElement;
    // Sin ancho (oculto, p. ej. dentro de otro panel): se mide cuando aparezca.
    if (!option?.offsetWidth) {
      at.set(null);
      sliding.set(false);
      return;
    }
    const next = { left: option.offsetLeft, width: option.offsetWidth };
    const last = untracked(at);
    if (last?.left === next.left && last.width === next.width) return;
    at.set(next);
    if (!last) requestAnimationFrame(() => sliding.set(true));
  };

  afterRenderEffect((onCleanup) => {
    active();
    const elements = [track(), ...options()];
    untracked(measure);
    if (typeof ResizeObserver !== 'function') return;
    // El ancho de una opción también cambia al cargar la tipografía o al redimensionar.
    const resize = new ResizeObserver(measure);
    for (const el of elements) resize.observe(el.nativeElement);
    onCleanup(() => resize.disconnect());
  });

  return { at: at.asReadonly(), sliding: sliding.asReadonly() };
}
