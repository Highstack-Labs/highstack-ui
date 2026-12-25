import { Component, computed, forwardRef, input, model } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase } from '../../shared/field-base';
import { FieldMessageComponent } from '../../shared/field-message.component';
import { PANEL_DIVIDER, PANEL_SURFACE } from '../../shared/panel-styles';
import { ButtonComponent } from '../button/button.component';
import { resolveWeekStart } from '../calendar/date-utils';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownTriggerDirective,
} from '../dropdown/dropdown.component';
import { IconComponent } from '../icon/icon.component';
import { iconClose, iconCopy, iconPlus } from '../icon/icons';
import { SwitchComponent } from '../switch/switch.component';
import { HourFormat } from '../timepicker/time-utils';
import { TimepickerComponent } from '../timepicker/timepicker.component';
import { HoursRange, WeeklyHours, nextRange, weeklyHoursErrors } from './weekly-hours';

export { type HoursRange, type WeeklyHours, weeklyHoursErrors } from './weekly-hours';

const WORKDAYS = [1, 2, 3, 4, 5];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

let nextId = 0;

/**
 * Horario de atención: qué días se abre y a qué horas, con varios tramos por día para la pausa del
 * mediodía.
 *
 * @example
 * ```html
 * <ui-weekly-hours label="Horario" [(value)]="horario" />
 * ```
 * ```ts
 * // 0 es domingo; un día que no está, está cerrado.
 * horario = signal<WeeklyHours>({ 1: [{ start: '09:00', end: '18:00' }] });
 * ```
 */
@Component({
  selector: 'ui-weekly-hours',
  templateUrl: './weekly-hours.component.html',
  imports: [
    ButtonComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownTriggerDirective,
    FieldMessageComponent,
    IconComponent,
    SwitchComponent,
    TimepickerComponent,
  ],
  host: { class: '@container block' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => WeeklyHoursComponent),
      multi: true,
    },
  ],
})
export class WeeklyHoursComponent extends FieldBase<WeeklyHours> implements ControlValueAccessor {
  readonly value = model<WeeklyHours>({});
  /** El tramo con que abre un día al encenderlo por primera vez. */
  readonly defaultRange = input<HoursRange>({ start: '09:00', end: '18:00' });
  readonly minuteStep = input(15);
  readonly hourFormat = input<HourFormat>('auto');
  readonly locale = input<string>('es-MX');
  /** 0 = domingo. Si no se pasa, se deriva del locale. */
  readonly weekStartsOn = input<number | undefined>(undefined);
  readonly id = input<string>(`ui-weekly-hours-${nextId++}`);

  protected readonly iconClose = iconClose;
  protected readonly iconCopy = iconCopy;
  protected readonly iconPlus = iconPlus;

  protected readonly days = computed(() => {
    const first = this.weekStartsOn() ?? resolveWeekStart(this.locale());
    const names = new Intl.DateTimeFormat(this.locale(), { weekday: 'long', timeZone: 'UTC' });
    const hours = this.value() ?? {};
    const errors = weeklyHoursErrors(hours);
    return ALL_DAYS.map((i) => {
      const day = (first + i) % 7;
      const ranges = hours[day] ?? [];
      // El 1 de enero de 2023 fue domingo.
      const name = names.format(Date.UTC(2023, 0, 1 + day));
      return {
        day,
        name: name[0].toUpperCase() + name.slice(1),
        ranges,
        error: errors[day] ?? '',
        next: nextRange(ranges),
      };
    });
  });

  /** Lo que tenía cada día antes de cerrarlo: al volver a abrirlo, no hay que escribirlo otra vez. */
  private readonly closed = new Map<number, readonly HoursRange[]>();

  protected toggle(day: number, open: boolean) {
    const ranges = this.value()?.[day] ?? [];
    if (!open) this.closed.set(day, ranges);
    this.save({ [day]: open ? (this.closed.get(day) ?? [this.defaultRange()]) : [] });
  }

  protected edit(day: number, index: number, change: Partial<HoursRange>) {
    this.save({
      [day]: this.value()[day].map((range, i) => (i === index ? { ...range, ...change } : range)),
    });
  }

  protected add(day: number, range: HoursRange) {
    this.save({ [day]: [...this.value()[day], range] });
  }

  protected remove(day: number, index: number) {
    this.save({ [day]: this.value()[day].filter((_, i) => i !== index) });
  }

  protected copy(day: number, to: 'workdays' | 'all') {
    const ranges = this.value()[day];
    const days = to === 'all' ? ALL_DAYS : WORKDAYS;
    this.save(Object.fromEntries(days.map((d) => [d, ranges.map((r) => ({ ...r }))])));
  }

  private save(change: WeeklyHours) {
    // Un día cerrado no se guarda: así dos horarios iguales tienen el mismo valor.
    const next = Object.fromEntries(
      Object.entries({ ...this.value(), ...change }).filter(([, ranges]) => ranges.length),
    );
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  protected readonly fieldSize = computed(() => (this.size() === 'lg' ? 'md' : 'sm'));
  // En un contenedor muy angosto se va el reloj: la hora completa importa más, y toda la caja abre.
  protected readonly timeClasses = computed(
    () =>
      `min-w-0 shrink @max-3xs:[&_button]:hidden @max-3xs:[&_ui-input>div]:px-1.5 ${this.size() === 'lg' ? 'w-32' : 'w-27'}`,
  );
  protected readonly listClasses = computed(
    () =>
      `overflow-hidden rounded-2xl ${PANEL_SURFACE} ${this.isDisabled() ? 'opacity-50' : ''} ${this.hasError() ? 'border-[var(--color-destructive)]' : ''}`,
  );
  protected readonly rowClasses = computed(
    () =>
      `flex flex-wrap items-start gap-x-3 gap-y-2 not-first:border-t-[length:var(--hairline,1px)] ${this.size() === 'sm' ? 'px-3 py-2' : 'px-4 py-3 @max-3xs:px-3'} ${PANEL_DIVIDER}`,
  );

  writeValue(value: WeeklyHours | null): void {
    this.value.set(value ?? {});
  }
}
