import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import {
  HourFormat,
  formatTimeForDisplay,
  from12Hour,
  hourOptions,
  now,
  parseIsoTime,
  resolveHourFormat,
  stepOptions,
  to12Hour,
  toIsoTime,
} from './time-utils';
import { CONTROL_FOCUS, CONTROL_PIECE } from '../../shared/field-styles';
import { PANEL_ITEM_HOVER } from '../../shared/panel-styles';

/** Qué elige cada columna del panel. */
export type TimeColumnKind = 'hour' | 'minute' | 'second' | 'period';

/** Una opción ya resuelta para el template. */
export interface TimeOption {
  /** Valor crudo: el número de la columna, o 'am'/'pm' en la de periodo. */
  value: string;
  label: string;
  selected: boolean;
  disabled: boolean;
}

/** Una columna del panel, ya resuelta para el template. */
export interface TimeColumn {
  kind: TimeColumnKind;
  label: string;
  options: TimeOption[];
}

/** Las horas de cada mitad del día. */
const HALF = {
  am: Array.from({ length: 12 }, (_, h) => h),
  pm: Array.from({ length: 12 }, (_, h) => h + 12),
};

/**
 * Las columnas para elegir una hora (horas | minutos | [segundos] | AM·PM), que comparten
 * ui-timepicker y ui-date-time-picker. Pieza interna: no se exporta.
 *
 * El alto máximo de cada columna es `--time-height` (14rem si no se define).
 */
@Component({
  selector: 'ui-time-columns',
  template: `
    @for (col of columns(); track col.kind) {
      <div
        data-column
        role="listbox"
        [attr.data-kind]="col.kind"
        [attr.aria-label]="col.label"
        class="flex max-h-[var(--time-height,14rem)] flex-col gap-0.5 overflow-y-auto p-0.5 [scrollbar-width:none]"
      >
        @for (opt of col.options; track opt.value) {
          <button class="ui-reset"
            type="button"
            role="option"
            [attr.data-value]="opt.value"
            [attr.aria-selected]="opt.selected"
            [attr.aria-disabled]="opt.disabled || null"
            [disabled]="opt.disabled"
            [tabindex]="opt.selected ? 0 : -1"
            (click)="pick(col.kind, opt.value)"
            [class]="optionClasses(opt)"
          >
            {{ opt.label }}
          </button>
        }
      </div>
    }
  `,
  host: { class: 'flex gap-1' },
})
export class TimeColumnsComponent {
  /** Hora en 24h, `'HH:mm'` o `'HH:mm:ss'`; `''` si no hay. */
  readonly value = input.required<string>();
  readonly locale = input.required<string>();
  readonly size = input<'sm' | 'md'>('md');
  readonly hourFormat = input<HourFormat>('auto');
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly minuteStep = input(5);
  /** ¿Esta hora no se puede elegir? */
  readonly isDisabled = input<(iso: string) => boolean>(() => false);

  /** La hora completa que resulta de lo elegido. */
  readonly picked = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected optionClasses(opt: TimeOption): string {
    const base = `shrink-0 ${this.size() === 'sm' ? 'rounded-lg px-2.5 py-1 text-xs' : 'rounded-[10px] px-3 py-1.5 text-sm'} tabular-nums transition-colors ${CONTROL_FOCUS}`;
    const state = opt.selected
      ? `${CONTROL_PIECE} font-medium`
      : opt.disabled
        ? 'text-[var(--color-muted-foreground)]/40 cursor-not-allowed'
        : `${PANEL_ITEM_HOVER} cursor-pointer`;
    return [base, state].join(' ');
  }

  /** 12 o 24, ya resuelto el `'auto'`. */
  private readonly format = computed(() => resolveHourFormat(this.hourFormat(), this.locale()));

  /** La hora elegida, o null si el campo está vacío. */
  private readonly selected = computed(() => parseIsoTime(this.value()));

  /**
   * Sobre qué hora se aplica la siguiente elección. Con el campo vacío se parte
   * de la hora actual: elegir "9" en la columna de horas tiene que producir una
   * hora completa, no dejar el valor a medias.
   */
  private base(): { h: number; m: number; s: number } {
    return this.selected() ?? parseIsoTime(now(this.minuteStep()))!;
  }

  /**
   * La hora libre más cercana a la pedida entre esas horas y con cualquier minuto; `null` si no hay.
   *
   * Una hora o un AM/PM solo se bloquean cuando no les queda nada libre. Mirar solo la combinación
   * exacta dejaría sin salida un horario de 9 a 18 en reloj de 12: desde las 9 a. m., «p. m.» serían
   * las 21:00 y las 3 serían las 3 a. m., así que nunca se llegaría a las 3 p. m.
   */
  private nearest(hours: number[], wanted: { h: number; m: number; s: number }) {
    if (!this.violates(wanted.h, wanted.m, wanted.s)) return wanted;
    const target = wanted.h * 60 + wanted.m;
    const free = hours
      .flatMap((h) => stepOptions(this.minuteStep()).map((m) => ({ h, m, s: wanted.s })))
      .filter(({ h, m, s }) => !this.violates(h, m, s));
    const distance = (t: { h: number; m: number }) => Math.abs(t.h * 60 + t.m - target);
    return free.length ? free.reduce((a, b) => (distance(b) < distance(a) ? b : a)) : null;
  }

  private violates(h: number, m: number, s: number): boolean {
    return this.isDisabled()(toIsoTime(h, m, s, this.showSeconds()));
  }

  protected readonly columns = computed<TimeColumn[]>(() => {
    const format = this.format();
    const sel = this.selected();
    const base = this.base();
    const cols: TimeColumn[] = [];

    // --- Horas ---
    const period = to12Hour(base.h).period;
    cols.push({
      kind: 'hour',
      label: 'Hora',
      options: hourOptions(format).map((h) => {
        const real = format === 12 ? from12Hour(h, period) : h;
        return {
          value: String(h),
          label: format === 12 ? String(h) : String(h).padStart(2, '0'),
          selected: !!sel && sel.h === real,
          disabled: !this.nearest([real], { ...base, h: real }),
        };
      }),
    });

    // --- Minutos ---
    cols.push({
      kind: 'minute',
      label: 'Minutos',
      options: stepOptions(this.minuteStep()).map((m) => ({
        value: String(m),
        label: String(m).padStart(2, '0'),
        selected: !!sel && sel.m === m,
        disabled: this.violates(base.h, m, base.s),
      })),
    });

    // --- Segundos ---
    if (this.showSeconds()) {
      cols.push({
        kind: 'second',
        label: 'Segundos',
        options: stepOptions(1).map((s) => ({
          value: String(s),
          label: String(s).padStart(2, '0'),
          selected: !!sel && sel.s === s,
          disabled: this.violates(base.h, base.m, s),
        })),
      });
    }

    // --- AM/PM: solo tiene sentido en el reloj de 12 ---
    if (format === 12) {
      cols.push({
        kind: 'period',
        label: 'Periodo',
        options: (['am', 'pm'] as const).map((p) => {
          const real = from12Hour(to12Hour(base.h).hour12, p);
          return {
            value: p,
            label: this.periodLabel(p),
            selected: !!sel && to12Hour(sel.h).period === p,
            disabled: !this.nearest(HALF[p], { ...base, h: real }),
          };
        }),
      });
    }

    return cols;
  });

  /** El texto de am/pm sale del locale, no está escrito aquí. */
  private periodLabel(p: 'am' | 'pm'): string {
    const iso = p === 'am' ? '09:00' : '21:00';
    const parts = formatTimeForDisplay(iso, { locale: this.locale(), hourFormat: 12 }).split(/\s+/);
    return parts.length > 1 ? parts[parts.length - 1] : p.toUpperCase();
  }

  protected pick(kind: TimeColumnKind, raw: string) {
    const base = this.base();
    const n = Number(raw);
    let time: { h: number; m: number; s: number } | null = null;

    switch (kind) {
      case 'hour': {
        const h = this.format() === 12 ? from12Hour(n, to12Hour(base.h).period) : n;
        time = this.nearest([h], { ...base, h });
        break;
      }
      case 'minute':
        time = { ...base, m: n };
        break;
      case 'second':
        time = { ...base, s: n };
        break;
      case 'period': {
        const period = raw as 'am' | 'pm';
        time = this.nearest(HALF[period], {
          ...base,
          h: from12Hour(to12Hour(base.h).hour12, period),
        });
        break;
      }
    }

    if (time) this.picked.emit(toIsoTime(time.h, time.m, time.s, this.showSeconds()));
  }

  /** Centra la opción elegida de cada columna, que puede estar muy abajo. */
  scrollToSelected() {
    this.columnElements().forEach((column) => {
      const target = column.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!target) return;
      // scrollTop a mano y no scrollIntoView: este último también desplaza la
      // página cuando el panel está cerca de un borde.
      column.scrollTop =
        target.offsetTop - column.offsetTop - column.clientHeight / 2 + target.offsetHeight / 2;
    });
  }

  /**
   * ↑/↓ se mueve dentro de la columna, ←/→ salta de columna, Inicio/Fin van a
   * los extremos. Enter y Espacio no se tratan aquí: las opciones son <button>,
   * el navegador ya las activa.
   *
   * Lo llama quien pone el panel, que es el que ve las teclas aunque el foco todavía no haya entrado
   * en ninguna columna.
   */
  onKeydown(event: KeyboardEvent) {
    const columns = this.columnElements();
    if (!columns.length) return;

    const active = document.activeElement as HTMLElement | null;
    const colIndex = columns.findIndex((c) => c.contains(active));

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      // Sin foco en ninguna columna (se acaba de abrir), la primera es el punto
      // de partida natural.
      const from = colIndex === -1 ? 0 : colIndex;
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const next = (from + delta + columns.length) % columns.length;
      this.focusIn(columns[next], 'selected');
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (colIndex === -1) {
        this.focusIn(columns[0], 'selected');
        return;
      }
      const options = this.enabledOptions(columns[colIndex]);
      if (!options.length) return;
      const idx = options.indexOf(active as HTMLElement);
      const next =
        event.key === 'ArrowDown'
          ? (idx + 1) % options.length
          : (idx - 1 + options.length) % options.length;
      options[next].focus();
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const column = columns[colIndex === -1 ? 0 : colIndex];
      this.focusIn(column, event.key === 'Home' ? 'first' : 'last');
    }
  }

  private columnElements(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>('[data-column]'));
  }

  private enabledOptions(column: HTMLElement): HTMLElement[] {
    return Array.from(
      column.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])'),
    );
  }

  private focusIn(column: HTMLElement, which: 'selected' | 'first' | 'last') {
    const options = this.enabledOptions(column);
    if (!options.length) return;
    if (which === 'first') return options[0].focus();
    if (which === 'last') return options[options.length - 1].focus();
    (options.find((o) => o.getAttribute('aria-selected') === 'true') ?? options[0]).focus();
  }
}
