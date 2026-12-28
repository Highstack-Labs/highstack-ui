/** Dónde está cada fila antes de mover nada, medido desde arriba de la lista (px). */
export interface RowBox {
  top: number;
  height: number;
}

/** La lista con la fila `from` puesta en `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): readonly T[] {
  if (from === to) return items;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Cuánto se corre la fila `index` mientras la `from` está sobre el sitio `to`. */
export function rowShift(rows: readonly RowBox[], index: number, from: number, to: number): number {
  const lifted = rows[from];
  if (index === from) {
    if (to === from) return 0;
    const target = rows[to];
    return to > from
      ? target.top + target.height - lifted.height - lifted.top
      : target.top - lifted.top;
  }
  if (index > from && index <= to) return lifted.top - rows[from + 1].top;
  if (index < from && index >= to) {
    const above = rows[from - 1];
    return lifted.top + lifted.height - (above.top + above.height);
  }
  return 0;
}

/** Sobre qué sitio está la fila `from` cuando se ha arrastrado `offset` px. */
export function rowTarget(rows: readonly RowBox[], from: number, offset: number): number {
  const top = rows[from].top + offset;
  const bottom = top + rows[from].height;
  // Cede el sitio la fila que queda tapada hasta la mitad: así valen también las de distinto alto.
  const middle = (row: RowBox) => row.top + row.height / 2;
  let to = from;
  while (to < rows.length - 1 && bottom > middle(rows[to + 1])) to++;
  if (to > from) return to;
  while (to > 0 && top < middle(rows[to - 1])) to--;
  return to;
}
