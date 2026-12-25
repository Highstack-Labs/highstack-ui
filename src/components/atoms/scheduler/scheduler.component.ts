import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_DIVIDER, PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { TONE, TONE_SOFT, TONE_TEXT } from '../../shared/tone-styles';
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
import { PlacedEvent, SchedulerEvent, eventsOn, placeDay } from './schedule';

export type { SchedulerColor, SchedulerEvent } from './schedule';
export type SchedulerView = 'month' | 'week' | 'day';
export type SchedulerSize = 'sm' | 'md';

/** Cuántos eventos caben en un día de la vista de mes. */
const PER_DAY = 3;
/** Ancho de la columna de horas (`w-14`), en px. */
const HOURS_WIDTH = 56;
/** Alto de una hora (rem). */
const HOUR: Record<SchedulerSize, number> = { sm: 2.25, md: 3 };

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
  readonly size = input<SchedulerSize>('md');

  readonly eventSelect = output<SchedulerEvent>();
  /** Clic en un hueco: `'YYYY-MM-DDTHH:mm'`. */
  readonly slotSelect = output<string>();

  protected readonly iconPrev = iconChevronLeft;
  protected readonly iconNext = iconChevronRight;
  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly hourHeight = computed(() => HOUR[this.size()]);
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
  private readonly today = computed(() => {
    this.now();
    return today();
  });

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

  protected readonly columns = computed(() => {
    const days = this.view() === 'day' ? [this.date()] : this.weekDays();
    const short = new Intl.DateTimeFormat(this.locale(), { weekday: 'short', timeZone: 'UTC' });
    return days.map((day) => ({
      day,
      weekday: short.format(utc(day)),
      number: Number(day.slice(8)),
      name: fullDateLabel(day, this.locale()),
      isToday: day === this.today(),
      events: placeDay(this.events(), day),
    }));
  });

  /** De qué hora a qué hora se ve: lo pedido, o más si algún evento queda fuera. */
  private readonly range = computed(() => {
    const events = this.columns().flatMap((c) => c.events);
    const from = Math.min(this.startHour(), ...events.map((e) => Math.floor(e.from / 60)));
    const to = Math.max(this.endHour(), ...events.map((e) => Math.ceil(e.to / 60)));
    return { from, to };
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
      label: format.format(new Date(Date.UTC(2026, 0, 1, from + i))),
    }));
  });

  /** Posición vertical en rem de un minuto del día. */
  private offset(minutes: number): number {
    return (minutes / 60 - this.range().from) * this.hourHeight();
  }
  protected box({ from, to, lane, lanes }: PlacedEvent) {
    return {
      top: `${this.offset(from)}rem`,
      height: `calc(${this.offset(to) - this.offset(from)}rem - 2px)`,
      left: `calc(${(lane / lanes) * 100}% + 2px)`,
      width: `calc(${100 / lanes}% - 4px)`,
    };
  }
  protected readonly nowLine = computed(() => {
    const now = this.now();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const { from, to } = this.range();
    return minutes >= from * 60 && minutes <= to * 60 ? this.offset(minutes) : null;
  });

  /** Si en el alto del evento cabe ese número de líneas, además del título. */
  protected fits({ from, to }: PlacedEvent, lines: number): boolean {
    return ((to - from) / 60) * this.hourHeight() >= 0.75 + 1.5 * lines;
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
    return `${event.title}, ${day}, de ${this.time(event.start)} a ${this.time(event.end)}`;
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
    this.date.set(today());
  }
  protected openDay(day: string) {
    this.date.set(day);
    this.view.set('day');
  }
  protected onView(view: string) {
    this.view.set(view as SchedulerView);
  }

  protected onSlot(event: MouseEvent, day: string) {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const { from, to } = this.range();
    const step = this.slotMinutes();
    const total = (to - from) * 60;
    const raw = ((event.clientY - box.top) / (box.height || 1)) * total;
    const minutes = from * 60 + Math.min(total - step, Math.max(0, Math.floor(raw / step) * step));
    const pad = (n: number) => String(n).padStart(2, '0');
    this.slotSelect.emit(`${day}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
  }

  // --- Clases ---

  protected readonly surfaceClasses = `overflow-hidden rounded-2xl ${PANEL_SURFACE} ${PANEL_REST}`;
  protected readonly lineClasses = PANEL_DIVIDER;
  protected eventClasses(event: SchedulerEvent): string {
    return `cursor-pointer overflow-hidden rounded-lg text-left ${this.small() ? 'text-[0.6875rem] leading-[0.9375rem]' : 'text-xs'} ${TONE[event.color ?? 'primary']} ${TONE_SOFT} ${TONE_TEXT} ${CONTROL_FOCUS}`;
  }
  /** Los eventos cortos centran su única línea: con relleno arriba y abajo se cortaría. */
  protected boxClasses(item: PlacedEvent): string {
    const inset = !this.fits(item, 1) ? 'justify-center' : this.small() ? 'py-0.5' : 'py-1';
    return `absolute flex flex-col ${this.small() ? 'px-1.5' : 'px-2'} ${inset}`;
  }
  protected numberClasses(isToday: boolean): string {
    return `inline-flex ${this.small() ? 'size-6 text-[0.6875rem]' : 'size-7 text-xs'} cursor-pointer items-center justify-center rounded-full font-medium tabular-nums transition-colors ${CONTROL_FOCUS} ${isToday ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]' : 'hover:bg-[color-mix(in_oklab,var(--color-foreground)_7%,transparent)]'}`;
  }
  protected readonly moreClasses = `cursor-pointer rounded-md px-1.5 text-left text-[0.6875rem] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] ${CONTROL_FOCUS}`;
}

function utc(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}
