/** Una tarjeta. Puede llevar los datos que quieras: llegan a tu plantilla. */
export interface KanbanCard {
  /** Único en todo el tablero. */
  id: string;
  title: string;
}

export interface KanbanColumn<T extends KanbanCard = KanbanCard> {
  id: string;
  title: string;
  cards: readonly T[];
  /** Cuántas conviene tener como mucho. No impide pasar de ahí: solo avisa. */
  limit?: number;
}

/** Dónde está una tarjeta. */
export interface KanbanPlace {
  column: string;
  index: number;
}

export function findCard(
  columns: readonly KanbanColumn[],
  id: string,
): (KanbanPlace & { card: KanbanCard }) | null {
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === id);
    if (index >= 0) return { column: column.id, index, card: column.cards[index] };
  }
  return null;
}

/**
 * El tablero con esa tarjeta en otro sitio. `index` es su posición final, contada sin ella. Las
 * columnas que no cambian se devuelven tal cual.
 */
export function moveCard<T extends KanbanCard>(
  columns: readonly KanbanColumn<T>[],
  id: string,
  to: KanbanPlace,
): readonly KanbanColumn<T>[] {
  const from = findCard(columns, id);
  if (!from || (from.column === to.column && from.index === to.index)) return columns;
  const card = from.card as T;
  return columns.map((column) => {
    if (column.id !== from.column && column.id !== to.column) return column;
    const cards = column.cards.filter((c) => c.id !== id);
    if (column.id === to.column) cards.splice(to.index, 0, card);
    return { ...column, cards };
  });
}
