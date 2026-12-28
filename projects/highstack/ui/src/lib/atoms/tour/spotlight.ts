import { Rect, Viewport } from '../../shared/overlay-position';

export type TourSide = 'bottom' | 'top' | 'right' | 'left';

/** El hueco del velo: el sitio que ocupa lo resaltado y lo redondas que son sus esquinas. */
export interface Hole extends Rect {
  radius: number;
}

/** Aire entre lo resaltado y el borde del hueco (px). */
const PADDING = 6;
/** Separación entre el hueco y la tarjeta, y de la tarjeta al borde de la pantalla (px). */
const GAP = 12;

/** Sin nada que resaltar, el hueco es un punto en el centro: así el velo lo cubre todo. */
export function emptyHole(viewport: Viewport): Hole {
  return { top: viewport.height / 2, left: viewport.width / 2, width: 0, height: 0, radius: 0 };
}

export function holeAround(rect: Rect, radius: number): Hole {
  return {
    top: rect.top - PADDING,
    left: rect.left - PADDING,
    width: rect.width + 2 * PADDING,
    height: rect.height + 2 * PADDING,
    radius: Math.max(8, radius) + PADDING,
  };
}

export function sameHole(a: Hole, b: Hole): boolean {
  return (
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height &&
    a.radius === b.radius
  );
}

/** El hueco a medio camino entre dos sitios; `progress` va de 0 a 1 y frena al llegar. */
export function between(from: Hole, to: Hole, progress: number): Hole {
  if (progress >= 1) return to;
  const k = 1 - (1 - Math.max(0, progress)) ** 3;
  const mix = (a: number, b: number) => a + (b - a) * k;
  return {
    top: mix(from.top, to.top),
    left: mix(from.left, to.left),
    width: mix(from.width, to.width),
    height: mix(from.height, to.height),
    radius: mix(from.radius, to.radius),
  };
}

/** El contorno del hueco, como `d` de un `<path>`. */
export function holePath({ top, left, width, height, radius }: Hole): string {
  if (!width || !height) return '';
  const r = Math.min(radius, width / 2, height / 2);
  const arc = (x: number, y: number) => `a${r} ${r} 0 0 1 ${x} ${y}`;
  return `M${left + r} ${top}h${width - 2 * r}${arc(r, r)}v${height - 2 * r}${arc(-r, r)}h${2 * r - width}${arc(-r, -r)}v${2 * r - height}${arc(r, -r)}Z`;
}

/**
 * Dónde va la tarjeta: en el lado pedido si cabe, y si no, en el primero que sí. Si lo resaltado
 * ocupa casi toda la pantalla, se queda pegada al borde donde menos lo tapa.
 */
export function placeCard(
  hole: Rect,
  card: { width: number; height: number },
  viewport: Viewport,
  side: TourSide = 'bottom',
): { top: number; left: number } {
  const middle = {
    top: hole.top + hole.height / 2 - card.height / 2,
    left: hole.left + hole.width / 2 - card.width / 2,
  };
  if (!hole.width || !hole.height) return inside(middle, card, viewport);

  const spots: Record<TourSide, { top: number; left: number }> = {
    bottom: { ...middle, top: hole.top + hole.height + GAP },
    top: { ...middle, top: hole.top - GAP - card.height },
    right: { ...middle, left: hole.left + hole.width + GAP },
    left: { ...middle, left: hole.left - GAP - card.width },
  };
  const room: Record<TourSide, boolean> = {
    bottom: spots.bottom.top + card.height + GAP <= viewport.height,
    top: spots.top.top >= GAP,
    right: spots.right.left + card.width + GAP <= viewport.width,
    left: spots.left.left >= GAP,
  };
  const free = ([side, 'bottom', 'top', 'right', 'left'] as const).find((s) => room[s]);
  if (free) return inside(spots[free], card, viewport);

  const above = hole.top + hole.height / 2 > viewport.height / 2;
  return inside({ ...middle, top: above ? 0 : viewport.height }, card, viewport);
}

function inside(
  spot: { top: number; left: number },
  card: { width: number; height: number },
  viewport: Viewport,
) {
  const clamp = (value: number, max: number) => Math.max(GAP, Math.min(value, max - GAP));
  return {
    top: clamp(spot.top, viewport.height - card.height),
    left: clamp(spot.left, viewport.width - card.width),
  };
}
