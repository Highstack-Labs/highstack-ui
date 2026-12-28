import { textMatcher } from '../../shared/text-search';
import { TableColumn, TableFilterValue, TableFilters, getByPath } from './table.types';

/** ¿Este filtro no filtra nada? Un texto vacío, nada marcado o un rango sin extremos. */
export function isEmptyFilter(value: TableFilterValue | undefined): boolean {
  if (value === undefined) return true;
  if (typeof value === 'string') return !value.trim();
  return value.every((part) => part === null) || value.length === 0;
}

/** Copia de `filters` con ese campo cambiado, o sin él si quedó vacío. */
export function withFilter(
  filters: TableFilters,
  field: string,
  value: TableFilterValue,
): TableFilters {
  const { [field]: _, ...rest } = filters;
  return isEmptyFilter(value) ? rest : { ...rest, [field]: value };
}

/** Comprueba si una fila pasa todos los filtros. */
export function rowMatcher(
  columns: readonly TableColumn[],
  filters: TableFilters,
): (row: unknown) => boolean {
  const checks = columns.flatMap(({ field, filter }) => {
    const value = field ? filters[field] : undefined;
    if (!field || !filter || value === undefined || isEmptyFilter(value)) return [];
    const matches = valueMatcher(value, filter === 'number');
    return [(row: unknown) => matches(getByPath(row, field))];
  });
  return (row) => checks.every((check) => check(row));
}

function valueMatcher(filter: TableFilterValue, range: boolean): (value: unknown) => boolean {
  if (typeof filter === 'string') {
    const matches = textMatcher(filter);
    return (value) => matches(String(value ?? ''));
  }
  if (range) {
    const [min, max] = filter as readonly [number | null, number | null];
    return (value) => {
      // Un dato que falta no está «entre» nada; convertido a número sería un 0.
      if (value === null || value === undefined || value === '') return false;
      const n = Number(value);
      return (min === null || n >= min) && (max === null || n <= max);
    };
  }
  const chosen = new Set(filter as readonly string[]);
  return (value) => chosen.has(String(value ?? ''));
}
