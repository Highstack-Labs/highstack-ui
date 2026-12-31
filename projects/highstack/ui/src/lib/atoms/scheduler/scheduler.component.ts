import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_DIVIDER, PANEL_SURFACE } from '../../shared/panel-styles';
import { TONE, TONE_SOFT, TONE_TEXT, Tone } from '../../shared/tone-styles';
import { ButtonComponent } from '../button/button.component';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  fullDateLabel,
  monthLabel,
  resolveWeekStart,
  startOfMonth,
  today,
  weekday,
  weekdayLabels,
} from '../calendar/date-utils';
import { IconComponent } from '../icon/icon.component';
import { iconChevronLeft, iconChevronRight } from '../icon/icons';
import { SegmentedComponent } from '../segmented/segmented.component';
import { HourFormat, formatTimeForDisplay, resolveHourFormat } from '../timepicker/time-utils';
import {
  SchedulerOpenHours,
  blocksOn,
  busySpans,
  clock,
  isBusy,
  offerSlots,
  openSpans,
  subtract,
  timeScale,
} from './availability';
import {
  PlacedEvent,
  SchedulerBlock,
  SchedulerEvent,
  SchedulerResource,
  SchedulerSlot,
  eventsOn,
  minutesWithin,
  placeDay,
} from './schedule';

export type { SchedulerOpenHours } from './availability';
export type {
  SchedulerBlock,
  SchedulerColor,
  SchedulerEvent,
  SchedulerResource,
  SchedulerSlot,
} from './schedule';
export type SchedulerView = 'month' | 'week' | 'day';
export type SchedulerSize = 'sm' | 'md' | 'lg';

/** Cuántos eventos caben en un día de la vista de mes. */
const PER_DAY = 3;
/** Ancho de la columna de horas (`w-14`), en px. */
const HOURS_WIDTH = 56;
/** Alto de una hora (rem). */
const HOUR: Record<SchedulerSize, number> = { sm: 2.25, md: 3, lg: 6 };
/** Lo menos que mide un hueco que se pulsa (rem): 24 px, para acertarle con el dedo. */
const SLOT_HEIGHT = 1.5;

/**
 * Agenda con vista de mes, semana y día. Los eventos que coinciden se reparten el ancho, y las horas
 * visibles se amplían solas si alguno queda fuera.
 *
 * @example
 * ```html
 * <ui-scheduler [events]="citas()" (eventSelect)="abrir($event)" (slotSelect)="nueva($event)" />
 * ```
 * ```ts
 * citas = signal<SchedulerEvent[]>([
 *   { id: '1', title: 'Demo', start: '2026-08-14T09:30', end: '2026-08-14T10:30', color: 'info' },
 * ]);
 * ```
 *
 * Con `resources`, el día tiene una columna por persona o sala; con `openHours`, `blocks` y
 * `freeSlots` solo se ofrece lo que de verdad se puede reservar:
 * ```html
 * <ui-scheduler view="day" freeSlots [resources]="equipo" [openHours]="horario()"
 *   [blocks]="feriados()" [events]="citas()" (slotPick)="nueva($event.start, $event.resourceId)" />
 * ```
 */
@Component({
  selector: 'ui-scheduler',
  templateUrl: './scheduler.component.html',
  imports: [ButtonComponent, IconComponent, SegmentedComponent],
  host: { class: 'block' },
})
export class SchedulerComponent {
  readonly events = input<readonly SchedulerEvent[]>([]);
  /** Día alrededor del que se muestra la vista, `'YYYY-MM-DD'`. */
  readonly date = model<string>(today());
  readonly view = model<SchedulerView>('week');
  /** Horas visibles en semana y día, de 0 a 24. */
  readonly startHour = input(8);
  readonly endHour = input(19);
  /** A cuántos minutos se ajusta un clic en un hueco. */
  readonly slotMinutes = input(30);
  readonly locale = input<string>('es-MX');
  readonly weekStartsOn = input<number | undefined>(undefined);
  readonly hourFormat = input<HourFormat>('auto');
  /** `lg` da el doble de alto a cada hora, para citas cortas con varias líneas. */
  readonly size = input<SchedulerSize>('md');
  /** Una columna por cada uno en la vista de día. En semana y mes se ven todos juntos. */
  readonly resources = input<readonly SchedulerResource[]>([]);
  readonly blocks = input<readonly SchedulerBlock[]>([]);
  /** Lo que queda fuera se ve sombreado. Sin él, todo está abierto. */
  readonly openHours = input<SchedulerOpenHours | undefined>(undefined);
  /** Ofrece solo los huecos libres, como botones: también se llega a ellos con el teclado. */
  readonly freeSlots = input(false, { transform: booleanAttribute });
  /** Con `freeSlots`, el primer momento que se puede reservar: `'YYYY-MM-DDTHH:mm'`. */
  readonly firstSlot = input('');
  /** Las horas sin eventos miden la mitad, para que un día tranquilo quepa en la pantalla. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Zona horaria (IANA) de «hoy» y de la línea de la hora actual. Por defecto, la del equipo. */
  readonly timeZone = input('');
  /** Quita la barra de arriba, si la app ya tiene la suya. */
  readonly hideToolbar = input(false, { transform: booleanAttribute });

  readonly eventSelect = output<SchedulerEvent>();
  /** Clic en un hueco: `'YYYY-MM-DDTHH:mm'`. */
  readonly slotSelect = output<string>();
  /** Lo mismo que `slotSelect`, con la columna. Usa uno de los dos. */
  readonly slotPick = output<SchedulerSlot>();

  protected readonly iconPrev = iconChevronLeft;
  protected readonly iconNext = iconChevronRight;
  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly perDay = PER_DAY;
  protected readonly views = [
    { value: 'month', label: 'Mes' },
    { value: 'week', label: 'Semana' },
    { value: 'day', label: 'Día' },
  ];

  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  /** Se actualiza cada minuto, para mover la línea de la hora actual. */
  private readonly now = signal(new Date());

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));

    // Si la semana no cabe, empieza en el día elegido. Al observar el tamaño, también acierta cuando
    // la agenda estaba oculta.
    afterRenderEffect((onCleanup) => {
      const box = this.scroller()?.nativeElement;
      const index = this.weekDays().indexOf(this.date());
      if (!box || this.view() !== 'week' || typeof ResizeObserver !== 'function') return;
      const observer = new ResizeObserver(() => {
        const day = box.querySelectorAll<HTMLElement>('[data-day]')[index];
        if (day) box.scrollLeft = day.offsetLeft - HOURS_WIDTH;
      });
      observer.observe(box);
      onCleanup(() => observer.disconnect());
    });
  }

  private readonly weekStart = computed(
    () => this.weekStartsOn() ?? resolveWeekStart(this.locale()),
  );
  protected readonly weekdays = computed(() => weekdayLabels(this.locale(), this.weekStart()));
  private readonly clock = computed(() => clock(this.now(), this.timeZone()));
  private readonly today = computed(() => this.clock().day);

  protected readonly heading = computed(() => {
    const date = this.date();
    if (this.view() === 'month') return monthLabel(date, this.locale());
    if (this.view() === 'day') return fullDateLabel(date, this.locale());
    const days = this.weekDays();
    return new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium', timeZone: 'UTC' })
      .formatRange(utc(days[0]), utc(days[6]))
      .replace(/ de /g, ' ');
  });

  private readonly weekDays = computed(() => {
    const offset = (weekday(this.date()) - this.weekStart() + 7) % 7;
    return Array.from({ length: 7 }, (_, i) => addDays(this.date(), i - offset));
  });

  // --- Mes ---

  protected readonly month = computed(() => {
    const month = startOfMonth(this.date());
    const days = buildMonthGrid(month, this.weekStart());
    // La sexta semana solo se pinta si el mes llega hasta ella.
    const shown = startOfMonth(days[35]) === month ? days : days.slice(0, 35);
    return shown.map((day) => {
      const events = eventsOn(this.events(), day);
      const fits = events.length <= PER_DAY ? PER_DAY : PER_DAY - 1;
      return {
        day,
        number: Number(day.slice(8)),
        name: fullDateLabel(day, this.locale()),
        outside: startOfMonth(day) !== month,
        isToday: day === this.today(),
        events: events.slice(0, fits),
        more: Math.max(0, events.length - fits),
      };
    });
  });

  // --- Semana y día ---

  /** La vista de día, con una columna por cada uno. */
  protected readonly byResource = computed(
    () => this.view() === 'day' && this.resources().length > 0,
  );
  private readonly placed = computed(() => {
    const [events, date] = [this.events(), this.date()];
    if (this.byResource()) {
      return this.resources().map((resource) => ({
        day: date,
        resource,
        events: placeDay(
          events.filter((e) => e.resourceId === resource.id),
          date,
        ),
      }));
    }
    const days = this.view() === 'day' ? [date] : this.weekDays();
    return days.map((day) => ({ day, resource: undefined, events: placeDay(events, day) }));
  });

  protected readonly columns = computed(() => {
    const short = new Intl.DateTimeFormat(this.locale(), { weekday: 'short', timeZone: 'UTC' });
    const [scale, hours] = [this.scale(), this.openHours()];
    const { from, to } = this.range();
    const visible = { from: from * 60, to: to * 60 };
    return this.placed().map(({ day, resource, events }) => {
      const open = hours ? openSpans(hours, day, resource?.id) : [{ from: 0, to: 24 * 60 }];
      const blocks = blocksOn(this.blocks(), day, resource?.id);
      const name = fullDateLabel(day, this.locale());
      return {
        key: resource ? resource.id : day,
        day,
        resource,
        weekday: short.format(utc(day)),
        number: Number(day.slice(8)),
        name,
        isToday: day === this.today(),
        events,
        closed: subtract([visible], open).map((span) => this.place(span)),
        blocks: blocks
          .filter(({ block }) => !block.hidden)
          .flatMap(({ block, ...span }) => {
            const shown = {
              from: Math.max(span.from, visible.from),
              to: Math.min(span.to, visible.to),
            };
            return shown.to > shown.from ? [{ block, ...this.place(shown) }] : [];
          }),
        rests: events
          .filter(({ event, to }) => event.buffer && isBusy(event) && to < visible.to)
          .map(({ event, to }) => ({
            id: event.id,
            label: `Descanso de ${event.buffer} min`,
            ...this.place({ from: to, to: Math.min(to + event.buffer!, visible.to) }),
          })),
        slots: this.freeSlots()
          ? offerSlots(
              open.map((o) => ({
                from: Math.max(o.from, visible.from),
                to: Math.min(o.to, visible.to),
              })),
              subtract(open, [
                ...busySpans(
                  events.map((e) => e.event),
                  day,
                ),
                ...blocks,
              ]),
              this.slotMinutes(),
              (minute) => slotBucket(scale.perMinute(minute)),
              this.firstSlot() ? minutesWithin(this.firstSlot(), day) : 0,
            )
              .map((slot) => ({ ...this.place(slot), start: `${day}T${clockTime(slot.from)}` }))
              .map((slot) => ({
                ...slot,
                label: `Libre${resource ? `, ${resource.label}` : ''}, ${name}, ${this.time(slot.start)}`,
              }))
          : [],
      };
    });
  });

  /** De qué hora a qué hora se ve: lo pedido, o más si algún evento queda fuera. */
  private readonly range = computed(() => {
    const events = this.placed().flatMap((c) => c.events);
    const from = Math.min(this.startHour(), ...events.map((e) => Math.floor(e.from / 60)));
    const to = Math.max(this.endHour(), ...events.map((e) => Math.ceil(e.to / 60)));
    return { from, to };
  });
  protected readonly scale = computed(() => {
    const { from, to } = this.range();
    const events = this.placed().flatMap((c) => c.events);
    return timeScale(from, to, HOUR[this.size()], this.compact(), events);
  });
  protected readonly hours = computed(() => {
    const { from, to } = this.range();
    // Solo la hora: «10 a.m.» en vez de «10:00 a.m.», que no cabe en su columna.
    const twelve = resolveHourFormat(this.hourFormat(), this.locale()) === 12;
    const format = new Intl.DateTimeFormat(this.locale(), {
      timeZone: 'UTC',
      ...(twelve
        ? { hour: 'numeric', hour12: true }
        : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    });
    return Array.from({ length: to - from }, (_, i) => ({
      hour: from + i,
      height: this.scale().rows[i],
      label: format.format(new Date(Date.UTC(2026, 0, 1, from + i))),
    }));
  });

  /** Dónde va un tramo del día, en rem. */
  private place({ from, to }: { from: number; to: number }) {
    const top = this.scale().offset(from);
    return { top, height: this.scale().offset(to) - top };
  }
  protected box({ from, to, lane, lanes }: PlacedEvent) {
    const { top, height } = this.place({ from, to });
    return {
      top: `${top}rem`,
      height: `calc(${height}rem - 2px)`,
      left: `calc(${(lane / lanes) * 100}% + 2px)`,
      width: `calc(${100 / lanes}% - 4px)`,
    };
  }
  protected readonly nowLine = computed(() => {
    const { minute } = this.clock();
    const { from, to } = this.range();
    return minute >= from * 60 && minute <= to * 60 ? this.scale().offset(minute) : null;
  });

  /** Si en el alto del evento cabe ese número de líneas, además del título. */
  protected fits(item: PlacedEvent, lines: number): boolean {
    return this.place(item).height >= (this.size() === 'lg' ? 1.4 + lines : 0.75 + 1.5 * lines);
  }

  protected time(value: string): string {
    return formatTimeForDisplay(value.slice(-5), {
      locale: this.locale(),
      hourFormat: this.hourFormat(),
    });
  }
  /** Nombre completo para el lector de pantalla: título, día y horas. */
  protected describe(event: SchedulerEvent): string {
    const day = fullDateLabel(event.start.slice(0, 10), this.locale());
    const who = this.byResource()
      ? this.resources().find((resource) => resource.id === event.resourceId)?.label
      : undefined;
    const hours = `de ${this.time(event.start)} a ${this.time(event.end)}`;
    return [event.title, who, day, hours, event.state === 'cancelled' && 'cancelado']
      .filter(Boolean)
      .join(', ');
  }

  // --- Acciones ---

  protected move(step: number) {
    const date = this.date();
    this.date.set(
      this.view() === 'month'
        ? addMonths(date, step)
        : addDays(date, step * (this.view() === 'week' ? 7 : 1)),
    );
  }
  protected goToday() {
    this.date.set(this.today());
  }
  protected openDay(day: string) {
    this.date.set(day);
    this.view.set('day');
  }
  protected onView(view: string) {
    this.view.set(view as SchedulerView);
  }

  /** Un clic en cualquier punto de la columna. Con `freeSlots` solo cuentan los botones. */
  protected onSlot(event: MouseEvent, day: string, resourceId?: string) {
    if (this.freeSlots()) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const { from, to } = this.range();
    const step = this.slotMinutes();
    const scale = this.scale();
    const raw = scale.minuteAt(((event.clientY - box.top) / (box.height || 1)) * scale.height);
    const snapped = from * 60 + Math.floor((raw - from * 60) / step) * step;
    this.pick(
      `${day}T${clockTime(Math.min(to * 60 - step, Math.max(from * 60, snapped)))}`,
      resourceId,
    );
  }
  protected pick(start: string, resourceId?: string) {
    this.slotSelect.emit(start);
    this.slotPick.emit(resourceId === undefined ? { start } : { start, resourceId });
  }

  // --- Clases ---

  protected readonly surfaceClasses = `overflow-hidden rounded-xl ${PANEL_SURFACE}`;
  protected readonly lineClasses = PANEL_DIVIDER;
  protected eventClasses(event: SchedulerEvent): string {
    return `cursor-pointer overflow-hidden rounded-md text-left ${this.small() ? 'text-[0.6875rem] leading-[0.9375rem]' : 'text-xs'} ${TONE[(event.color ?? 'primary') as Tone] ?? ''} ${event.state ? 'opacity-60' : ''} ${event.state === 'cancelled' ? 'line-through' : ''} ${TONE_SOFT} ${TONE_TEXT} ${CONTROL_FOCUS}`;
  }
  /** Un color propio hace de tono: los acabados salen de él, como con los de la librería. */
  protected toneOf(event: SchedulerEvent): Record<string, string> | null {
    const color = event.color ?? 'primary';
    if (color in TONE) return null;
    return Object.fromEntries(['--tone', '--wash', '--edge', '--ink'].map((name) => [name, color]));
  }
  /** Los eventos cortos centran su única línea: con relleno arriba y abajo se cortaría. */
  protected boxClasses(item: PlacedEvent): string {
    const inset = !this.fits(item, 1) ? 'justify-center' : this.small() ? 'py-0.5' : 'py-1';
    return `absolute flex flex-col ${this.small() ? 'px-1.5' : 'px-2'} ${inset}`;
  }
  protected numberClasses(isToday: boolean): string {
    return `inline-flex ${this.small() ? 'size-6 text-[0.6875rem]' : 'size-7 text-xs'} cursor-pointer items-center justify-center rounded-full font-medium tabular-nums transition-colors ${CONTROL_FOCUS} ${isToday ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]' : 'hover:bg-[color-mix(in_oklab,var(--color-foreground)_7%,transparent)]'}`;
  }
  protected readonly slotClasses = `group absolute inset-x-0 cursor-pointer px-2 text-left text-xs font-medium text-transparent transition-colors hover:bg-[color-mix(in_oklab,var(--color-primary)_9%,transparent)] hover:text-[color-mix(in_oklab,var(--color-primary),var(--color-foreground)_var(--primary-ink,0%))] focus-visible:text-[color-mix(in_oklab,var(--color-primary),var(--color-foreground)_var(--primary-ink,0%))] ${CONTROL_FOCUS}`;
  protected readonly blockClasses =
    'absolute inset-x-0.5 overflow-hidden rounded-md border-[length:var(--hairline,1px)] border-dashed border-[color-mix(in_oklab,var(--color-foreground)_22%,transparent)] bg-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_6%)] px-2 py-1 text-xs text-[var(--color-muted-foreground)]';
  protected readonly moreClasses = `cursor-pointer rounded-[5px] px-1.5 text-left text-[0.6875rem] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] ${CONTROL_FOCUS}`;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** `'HH:mm'` de un minuto del día. */
const clockTime = (minute: number) => `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
/** Los minutos que hacen falta, a esa escala, para que un hueco se pueda pulsar. */
const slotBucket = (remPerMinute: number) =>
  [5, 10, 15, 20, 30].find((minutes) => minutes * remPerMinute >= SLOT_HEIGHT - 1e-6) ?? 60;

function utc(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}
