/**
 * Cálculo puro de la posición de un panel flotante respecto a su trigger.
 *
 * Devuelve coordenadas para `position: fixed`, o sea relativas al viewport, que
 * es lo que permite al panel escapar de contenedores con `overflow`.
 *
 * Está separado del componente a propósito: esta misma lógica está hoy copiada
 * en select, dropdown, popover y tooltip. Aquí es una función pura y se puede
 * probar sin DOM (jsdom no hace layout).
 */

export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface OverlayPlacement {
  top: number;
  left: number;
  /** true si terminó arriba del trigger en lugar de abajo. */
  flipped: boolean;
}

/** Separación mínima contra el borde del viewport. */
const MARGIN = 8;
/** Separación entre el trigger y el panel. */
const GAP = 6;

export function positionOverlay(
  trigger: Rect,
  panel: { width: number; height: number },
  viewport: Viewport,
  align: 'start' | 'end' = 'start',
): OverlayPlacement {
  const spaceBelow = viewport.height - (trigger.top + trigger.height);
  const spaceAbove = trigger.top;
  const needed = panel.height + GAP;

  // Solo voltea si abajo no cabe Y arriba sí cabe entero: si no cabe en ningún
  // lado, quedarse abajo es menos desconcertante que saltar hacia arriba.
  const flipped = spaceBelow < needed && spaceAbove >= needed;

  const rawTop = flipped ? trigger.top - GAP - panel.height : trigger.top + trigger.height + GAP;
  const rawLeft = align === 'end' ? trigger.left + trigger.width - panel.width : trigger.left;

  return {
    top: clamp(rawTop, MARGIN, viewport.height - panel.height - MARGIN),
    left: clamp(rawLeft, MARGIN, viewport.width - panel.width - MARGIN),
    flipped,
  };
}

/** Lo que mide un panel, sin contar la escala con la que está entrando. */
export function panelSize(panel: HTMLElement): { width: number; height: number } {
  return { width: panel.offsetWidth, height: panel.offsetHeight };
}

/** Hace que el panel crezca desde el punto que queda más cerca de su disparador. */
export function growFrom(
  panel: HTMLElement,
  trigger: { top: number; bottom: number; left: number; right: number },
  at: { top: number; left: number },
): void {
  const { width, height } = panelSize(panel);
  const x = clamp((trigger.left + trigger.right) / 2 - at.left, 0, width);
  const y = clamp((trigger.top + trigger.bottom) / 2 - at.top, 0, height);
  panel.style.transformOrigin = `${x}px ${y}px`;
}

/** Lo que sube el submenú para que su primera opción quede a la altura de la que lo abre. */
const SUB_INSET = 7;
const SUB_GAP = 4;

/**
 * Coloca un submenú al lado de la opción que lo abre: a la derecha, a la izquierda si no cabe, o
 * debajo si no cabe en ninguno de los dos, como en un teléfono.
 */
export function positionBeside(
  trigger: Rect,
  panel: { width: number; height: number },
  viewport: Viewport,
): { top: number; left: number } {
  const right = trigger.left + trigger.width + SUB_GAP;
  const left = trigger.left - SUB_GAP - panel.width;
  const fitsRight = right + panel.width + MARGIN <= viewport.width;
  const fitsLeft = left >= MARGIN;
  const beside = fitsRight || fitsLeft;

  const top = beside ? trigger.top - SUB_INSET : trigger.top + trigger.height + SUB_GAP;
  return {
    top: clamp(top, MARGIN, viewport.height - panel.height - MARGIN),
    left: fitsRight
      ? right
      : fitsLeft
        ? left
        : clamp(trigger.left + 2 * MARGIN, MARGIN, viewport.width - panel.width - MARGIN),
  };
}

/** Clampea respetando el mínimo cuando el rango es inválido (panel gigante). */
function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}
