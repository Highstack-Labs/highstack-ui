/** Punto de un trazo: posición (px) y momento (ms), que decide el grosor. */
export interface InkPoint {
  x: number;
  y: number;
  t: number;
}
export type Stroke = readonly InkPoint[];

export interface Box {
  width: number;
  height: number;
}
export interface Area extends Box {
  x: number;
  y: number;
}

/** Radio de la línea (px): fina al ir rápido y gruesa al ir despacio, como una pluma. */
const MAX_RADIUS = 1.7;
const MIN_RADIUS = 0.65;

const round = (n: number) => Math.round(n * 100) / 100;

/** Lleva un punto de la pantalla al papel, que se muestra entero y centrado dentro de `view`. */
export function toPaper(
  point: { x: number; y: number },
  view: Box & { left: number; top: number },
  paper: Box,
): { x: number; y: number } {
  const scale = Math.min(view.width / paper.width, view.height / paper.height) || 1;
  return {
    x: (point.x - view.left - (view.width - paper.width * scale) / 2) / scale,
    y: (point.y - view.top - (view.height - paper.height * scale) / 2) / scale,
  };
}

interface Dot {
  x: number;
  y: number;
  r: number;
}

/** Suaviza el trazo con curvas entre los puntos medios y le da grosor según la velocidad. */
function dots(stroke: Stroke): Dot[] {
  let radius = MAX_RADIUS * 0.75;
  const pen = stroke.map((point, i) => {
    const last = stroke[i - 1];
    if (last) {
      const speed = Math.hypot(point.x - last.x, point.y - last.y) / Math.max(1, point.t - last.t);
      const target = Math.max(MIN_RADIUS, MAX_RADIUS / (1 + speed * 0.6));
      // Se acerca poco a poco: de golpe, la línea se vería a escalones.
      radius += (target - radius) * 0.3;
    }
    return { x: point.x, y: point.y, r: radius };
  });
  if (pen.length < 3) return pen;

  const middle = (a: Dot, b: Dot): Dot => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    r: (a.r + b.r) / 2,
  });
  const line = [pen[0]];
  for (let i = 1; i < pen.length - 1; i++) {
    const from = line[line.length - 1];
    const through = pen[i];
    const to = i === pen.length - 2 ? pen[i + 1] : middle(through, pen[i + 1]);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.min(16, Math.max(1, Math.ceil(length / 3)));
    for (let step = 1; step <= steps; step++) {
      const k = step / steps;
      const [a, b, c] = [(1 - k) ** 2, 2 * k * (1 - k), k ** 2];
      line.push({
        x: a * from.x + b * through.x + c * to.x,
        y: a * from.y + b * through.y + c * to.y,
        r: a * from.r + b * through.r + c * to.r,
      });
    }
  }
  return line;
}

/**
 * El contorno del trazo, para rellenarlo en un `<path>` o en un `Path2D`. Cada tramo es una cápsula,
 * y todas giran hacia el mismo lado: así no quedan huecos donde la línea se cruza.
 */
export function strokePath(stroke: Stroke): string {
  const line = dots(stroke);
  if (!line.length) return '';
  const parts: string[] = [];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (!length) continue;
    const [nx, ny] = [-(b.y - a.y) / length, (b.x - a.x) / length];
    const at = (p: Dot, side: 1 | -1) =>
      `${round(p.x + nx * p.r * side)} ${round(p.y + ny * p.r * side)}`;
    const arc = (p: Dot) => `A${round(p.r)} ${round(p.r)} 0 0 0`;
    parts.push(`M${at(a, 1)}L${at(b, 1)}${arc(b)} ${at(b, -1)}L${at(a, -1)}${arc(a)} ${at(a, 1)}Z`);
  }
  if (parts.length) return parts.join('');

  // Un toque sin mover: el punto de una i.
  const { x, y } = line[0];
  const r = MAX_RADIUS;
  return `M${round(x - r)} ${round(y)}A${r} ${r} 0 0 0 ${round(x + r)} ${round(y)}A${r} ${r} 0 0 0 ${round(x - r)} ${round(y)}Z`;
}

/**
 * El rectángulo que ocupa la tinta, con un poco de aire alrededor. Lo que se salió de `sheet` no
 * cuenta: en pantalla tampoco se ve.
 */
export function inkBounds(strokes: readonly Stroke[], sheet: Area, margin = 6): Area {
  const points = strokes.flat();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  // Con `reduce`, y no `Math.min(...xs)`, que falla con listas muy largas.
  const min = (list: number[]) => list.reduce((a, b) => Math.min(a, b), Infinity) - margin;
  const max = (list: number[]) => list.reduce((a, b) => Math.max(a, b), -Infinity) + margin;
  const x = Math.max(sheet.x, min(xs));
  const y = Math.max(sheet.y, min(ys));
  return {
    x,
    y,
    width: Math.min(sheet.x + sheet.width, max(xs)) - x,
    height: Math.min(sheet.y + sheet.height, max(ys)) - y,
  };
}
