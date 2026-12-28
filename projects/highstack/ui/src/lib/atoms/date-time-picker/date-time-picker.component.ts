import {
  Component,
  computed,
  forwardRef,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CalendarComponent } from '../calendar/calendar.component';
import { isValidIso, today } from '../calendar/date-utils';
import { InputComponent } from '../input/input.component';
import { TimeColumnsComponent } from '../timepicker/time-columns.component';
import {
  HourFormat,
  formatTimeForDisplay,
  isValidIsoTime,
  now,
  stepOptions,
  toIsoTime,
} from '../timepicker/time-utils';
import { CONTROL_FOCUS, CONTROL_PIECE } from '../../shared/field-styles';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { PANEL_DIVIDER } from '../../shared/panel-styles';
import { PickerBase } from '../../shared/picker-base';
import { IconComponent } from '../icon/icon.component';
import { iconCalendarClock, iconClose } from '../icon/icons';

let nextId = 0;

/**
 * Selector de fecha y hora en un solo campo: el calendario y las columnas de la hora, lado a lado.
 *
 * El valor es `'YYYY-MM-DDTHH:mm'`, la hora de pared sin zona horaria: el mismo formato que
 * `<input type="datetime-local">`. Siempre está completo: al elegir el día se propone una hora.
 *
 * @example
 * ```html
 * <ui-date-time-picker label="Cita" defaultTime="09:00" [minuteStep]="15" [(value)]="cita" />
 * ```
 * ```ts
 * cita = signal(''); // '2026-08-14T09:00'
 * ```
 */
@Component({
  selector: 'ui-date-time-picker',
  templateUrl: './date-time-picker.component.html',
  imports: [
    IconComponent,
    CalendarComponent,
    InputComponent,
    OverlayPortalDirective,
    TimeColumnsComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateTimePickerComponent),
      multi: true,
    },
  ],
})
export class DateTimePickerComponent extends PickerBase {
  protected readonly iconCalendarClock = iconCalendarClock;
  protected readonly iconClose = iconClose;

  readonly placeholder = input<string>('Elige fecha y hora');
  readonly id = input<string>(`ui-date-time-picker-${nextId++}`);

  /** 0 = domingo. Si no se pasa, se deriva del locale. */
  readonly weekStartsOn = input<number | undefined>(undefined);
  /** 12, 24, o `'auto'` para derivarlo del locale. */
  readonly hourFormat = input<HourFormat>('auto');
  readonly minuteStep = input(5, { transform: numberAttribute });
  /** Hora que se propone al elegir el día, `'HH:mm'`. Sin ella, la actual. */
  readonly defaultTime = input<string>('');
  /** Días que no se pueden elegir. Recibe `'YYYY-MM-DD'`. */
  readonly dateDisabled = input<((date: string) => boolean) | undefined>(undefined);
  /** Horas que no se pueden elegir. Recibe el valor completo, `'YYYY-MM-DDTHH:mm'`. */
  readonly timeDisabled = input<((dateTime: string) => boolean) | undefined>(undefined);

  private readonly columns = viewChild(TimeColumnsComponent);

  private readonly selected = computed(() => this.normalize(this.value()));
  protected readonly date = computed(() => this.selected().slice(0, 10));
  protected readonly time = computed(() => this.selected().slice(11));
  /** Día que se ve al abrir; también al que se aplica una hora elegida sin haber tocado el calendario. */
  protected readonly startDate = signal('');

  protected readonly text = computed(() => {
    if (!this.selected()) return '';
    const date = new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium', timeZone: 'UTC' })
      .format(new Date(`${this.date()}T12:00:00Z`))
      .replace(/ de /g, ' ');
    const time = formatTimeForDisplay(this.time(), {
      locale: this.locale(),
      hourFormat: this.hourFormat(),
    });
    return `${date}, ${time}`;
  });

  // --- Límites ---

  private readonly from = computed(() => this.low());
  /** Un límite sin hora incluye el día entero. */
  private readonly to = computed(() => {
    const high = this.high();
    return high.length === 10 ? `${high}T23:59` : high;
  });
  protected readonly minDate = computed(() => this.from().slice(0, 10));
  protected readonly maxDate = computed(() => this.to().slice(0, 10));

  private isAllowed(date: string, time: string): boolean {
    const [value, from, to] = [`${date}T${time}`, this.from(), this.to()];
    return !(from && value < from) && !(to && value > to) && !this.timeDisabled()?.(value);
  }

  protected readonly isTimeDisabled = (time: string) =>
    !this.isAllowed(this.date() || this.startDate(), time);

  /** Un día también se bloquea si no le queda ninguna hora libre. */
  protected readonly isDateDisabled = computed(() => {
    const [blocked, times] = [this.dateDisabled(), this.timeDisabled()];
    const edges = [this.minDate(), this.maxDate()];
    return (date: string) =>
      !!blocked?.(date) || ((!!times || edges.includes(date)) && !this.freeTime(date, '00:00'));
  });

  /** La hora pedida si está libre; si no, la siguiente libre de ese día, o la primera. */
  private freeTime(date: string, wanted: string): string {
    if (this.isAllowed(date, wanted)) return wanted;
    const minutes = stepOptions(this.minuteStep());
    const all = Array.from({ length: 24 }, (_, h) => minutes.map((m) => toIsoTime(h, m))).flat();
    const free = all.filter((time) => this.isAllowed(date, time));
    return free.find((time) => time > wanted) ?? free[0] ?? '';
  }

  // --- Elegir ---

  protected pickDate(date: string) {
    this.apply(date, this.time() || this.defaultTime() || now(this.minuteStep()));
  }

  protected pickTime(time: string) {
    this.apply(this.date() || this.startDate(), time);
  }

  private apply(date: string, wanted: string) {
    const time = this.freeTime(date, wanted);
    if (!time) return;
    const first = !this.selected();
    this.save(`${date}T${time}`);
    // La hora propuesta puede haber quedado fuera de la vista de su columna.
    if (first) setTimeout(() => this.columns()?.scrollToSelected());
  }

  protected override normalize(value: unknown): string {
    if (typeof value !== 'string') return '';
    // Se aceptan segundos ('…T09:00:00'), que es como llegan muchas API; aquí no se usan.
    const [, date, time] =
      /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value) ?? [];
    return date && isValidIso(date) && isValidIsoTime(time) ? `${date}T${time}` : '';
  }

  protected override onOpen() {
    const [now, low, high] = [today(), this.minDate(), this.maxDate()];
    this.startDate.set(low && now < low ? low : high && now > high ? high : now);
  }

  protected override focusTarget(panel: HTMLElement) {
    this.columns()?.scrollToSelected();
    return panel.querySelector<HTMLElement>('[data-date][tabindex="0"]');
  }

  protected onTimeKeydown(event: KeyboardEvent) {
    this.columns()?.onKeydown(event);
  }

  // --- Clases ---

  /** El calendario trae su propio marco; aquí el marco es el del panel. */
  protected readonly calendarClasses =
    '[&>div]:rounded-none [&>div]:border-0 [&>div]:bg-transparent max-sm:mx-auto';
  /** En pantallas anchas, las horas van al lado y miden lo mismo que el calendario. */
  protected readonly timeClasses = computed(
    () =>
      `justify-center [--time-height:8.5rem] max-sm:border-t-[length:var(--hairline,1px)] sm:border-l-[length:var(--hairline,1px)] ${this.size() === 'sm' ? 'p-2 sm:[--time-height:14.5rem]' : 'p-3 sm:[--time-height:18.5rem]'} ${PANEL_DIVIDER}`,
  );
  protected readonly footerClasses = `flex items-center justify-between gap-3 border-t-[length:var(--hairline,1px)] py-2.5 pr-3 pl-4 ${PANEL_DIVIDER}`;
  protected readonly doneClasses = `shrink-0 cursor-pointer rounded-lg px-3 py-1 text-xs font-medium ${CONTROL_PIECE} ${CONTROL_FOCUS}`;
}
