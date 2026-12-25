export type TableAlign = 'left' | 'center' | 'right';
export type SortDirection = 'asc' | 'desc' | null;
export type TableSize = 'sm' | 'md' | 'lg';

/**
 * Cómo se filtra una columna: `text` busca dentro del valor, `select` deja marcar varios de los
 * valores que hay, y `number` acota entre un mínimo y un máximo.
 */
export type TableFilterKind = 'text' | 'select' | 'number';

/** Lo elegido en un filtro: el texto, los valores marcados o `[mín, máx]`. */
export type TableFilterValue =
  string | readonly string[] | readonly [min: number | null, max: number | null];

/** Filtros activos, por `field`. Una columna sin filtrar no aparece. */
export type TableFilters = Readonly<Record<string, TableFilterValue>>;

export interface TableColumn {
  /** Path al valor (soporta anidado "a.b.c"). Omitir para columnas solo-template (acciones). */
  field?: string;
  header: string;
  sortable?: boolean;
  align?: TableAlign;
  /** Ancho CSS, p. ej. '120px' o '20%'. */
  width?: string;
  /** Muestra un filtro en la cabecera. */
  filter?: TableFilterKind;
  /** Opciones de un filtro `select`. Sin ellas salen de los datos. */
  filterOptions?: readonly { value: string; label: string }[];
}

export interface SortState {
  field: string;
  direction: SortDirection;
}

/** Resuelve un path anidado: getByPath(row, 'direccion.ciudad'). */
export function getByPath(obj: unknown, path: string | undefined): unknown {
  if (!obj || !path) return undefined;
  return path.split('.').reduce<unknown>((acc, key) => {
    return acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined;
  }, obj);
}
