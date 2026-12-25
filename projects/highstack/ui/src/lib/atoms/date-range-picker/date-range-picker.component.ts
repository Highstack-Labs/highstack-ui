import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  fullDateLabel,
  isValidIso,
  monthLabel,
  parseIso,
  resolveWeekStart,
  startOfMonth,
  today,
  weekday,
  weekdayLabels,
} from '../calendar/date-utils';
import { LabelComponent } from '../label/label.component';
import { CONTROL_FOCUS, CONTROL_PIECE, FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';
import { containsTarget } from '../../shared/overlay-container';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { positionOverlay } from '../../shared/overlay-position';
import { trackOverlay, visibleBottom } from '../../shared/overlay-track';
import {
  PANEL_DIVIDER,
  PANEL_FLOAT,
  PANEL_ITEM,
  PANEL_ITEM_ACTIVE,
  PANEL_ITEM_HOVER,
  PANEL_ROUND_KEY,
  PANEL_SURFACE,
} from '../../shared/panel-styles';
import { TONE } from '../../shared/tone-styles';
import { IconComponent } from '../icon/icon.component';
import { iconCalendar, iconChevronLeft, iconChevronRight, iconClose } from '../icon/icons';

export type DateRangePickerSize = 'sm' | 'md' | 'lg';

/** Rango en ISO `'YYYY-MM-DD'`, con los dos días incluidos. Vacío: los dos en `''`. */
export interface DateRange {
  start: string;
  end: string;
}

/** Atajo de la lista: «Últimos 7 días». */
export interface DateRangePreset extends DateRange {
  label: string;
}

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface DateRangeValidationError {
  kind?: string;
  message?: string;
}

/** Una celda del mes; `null` en los huecos antes del día 1 y después del último. */
interface RangeDay {
  iso: string;
  label: string;
  name: string;
  disabled: boolean;
  isToday: boolean;
  /** Es el primer o el último día del rango. */
  edge: boolean;
  /** Clases de la banda que une el rango. */
  band: string;
  inRange: boolean;
}

/** Desde qué ancho caben dos meses, y desde cuál los atajos van al lado (px). */
const TWO_MONTHS = 640;
const SIDE_PRESETS = 768;

const EMPTY: DateRange = { start: '', end: '' };

/** Atajos habituales para reportes, calculados a partir de hoy. */
export function commonDateRanges(): DateRangePreset[] {
  const now = today();
  const month = startOfMonth(now);
  return [
    { label: 'Hoy', start: now, end: now },
    { label: 'Últimos 7 días', start: addDays(now, -6), end: now },
    { label: 'Últimos 30 días', start: addDays(now, -29), end: now },
    { label: 'Este mes', start: month, end: addDays(addMonths(month, 1), -1) },
    { label: 'Mes pasado', start: addMonths(month, -1), end: addDays(month, -1) },
  ];
}

let nextId = 0;

/**
 * Selector de un rango de fechas: dos meses a la vista (uno en el móvil) y atajos opcionales.
 *
 * El valor solo cambia cuando el rango está completo: a medio elegir, el formulario conserva el
 * anterior, y cerrar el panel lo deja como estaba.
 *
 * @example
 * ```html
 * <ui-date-range-picker label="Periodo" [presets]="atajos" [(value)]="periodo" />
 * ```
 * ```ts
 * periodo = signal<DateRange>({ start: '', end: '' });
 * atajos = commonDateRanges();
 * ```
 */
@Component({
  selector: 'ui-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  imports: [IconComponent, LabelComponent, OverlayPortalDirective],
  host: { class: 'block', '(focusout)': 'onFocusOut($event)' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateRangePickerComponent),
      multi: true,
    },
  ],
})
export class DateRangePickerComponent implements ControlValueAccessor {
  protected readonly iconCalendar = iconCalendar;
  protected readonly iconChevronLeft = iconChevronLeft;
  protected readonly iconChevronRight = iconChevronRight;
  protected readonly iconClose = iconClose;

  readonly value = model<DateRange>(EMPTY);

  readonly presets = input<readonly DateRangePreset[]>([]);
  readonly placeholder = input<string>('Elige un periodo');
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly size = input<DateRangePickerSize>('md');
  readonly id = input<string>(`ui-date-range-${nextId++}`);
  /** Muestra la × que borra el rango. */
  readonly clearable = input(true, { transform: booleanAttribute });

  readonly locale = input<string>('es-MX');
  /** 0 = domingo. Si no se pasa, se deriva del locale. */
  readonly weekStartsOn = input<number | undefined>(undefined);

  // Signal Forms escribe `undefined`, y los tipa como el propio valor aunque nunca lo mande.
  readonly min = input('', {
    transform: (v: string | DateRange | undefined) => (typeof v === 'string' ? v : ''),
  });
  readonly max = input('', {
    transform: (v: string | DateRange | undefined) => (typeof v === 'string' ? v : ''),
  });
  /** `[mín, máx]` en un solo input, para usar con `[formField]`, que no deja poner min ni max. */
  readonly bounds = input<readonly [string, string]>();
  /** Días que no pueden ser inicio ni fin. */
  readonly dateDisabled = input<((iso: string) => boolean) | undefined>(undefined);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly DateRangeValidationError[]>([]);

  readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly fieldRef = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly triggerRef = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  /** El rango guardado; uno incompleto, mal escrito o al revés cuenta como vacío. */
  private readonly range = computed<DateRange>(() => {
    const { start, end } = this.value() ?? EMPTY;
    return isValidIso(start) && isValidIso(end) && start <= end ? { start, end } : EMPTY;
  });

  protected readonly text = computed(() => {
    const { start, end } = this.range();
    if (!start) return '';
    const format = new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium', timeZone: 'UTC' });
    // «24 dic 2026» en vez de «24 de dic de 2026»: así caben los dos extremos.
    return format.formatRange(utc(start), utc(end)).replace(/ de /g, ' ');
  });
  protected readonly canClear = computed(
    () => this.clearable() && this.editable() && !!this.range().start,
  );

  // --- Elección en curso ---

  /** Primer día elegido, a la espera del segundo. */
  protected readonly anchor = signal('');
  /** Día bajo el ratón o con el foco: adelanta cómo quedaría el rango. */
  private readonly preview = signal('');

  private readonly shown = computed<DateRange>(() => {
    const anchor = this.anchor();
    return anchor ? ordered(anchor, this.preview() || anchor) : this.range();
  });

  // --- Meses ---

  private readonly width = signal(1024);
  protected readonly sidePresets = computed(() => this.width() >= SIDE_PRESETS);
  private readonly count = computed(() => (this.width() >= TWO_MONTHS ? 2 : 1));

  /** Primer mes visible. */
  protected readonly month = linkedSignal(() => startOfMonth(this.range().start || today()));
  /** Día con tabindex=0 (roving focus). */
  protected readonly focused = linkedSignal(() => this.range().start || today());

  private readonly weekStart = computed(
    () => this.weekStartsOn() ?? resolveWeekStart(this.locale()),
  );
  protected readonly weekdays = computed(() => weekdayLabels(this.locale(), this.weekStart()));

  protected readonly months = computed(() =>
    Array.from({ length: this.count() }, (_, i) => {
      const month = addMonths(this.month(), i);
      const days = buildMonthGrid(month, this.weekStart()).map((iso) =>
        startOfMonth(iso) === month ? this.day(iso) : null,
      );
      const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));
      return { month, heading: monthLabel(month, this.locale()), weeks };
    }),
  );

  private day(iso: string): RangeDay {
    const { start, end } = this.shown();
    const inRange = !!start && iso >= start && iso <= end;
    const [first, last] = [iso === start, iso === end];
    // Redondeada en los extremos del rango y donde se corta: fin de semana y de mes.
    const column = (weekday(iso) - this.weekStart() + 7) % 7;
    const left = first || column === 0 || iso === startOfMonth(iso);
    const right = last || column === 6 || startOfMonth(addDays(iso, 1)) !== startOfMonth(iso);
    const band =
      inRange && start !== end
        ? `${BAND} ${left ? 'rounded-l-[10px]' : ''} ${right ? 'rounded-r-[10px]' : ''}`
        : '';
    // Con el rango ya elegido, los extremos se nombran para el lector de pantalla.
    const edges = [first && ', inicio', last && ', fin'].filter(Boolean).join('');
    return {
      iso,
      label: String(parseIso(iso)!.d),
      name: fullDateLabel(iso, this.locale()) + (this.anchor() ? '' : edges),
      disabled: this.isDayDisabled(iso),
      isToday: iso === today(),
      edge: first || last,
      inRange,
      band,
    };
  }

  private readonly low = computed(() => this.bounds()?.[0] ?? this.min());
  private readonly high = computed(() => this.bounds()?.[1] ?? this.max());

  private isDayDisabled(iso: string): boolean {
    const [low, high] = [this.low(), this.high()];
    return (!!low && iso < low) || (!!high && iso > high) || !!this.dateDisabled()?.(iso);
  }

  protected readonly presetRows = computed(() =>
    this.presets().map((preset) => ({
      preset,
      active: preset.start === this.range().start && preset.end === this.range().end,
      disabled: this.isDayDisabled(preset.start) || this.isDayDisabled(preset.end),
    })),
  );

  /** Se anuncia al lector de pantalla y se ve al pie del panel. */
  protected readonly status = computed(() =>
    this.anchor() ? 'Ahora elige el último día.' : 'Elige el primer día.',
  );

  // --- Errores ---

  protected readonly errorMessage = computed(() => {
    if (this.error()) return this.error();
    if (this.touched()) {
      const first = this.errors()[0];
      if (first) return first.message ?? first.kind ?? 'Campo inválido';
    }
    return '';
  });
  protected readonly hasError = computed(
    () => !!this.errorMessage() || (this.invalid() && this.touched()),
  );
  /** Solo apunta a un `<p>` que realmente se renderiza (error con texto o hint). */
  protected readonly describedById = computed(() =>
    this.errorMessage() || this.hint() ? `${this.id()}-desc` : null,
  );

  // --- Clases ---

  protected readonly fieldClasses = computed(() => {
    const sizeMap: Record<DateRangePickerSize, string> = {
      sm: 'h-8 gap-1.5 pr-2.5 text-xs rounded-[10px]',
      md: 'h-9 gap-1.5 pr-3 text-sm rounded-xl',
      lg: 'h-10 gap-2 pr-3.5 text-base rounded-[14px]',
    };
    const lift =
      'has-[[data-trigger]:focus-visible]:shadow-[0_1px_2px_rgb(0_0_0/0.048),0_5px_12px_-4px_rgb(0_0_0/0.128)] has-aria-expanded:shadow-[0_1px_2px_rgb(0_0_0/0.048),0_5px_12px_-4px_rgb(0_0_0/0.128)]';
    const state = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : `${FIELD_EDGE} has-[[data-trigger]:focus-visible]:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)] has-aria-expanded:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)]`;
    const disabled = this.isDisabled()
      ? 'opacity-50 cursor-not-allowed bg-[var(--color-muted)]/40'
      : '';
    return `flex w-full items-center transition-[color,background-color,border-color,box-shadow,opacity] ${FIELD_WELL} ${lift} ${sizeMap[this.size()]} ${state} ${disabled}`;
  });
  protected readonly triggerClasses = computed(() => {
    const sizeMap: Record<DateRangePickerSize, string> = {
      sm: 'pl-2.5',
      md: 'pl-3',
      lg: 'pl-3.5',
    };
    const color = this.text()
      ? 'text-[var(--color-foreground)]'
      : 'text-[var(--color-muted-foreground)]';
    return `h-full min-w-0 flex-1 cursor-pointer truncate text-left outline-none disabled:cursor-not-allowed ${sizeMap[this.size()]} ${color}`;
  });
  protected readonly iconClasses =
    'flex size-5 shrink-0 cursor-pointer items-center justify-center text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] disabled:pointer-events-none';

  protected readonly panelClasses = `pointer-events-auto fixed max-w-[calc(100vw-1rem)] outline-none transition-opacity duration-100 starting:opacity-0 motion-reduce:transition-none ${TONE.primary} ${PANEL_SURFACE} ${PANEL_FLOAT}`;
  private readonly small = computed(() => this.size() === 'sm');
  protected readonly bodyClasses = computed(() => (this.small() ? 'p-2.5' : 'p-3.5'));
  protected readonly navClasses = computed(
    () => `absolute top-0 ${this.small() ? 'size-7' : 'size-8'} ${PANEL_ROUND_KEY}`,
  );
  protected readonly headingClasses = computed(
    () =>
      `text-center font-semibold first-letter:uppercase ${this.small() ? 'mb-1 text-xs leading-7' : 'mb-2 text-sm leading-8'}`,
  );
  /** Lado de cada día; también el de su columna y el de los huecos. */
  protected readonly cellSize = computed(() => (this.small() ? 'size-7' : 'size-9'));
  protected readonly weekdayClasses = computed(
    () =>
      `text-center font-normal text-[var(--color-muted-foreground)] capitalize ${this.cellSize()} ${this.small() ? 'text-[0.6875rem]' : 'text-xs'}`,
  );

  protected readonly presetsClasses = computed(() =>
    this.sidePresets()
      ? `flex ${this.small() ? 'w-32' : 'w-40'} shrink-0 flex-col gap-0.5 border-r-[length:var(--hairline,1px)] p-2 ${PANEL_DIVIDER}`
      : `flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b-[length:var(--hairline,1px)] p-2 ${PANEL_DIVIDER}`,
  );
  protected presetClasses(active: boolean) {
    return `shrink-0 cursor-pointer text-left whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 ${CONTROL_FOCUS} ${PANEL_ITEM} ${this.small() ? 'py-1.5! text-xs!' : ''} ${active ? `font-medium ${PANEL_ITEM_ACTIVE}` : PANEL_ITEM_HOVER}`;
  }

  protected dayClasses(day: RangeDay): string {
    const base = `${this.cellSize()} ${this.small() ? 'rounded-lg text-xs' : 'rounded-[10px] text-sm'} transition-colors ${CONTROL_FOCUS}`;
    const mark = day.isToday
      ? `relative after:absolute after:left-1/2 after:-translate-x-1/2 after:rounded-full after:bg-current ${this.small() ? 'after:bottom-0.5 after:size-[3px]' : 'after:bottom-1 after:size-1'}`
      : '';
    const state = day.edge
      ? `cursor-pointer font-medium ${CONTROL_PIECE}`
      : day.disabled
        ? 'cursor-not-allowed text-[var(--color-muted-foreground)]/40'
        : day.inRange
          ? 'cursor-pointer text-[var(--color-foreground)]'
          : `cursor-pointer ${PANEL_ITEM_HOVER}`;
    return `${base} ${mark} ${state}`;
  }

  constructor() {
    // Cambiar de uno a dos meses, o de sitio los atajos, cambia el tamaño del panel.
    afterRenderEffect(() => {
      if (!this.open()) return;
      this.count();
      this.sidePresets();
      this.place();
    });
    trackOverlay(this.open, () => {
      this.width.set(window.innerWidth);
      this.place();
    });
  }

  // --- Panel ---

  private place() {
    const panel = this.panelRef()?.nativeElement;
    if (!panel) return;
    const { top, left } = positionOverlay(
      this.fieldRef().nativeElement.getBoundingClientRect(),
      panel.getBoundingClientRect(),
      { width: window.innerWidth, height: visibleBottom() },
    );
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  protected toggle() {
    if (this.open()) return this.close();
    if (!this.editable()) return;
    this.width.set(window.innerWidth);
    const start = this.range().start || this.firstEnabled();
    this.month.set(startOfMonth(start));
    this.focused.set(start);
    this.open.set(true);
    this.focusDay();
  }

  /** Hoy, o el límite más cercano si hoy queda fuera. */
  private firstEnabled(): string {
    const [now, low, high] = [today(), this.low(), this.high()];
    if (low && now < low) return low;
    return high && now > high ? high : now;
  }

  protected close(returnFocus = true) {
    if (!this.open()) return;
    this.open.set(false);
    this.anchor.set('');
    this.preview.set('');
    if (returnFocus) this.triggerRef().nativeElement.focus();
  }

  protected onTriggerKeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' || this.open()) return;
    event.preventDefault();
    this.toggle();
  }

  protected onPanelKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    // Solo cierra este panel: el modal o el drawer que lo contiene sigue abierto.
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  /** Sin trampa de foco: salir del campo y del panel, con Tab o con un clic, lo cierra. */
  protected onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (containsTarget(next, this.host, this.panelRef()?.nativeElement ?? null)) return;
    this.close(false);
    this.onTouched();
  }

  // --- Elegir ---

  protected pick(iso: string) {
    if (this.isDayDisabled(iso)) return;
    this.focused.set(iso);
    const anchor = this.anchor();
    if (!anchor) {
      this.anchor.set(iso);
      this.preview.set(iso);
      return;
    }
    this.commit(ordered(anchor, iso));
  }

  protected hover(iso: string) {
    if (this.anchor()) this.preview.set(iso);
  }

  protected pickPreset({ start, end }: DateRange) {
    this.commit({ start, end });
  }

  protected clear() {
    this.save(EMPTY);
    this.triggerRef().nativeElement.focus();
  }

  private commit(range: DateRange) {
    this.save(range);
    this.close();
  }

  private save(range: DateRange) {
    this.value.set(range);
    this.onChange(range);
    this.onTouched();
  }

  // --- Meses y teclado ---

  protected shiftMonth(n: number) {
    this.month.set(addMonths(this.month(), n));
    // El día con tabindex=0 tiene que estar a la vista para poder volver a la cuadrícula con Tab.
    if (!this.isVisible(this.focused())) this.focused.set(this.month());
  }

  private isVisible(iso: string): boolean {
    return iso >= this.month() && iso < addMonths(this.month(), this.count());
  }

  protected onGridKeydown(event: KeyboardEvent) {
    const from = this.focused();
    const inWeek = (weekday(from) - this.weekStart() + 7) % 7;
    const target: Record<string, () => string> = {
      ArrowLeft: () => addDays(from, -1),
      ArrowRight: () => addDays(from, 1),
      ArrowUp: () => addDays(from, -7),
      ArrowDown: () => addDays(from, 7),
      Home: () => addDays(from, -inWeek),
      End: () => addDays(from, 6 - inWeek),
      PageUp: () => addMonths(from, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(from, event.shiftKey ? 12 : 1),
    };
    // Enter y Espacio pulsan el botón del día, que ya llama a `pick`.
    if (!(event.key in target)) return;
    event.preventDefault();

    const next = target[event.key]();
    this.focused.set(next);
    this.hover(next);
    if (!this.isVisible(next)) {
      // El día enfocado va a desaparecer: sin esto se leería como salir del panel, y se cerraría.
      this.panelRef()?.nativeElement.focus();
      const month = startOfMonth(next);
      this.month.set(next < from ? month : addMonths(month, 1 - this.count()));
    }
    this.focusDay();
  }

  private focusDay() {
    afterNextRender(
      () =>
        this.panelRef()
          ?.nativeElement.querySelector<HTMLElement>(`[data-date="${this.focused()}"]`)
          ?.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }

  // --- ControlValueAccessor ---
  private onChange: (value: DateRange) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: DateRange | null): void {
    this.value.set(value ?? EMPTY);
  }
  registerOnChange(fn: (value: DateRange) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}

/** Banda entre los extremos, con el matiz del tema. */
const BAND = 'bg-[color-mix(in_oklab,var(--wash)_16%,transparent)]';

function ordered(a: string, b: string): DateRange {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

function utc(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}
