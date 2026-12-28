import { addDays } from '../calendar/date-utils';

export type SchedulerColor = 'primary' | 'info' | 'success' | 'warning' | 'destructive' | 'neutral';

/** Un evento de la agenda. Las horas son de pared, sin zona horaria: `'YYYY-MM-DDTHH:mm'`. */
export interface SchedulerEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  /** Un color de la librería, o cualquiera de CSS para tus propias categorías. */
  color?: SchedulerColor | (string & {});
  /** Segunda línea, cuando hay sitio: el lugar o con quién es. */
  detail?: string;
  /** La columna en la que va, si la agenda tiene `resources`. */
  resourceId?: string;
  /** `muted` lo atenúa y `cancelled` además lo tacha. Con cualquiera de los dos deja libre su hora. */
  state?: 'muted' | 'cancelled';
  /** `false`: se ve igual, pero no ocupa su hora. */
  busy?: boolean;
  /** Minutos de descanso que pide antes del siguiente. Se dibujan rayados. */
  buffer?: number;
}

/** Una columna de la vista de día: una persona, una sala, un equipo. */
export interface SchedulerResource {
  id: string;
  label: string;
}

/** Un tramo en el que no se puede reservar: un feriado, una reunión, un mantenimiento. */
export interface SchedulerBlock {
  id: string;
  start: string;
  end: string;
  label?: string;
  /** Sin él, vale para todas las columnas. */
  resourceId?: string;
  /** Ocupa su hora sin dibujarse: por ejemplo, un evento que un filtro dejó fuera. */
  hidden?: boolean;
}

/** Un hueco elegido. */
export interface SchedulerSlot {
  /** `'YYYY-MM-DDTHH:mm'` */
  start: string;
  /** La columna, si la agenda tiene `resources`. */
  resourceId?: string;
}

/** Un evento colocado en su día. Los minutos se cuentan desde las 00:00. */
export interface PlacedEvent {
  event: SchedulerEvent;
  from: number;
  to: number;
  /** Carril que ocupa, y en cuántos se reparte el ancho. */
  lane: number;
  lanes: number;
}

const DAY = 24 * 60;

/** Minutos desde las 00:00 de `day` hasta ese instante, sin salirse del día. */
export function minutesWithin(dateTime: string, day: string): number {
  const date = dateTime.slice(0, 10);
  if (date < day) return 0;
  if (date > day) return DAY;
  return Number(dateTime.slice(11, 13)) * 60 + Number(dateTime.slice(14, 16));
}

/** Los eventos que tocan ese día, por hora de inicio. Uno que termina a las 00:00 no pisa el siguiente. */
export function eventsOn(events: readonly SchedulerEvent[], day: string): SchedulerEvent[] {
  const next = `${addDays(day, 1)}T00:00`;
  return events
    .filter((e) => e.start < next && (e.end > `${day}T00:00` || e.start.slice(0, 10) === day))
    .sort((a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end));
}

/**
 * Reparte en carriles los eventos que coinciden, para que se vean lado a lado. Los que no coinciden con
 * nadie ocupan todo el ancho.
 */
export function placeDay(events: readonly SchedulerEvent[], day: string): PlacedEvent[] {
  const placed: PlacedEvent[] = [];
  /** Grupo de eventos encadenados por coincidencias; comparten el número de carriles. */
  let group: PlacedEvent[] = [];
  let groupEnd = 0;
  const closeGroup = () => {
    const lanes = Math.max(0, ...group.map((p) => p.lane + 1));
    group.forEach((p) => (p.lanes = lanes));
    group = [];
  };

  for (const event of eventsOn(events, day)) {
    const from = minutesWithin(event.start, day);
    // Muy corto no se podría leer ni pulsar.
    const to = Math.min(DAY, Math.max(from + 20, minutesWithin(event.end, day)));
    if (from >= groupEnd) closeGroup();
    const busy = new Set(group.filter((p) => p.to > from).map((p) => p.lane));
    let lane = 0;
    while (busy.has(lane)) lane++;
    const item = { event, from, to, lane, lanes: 1 };
    group.push(item);
    placed.push(item);
    groupEnd = Math.max(from >= groupEnd ? 0 : groupEnd, to);
  }
  closeGroup();
  return placed;
}
