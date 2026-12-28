/** Un tamaño o una zona, en píxeles de la imagen original. */
export interface Size {
  width: number;
  height: number;
}
export interface CropArea extends Size {
  x: number;
  y: number;
}
export interface Point {
  x: number;
  y: number;
}

/** Lo que se ve de la imagen con ese acercamiento: sin acercar, lo más que cabe en el marco. */
export function visibleSize(image: Size, aspect: number, zoom: number): Size {
  const width = Math.min(image.width, image.height * aspect) / zoom;
  return { width, height: width / aspect };
}

/** La zona alrededor de ese centro, corrida lo justo para no salirse de la imagen. */
export function cropArea(image: Size, aspect: number, zoom: number, center: Point): CropArea {
  const size = visibleSize(image, aspect, zoom);
  const fit = (at: number, length: number, limit: number) =>
    Math.max(0, Math.min(at - length / 2, limit - length));
  return {
    ...size,
    x: fit(center.x, size.width, image.width),
    y: fit(center.y, size.height, image.height),
  };
}

/**
 * El centro que deja quieto un punto de la imagen al cambiar el acercamiento. `at` es dónde está ese
 * punto dentro del marco, de 0 a 1.
 */
export function zoomAround(area: CropArea, next: Size, at: Point): Point {
  return {
    x: area.x + area.width * at.x + next.width * (0.5 - at.x),
    y: area.y + area.height * at.y + next.height * (0.5 - at.y),
  };
}
