import { Component, ElementRef, computed, forwardRef, input, signal, viewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { addMonths, isValidIso, monthLabel, today } from '../calendar/date-utils';
import { InputComponent } from '../input/input.component';
import { CONTROL_FOCUS, CONTROL_PIECE } from '../../shared/field-styles';
import { slideOnChange } from '../../shared/motion';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { PANEL_ITEM_HOVER, PANEL_ROUND_KEY } from '../../shared/panel-styles';
import { PickerBase } from '../../shared/picker-base';
import { IconComponent } from '../icon/icon.component';
import {
  iconCalendar,
  iconChevronDown,
  iconChevronLeft,
  iconChevronRight,
  iconClose,
} from '../icon/icons';

/** Una celda del panel: un mes, o un año en la vista de años. */
interface PeriodCell {
  /** El mes `'YYYY-MM'` que se enfoca o se elige con ella. */
  month: string;
  label: string;
  name: string;
  selected: boolean;
  /** Es el mes o el año de hoy. */
  current: boolean;
  disabled: boolean;
}

const COLUMNS = 3;
const YEARS = 12;

let nextId = 0;

/**
 * Selector de mes y año: el periodo de un reporte, una nómina o un vencimiento.
 *
 * Al abrir muestra los doce meses; tocar el año pasa a una lista de años, para no ir de uno en uno.
 *
 * @example
 * ```html
 * <ui-month-picker label="Periodo" max="2026-12" [(value)]="periodo" />
 * ```
 * ```ts
 * periodo = signal(''); // 'YYYY-MM'
 * ```
 */
@Component({
  selector: 'ui-month-picker',
  templateUrl: './month-picker.component.html',
  imports: [IconComponent, InputComponent, OverlayPortalDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonthPickerComponent),
      multi: true,
    },
  ],
})
export class MonthPickerComponent extends PickerBase {
  protected readonly iconCalendar = iconCalendar;
  protected readonly iconChevronDown = iconChevronDown;
  protected readonly iconChevronLeft = iconChevronLeft;
  protected readonly iconChevronRight = iconChevronRight;
  protected readonly iconClose = iconClose;

  readonly placeholder = input<string>('Elige un mes');
  readonly id = input<string>(`ui-month-picker-${nextId++}`);
  /** Meses que no se pueden elegir, además de los que quedan fuera de `min` y `max`. */
  readonly monthDisabled = input<((month: string) => boolean) | undefined>(undefined);

  protected readonly view = signal<'months' | 'years'>('months');
  /** Mes con tabindex=0 (roving focus). También decide qué año se ve. */
  protected readonly focused = signal(thisMonth());

  private readonly selected = computed(() => this.normalize(this.value()));
  protected readonly text = computed(() => this.write(this.selected()));

  protected readonly year = computed(() => Number(this.focused().slice(0, 4)));
  private readonly firstYear = computed(() => this.year() - (this.year() % YEARS));
  protected readonly heading = computed(() =>
    this.view() === 'months'
      ? String(this.year())
      : `${this.firstYear()} – ${this.firstYear() + YEARS - 1}`,
  );

  private readonly cellsRef = viewChild<ElementRef<HTMLElement>>('cells');

  constructor() {
    super();
    const period = computed(() => (this.view() === 'months' ? this.year() : this.firstYear()));
    slideOnChange(period, () => {
      const cells = this.cellsRef();
      return cells ? [cells.nativeElement] : [];
    });
  }

  protected readonly rows = computed(() => {
    const cells = this.view() === 'months' ? this.monthCells() : this.yearCells();
    return Array.from({ length: cells.length / COLUMNS }, (_, r) =>
      cells.slice(r * COLUMNS, (r + 1) * COLUMNS),
    );
  });

  private readonly monthCells = computed<PeriodCell[]>(() => {
    const short = new Intl.DateTimeFormat(this.locale(), { month: 'short', timeZone: 'UTC' });
    return Array.from({ length: 12 }, (_, i) => {
      const month = `${pad(this.year(), 4)}-${pad(i + 1)}`;
      return {
        month,
        label: short.format(new Date(`${month}-15T12:00:00Z`)).replace('.', ''),
        name: this.write(month),
        selected: month === this.selected(),
        current: month === thisMonth(),
        disabled: this.isMonthDisabled(month),
      };
    });
  });

  private readonly yearCells = computed<PeriodCell[]>(() => {
    const [low, high] = [this.low().slice(0, 4), this.high().slice(0, 4)];
    return Array.from({ length: YEARS }, (_, i) => {
      const year = pad(this.firstYear() + i, 4);
      return {
        month: `${year}-${this.focused().slice(5)}`,
        label: year,
        name: year,
        selected: year === this.selected().slice(0, 4),
        current: year === thisMonth().slice(0, 4),
        disabled: (!!low && year < low) || (!!high && year > high),
      };
    });
  });

  private write(month: string): string {
    return month ? monthLabel(`${month}-01`, this.locale()) : '';
  }

  private isMonthDisabled(month: string): boolean {
    const [low, high] = [this.low(), this.high()];
    return (!!low && month < low) || (!!high && month > high) || !!this.monthDisabled()?.(month);
  }

  protected override normalize(value: unknown): string {
    return typeof value === 'string' && isValidIso(`${value}-01`) ? value : '';
  }

  protected override onOpen() {
    this.view.set('months');
    this.focused.set(this.selected() || this.nearest(thisMonth()));
  }

  /** El mes dado, o el límite más cercano si queda fuera. */
  private nearest(month: string): string {
    const [low, high] = [this.low(), this.high()];
    if (low && month < low) return low;
    return high && month > high ? high : month;
  }

  protected override focusTarget(panel: HTMLElement) {
    return panel.querySelector<HTMLElement>('[data-month][tabindex="0"]');
  }

  // --- Elegir ---

  protected pick(cell: PeriodCell) {
    if (cell.disabled) return;
    if (this.view() === 'years') {
      this.focused.set(this.nearest(cell.month));
      return this.show('months');
    }
    this.save(cell.month);
    this.close();
  }

  protected show(view: 'months' | 'years') {
    this.holdFocus();
    this.view.set(view);
    this.focusPanel();
  }

  /** Año anterior y siguiente; en la vista de años, los doce de antes o después. */
  protected shift(n: number) {
    this.focused.update((month) => shiftMonth(month, n * (this.view() === 'months' ? 12 : 144)));
  }

  protected onGridKeydown(event: KeyboardEvent) {
    const unit = this.view() === 'months' ? 1 : 12;
    const position =
      this.view() === 'months' ? Number(this.focused().slice(5)) - 1 : this.year() % YEARS;
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLUMNS,
      ArrowDown: COLUMNS,
      Home: -position,
      End: 11 - position,
      PageUp: -12,
      PageDown: 12,
    };
    // Enter y Espacio pulsan el botón de la celda, que ya llama a `pick`.
    if (!(event.key in steps)) return;
    event.preventDefault();
    this.holdFocus();
    this.focused.update((month) => shiftMonth(month, steps[event.key] * unit));
    this.focusPanel();
  }

  // --- Clases ---

  private readonly small = computed(() => this.size() === 'sm');
  protected readonly bodyClasses = computed(() => (this.small() ? 'w-52 p-2.5' : 'w-64 p-3'));
  protected readonly navClasses = computed(
    () => `${this.small() ? 'size-7' : 'size-8'} ${PANEL_ROUND_KEY}`,
  );
  protected readonly headingClasses = computed(
    () =>
      `flex cursor-pointer items-center gap-1 px-2.5 font-semibold tabular-nums ${this.small() ? 'h-7 rounded-md text-xs' : 'h-8 rounded-lg text-sm'} ${PANEL_ITEM_HOVER} ${CONTROL_FOCUS}`,
  );

  protected cellClasses(cell: PeriodCell): string {
    const base = `w-full ${this.small() ? 'h-8 rounded-md text-xs' : 'h-10 rounded-lg text-sm'} capitalize transition-colors ${CONTROL_FOCUS}`;
    // El actual lleva un punto, igual que hoy en el calendario.
    const mark = cell.current
      ? `relative after:absolute after:left-1/2 after:-translate-x-1/2 after:rounded-full after:bg-current ${this.small() ? 'after:bottom-0.5 after:size-[3px]' : 'after:bottom-1 after:size-1'}`
      : '';
    const state = cell.selected
      ? `cursor-pointer font-medium ${CONTROL_PIECE}`
      : cell.disabled
        ? 'cursor-not-allowed text-[var(--color-muted-foreground)]/40'
        : `cursor-pointer ${PANEL_ITEM_HOVER}`;
    return `${base} ${mark} ${state}`;
  }
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');
const thisMonth = () => today().slice(0, 7);
const shiftMonth = (month: string, n: number) => addMonths(`${month}-01`, n).slice(0, 7);
