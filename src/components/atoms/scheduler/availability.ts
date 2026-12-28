import { weekday } from '../calendar/date-utils';
import type { HoursRange, WeeklyHours } from '../weekly-hours/weekly-hours';
import { SchedulerBlock, SchedulerEvent, minutesWithin } from './schedule';

/**
 * Cuándo se puede reservar: el horario de cada día de la semana, igual que el valor de
 * `ui-weekly-hours`, o una función si cambia según la fecha o la columna.
 */
export type SchedulerOpenHours =
  WeeklyHours | ((day: string, resourceId?: string) => readonly HoursRange[]);

/** Un tramo del día, en minutos desde las 00:00. */
export interface Span {
  from: number;
  to: number;
}

/** Un hueco que se ofrece: dónde empieza, y hasta dónde llega lo que se puede pulsar. */
export type OfferedSlot = Span;

const DAY = 24 * 60;

const toMinutes = (time: string): number =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Los tramos abiertos de un día, en orden. Terminar a las `'00:00'` es hasta el final del día. */
export function openSpans(hours: SchedulerOpenHours, day: string, resourceId?: string): Span[] {
  const ranges = typeof hours === 'function' ? hours(day, resourceId) : (hours[weekday(day)] ?? []);
  return ranges
    .map(({ start, end }) => ({ from: toMinutes(start), to: toMinutes(end) || DAY }))
    .filter((span) => span.to > span.from)
    .sort((a, b) => a.from - b.from);
}

/** Lo que queda de `spans` al quitarle `taken`. */
export function subtract(spans: readonly Span[], taken: readonly Span[]): Span[] {
  return taken.reduce<Span[]>(
    (left, cut) =>
      left.flatMap((span) =>
        cut.to <= span.from || cut.from >= span.to
          ? [span]
          : [
              { from: span.from, to: Math.max(span.from, cut.from) },
              { from: Math.min(span.to, cut.to), to: span.to },
            ].filter((part) => part.to > part.from),
      ),
    [...spans],
  );
}

/** Si el evento ocupa su hora: uno cancelado o atenuado la deja libre. */
export const isBusy = (event: SchedulerEvent): boolean => !event.state && event.busy !== false;

/** Los bloqueos de un día y una columna, en minutos. */
export function blocksOn(
  blocks: readonly SchedulerBlock[],
  day: string,
  resourceId?: string,
): (Span & { block: SchedulerBlock })[] {
  return blocks
    .filter((b) => !b.resourceId || !resourceId || b.resourceId === resourceId)
    .map((block) => ({
      block,
      from: minutesWithin(block.start, day),
      to: minutesWithin(block.end, day),
    }))
    .filter((span) => span.to > span.from);
}

/**
 * Lo que ocupan los eventos de un día. El descanso cuenta a los dos lados: el evento nuevo también
 * tiene que dejarlo antes del que ya está.
 */
export function busySpans(events: readonly SchedulerEvent[], day: string): Span[] {
  return events
    .filter(isBusy)
    .map((event) => {
      const [from, to] = [minutesWithin(event.start, day), minutesWithin(event.end, day)];
      const rest = event.buffer ?? 0;
      return to > from ? { from: from - rest, to: to + rest } : { from, to };
    })
    .filter((span) => span.to > span.from);
}

/**
 * Los huecos que se ofrecen: de `step` en `step` desde que abre cada tramo, y solo donde el hueco
 * entero está libre. `bucket` dice de cuántos minutos es, como mínimo, lo que se puede pulsar en ese
 * punto: si caben varios huecos en él, se ofrece el primero y ocupa el sitio de todos. Los que
 * empiezan antes de `first` no cuentan.
 */
export function offerSlots(
  open: readonly Span[],
  free: readonly Span[],
  step: number,
  bucket: (minute: number) => number,
  first = 0,
): OfferedSlot[] {
  const offered: OfferedSlot[] = [];
  let covered = -1;
  for (const { from, to } of open) {
    for (let start = from; start + step <= to; start += step) {
      const span = free.find((f) => f.from <= start && start + step <= f.to);
      if (!span || start < first || start < covered) continue;
      const size = bucket(start);
      const edge = (Math.floor(start / size) + 1) * size;
      covered = size > step ? Math.max(start + step, Math.min(edge, span.to)) : start + step;
      offered.push({ from: start, to: covered });
    }
  }
  return offered;
}

/** El eje de las horas: cuánto mide cada una y dónde cae cada minuto, en rem. */
export interface TimeScale {
  height: number;
  /** El alto de cada hora, en orden. */
  rows: number[];
  offset(minute: number): number;
  /** El minuto que cae a esa altura. */
  minuteAt(offset: number): number;
  /** Cuántos rem mide un minuto en ese punto. */
  perMinute(minute: number): number;
}

/** De `from` a `to` horas. Con `compact`, las horas en las que no hay nada miden la mitad. */
export function timeScale(
  from: number,
  to: number,
  hourHeight: number,
  compact: boolean,
  events: readonly Span[],
): TimeScale {
  const rows = Array.from({ length: Math.max(0, to - from) }, (_, i) => {
    const [start, end] = [(from + i) * 60, (from + i + 1) * 60];
    const quiet = compact && !events.some((e) => e.from < end && e.to > start);
    return quiet ? hourHeight / 2 : hourHeight;
  });
  const tops = rows.map((_, i) => rows.slice(0, i).reduce((sum, row) => sum + row, 0));
  const height = rows.reduce((sum, row) => sum + row, 0);
  const rowOf = (minute: number) =>
    Math.min(rows.length - 1, Math.max(0, Math.floor(minute / 60) - from));
  return {
    height,
    rows,
    offset(minute) {
      if (minute <= from * 60 || !rows.length) return 0;
      if (minute >= to * 60) return height;
      const row = rowOf(minute);
      return tops[row] + ((minute - (from + row) * 60) / 60) * rows[row];
    },
    minuteAt(offset) {
      const row = Math.max(0, tops.filter((top) => top <= offset).length - 1);
      return (from + row) * 60 + ((offset - (tops[row] ?? 0)) / (rows[row] || 1)) * 60;
    },
    perMinute: (minute) => (rows[rowOf(minute)] ?? hourHeight) / 60,
  };
}

/** El día y el minuto actuales, en esa zona horaria o en la del equipo. */
export function clock(now: Date, timeZone?: string): { day: string; minute: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || undefined,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return {
    day: `${parts['year']}-${parts['month']}-${parts['day']}`,
    minute: Number(parts['hour']) * 60 + Number(parts['minute']),
  };
}
