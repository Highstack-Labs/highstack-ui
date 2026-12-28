import { isValidIsoTime, parseIsoTime, toIsoTime } from '../timepicker/time-utils';

/** Un tramo abierto, en 24 h: `'HH:mm'`. Terminar a las `'00:00'` es hasta el final del día. */
export interface HoursRange {
  start: string;
  end: string;
}

/**
 * Los tramos de cada día, de 0 (domingo) a 6 (sábado), igual que `Date.getDay()`. Un día que no está,
 * o con la lista vacía, está cerrado.
 */
export type WeeklyHours = Readonly<Record<number, readonly HoursRange[]>>;

const DAY = 24 * 60;

const toMinutes = (time: string) => {
  const { h, m } = parseIsoTime(time)!;
  return h * 60 + m;
};
const fromMinutes = (minutes: number) => toIsoTime(Math.floor(minutes / 60) % 24, minutes % 60);

/** Un tramo en minutos del día; las `'00:00'` del final son las 24. */
function span({ start, end }: HoursRange): [from: number, to: number] {
  return [toMinutes(start), toMinutes(end) || DAY];
}

/** Qué está mal en un día, o '' si vale. */
export function dayError(ranges: readonly HoursRange[]): string {
  if (ranges.some((r) => !isValidIsoTime(r.start) || !isValidIsoTime(r.end))) {
    return 'Completa las horas.';
  }
  const spans = ranges.map(span);
  if (spans.some(([from, to]) => to <= from)) return 'La hora final va después de la inicial.';
  const sorted = [...spans].sort((a, b) => a[0] - b[0]);
  return sorted.some(([from], i) => i > 0 && from < sorted[i - 1][1])
    ? 'Los horarios se cruzan.'
    : '';
}

/** Los días con un problema y cuál es. Vacío si todo vale: sirve de validador en un formulario. */
export function weeklyHoursErrors(hours: WeeklyHours | null | undefined): Record<number, string> {
  return Object.fromEntries(
    Object.entries(hours ?? {})
      .map(([day, ranges]) => [day, dayError(ranges)])
      .filter(([, error]) => error),
  );
}

/** El tramo que se propone al agregar otro: una hora después del último. `null` si ya no cabe. */
export function nextRange(ranges: readonly HoursRange[]): HoursRange | null {
  if (!ranges.length || dayError(ranges)) return null;
  const start = Math.max(...ranges.map((r) => span(r)[1])) + 60;
  if (start >= DAY) return null;
  return { start: fromMinutes(start), end: fromMinutes(Math.min(DAY, start + 4 * 60)) };
}
