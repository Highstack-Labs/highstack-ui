import {
  Component,
  DestroyRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';
import { FIELD_EDGE, FIELD_NO_ZOOM, FIELD_WELL } from '../../shared/field-styles';
import {
  ErrorPlacement,
  FieldErrorComponent,
  describedBy,
} from '../../shared/field-error.component';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { clamp, decimalsOf, roundTo } from '../../shared/number-step';
import { decimalSeparator, parseNumber } from './number-input-utils';
import { IconComponent } from '../icon/icon.component';
import { iconMinus, iconPlus } from '../icon/icons';

export type NumberInputSize = 'sm' | 'md' | 'lg';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface NumberInputValidationError {
  kind?: string;
  message?: string;
}

/** Pasos que avanzan AvPág y RePág. */
const PAGE = 10;
/** Al dejar pulsado un botón: espera inicial y ritmo de repetición (ms). */
const HOLD_DELAY = 400;
const HOLD_EVERY = 70;

let nextId = 0;

/**
 * Campo numérico con botones − y +.
 *
 * El valor es un `number`, o `null` si está vacío. Mientras se escribe el valor puede salirse de los
 * límites (para llegar a 15 con mínimo 10 hay que pasar por 1); al salir del campo se ajusta.
 *
 * @example
 * ```html
 * <ui-number-input label="Cantidad" [min]="1" [max]="99" [(value)]="cantidad" />
 * <ui-number-input label="Precio" prefix="$" suffix="MXN" [min]="0" [decimals]="2" [(value)]="precio" />
 * ```
 */
@Component({
  selector: 'ui-number-input',
  templateUrl: './number-input.component.html',
  imports: [FieldErrorComponent, IconComponent, LabelComponent, TooltipDirective],
  host: { class: 'block' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInputComponent),
      multi: true,
    },
  ],
})
export class NumberInputComponent implements ControlValueAccessor {
  protected readonly noZoom = FIELD_NO_ZOOM;
  protected readonly iconMinus = iconMinus;
  protected readonly iconPlus = iconPlus;

  readonly value = model<number | null>(null);

  // Signal Forms escribe `undefined` cuando el campo no tiene validadores min() o max().
  readonly min = input<number | undefined>();
  readonly max = input<number | undefined>();
  readonly step = input(1);
  /** Decimales que se guardan y se muestran. Por defecto, los del paso. */
  readonly decimals = input<number>();
  /** Idioma del formato: separadores de miles y de decimales. */
  readonly locale = input<string>('es-MX');

  readonly prefix = input<string>('');
  readonly suffix = input<string>('');
  readonly placeholder = input<string>('');
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  /** Dónde se lee el error: debajo del campo o dentro de su caja. */
  readonly errorPlacement = input<ErrorPlacement>('below');
  readonly size = input<NumberInputSize>('md');
  readonly id = input<string>(`ui-number-input-${nextId++}`);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly NumberInputValidationError[]>([]);

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  private readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  private readonly low = computed(() => this.min() ?? -Infinity);
  private readonly high = computed(() => this.max() ?? Infinity);
  private readonly places = computed(() => this.decimals() ?? decimalsOf(this.step()));
  private readonly separator = computed(() => decimalSeparator(this.locale()));

  // --- Texto ---

  /**
   * Lo que se está escribiendo y el valor que produjo. Si el valor cambia por otro lado (un botón,
   * la app), el borrador deja de valer y el campo vuelve a mostrar el valor.
   */
  private readonly draft = signal<{ text: string; value: number | null; typed?: boolean } | null>(
    null,
  );

  private readonly formatted = computed(() => this.format(this.value(), true));
  protected readonly text = computed(() => {
    const draft = this.draft();
    return draft && draft.value === this.value() ? draft.text : this.formatted();
  });
  /** Con prefijo y sufijo, para el lector de pantalla. */
  protected readonly valueText = computed(() =>
    this.formatted() ? `${this.prefix()}${this.formatted()} ${this.suffix()}`.trim() : null,
  );

  private format(value: number | null, grouping: boolean): string {
    if (value === null) return '';
    return value.toLocaleString(this.locale(), {
      minimumFractionDigits: this.places(),
      maximumFractionDigits: this.places(),
      useGrouping: grouping,
    });
  }

  /** El teclado numérico del móvil no trae el signo menos: solo sirve si no hay negativos. */
  protected readonly inputMode = computed(() => {
    if (this.low() < 0) return 'text';
    return this.places() ? 'decimal' : 'numeric';
  });

  protected readonly canDecrease = computed(
    () => this.editable() && (this.value() ?? Infinity) > this.low(),
  );
  protected readonly canIncrease = computed(
    () => this.editable() && (this.value() ?? -Infinity) < this.high(),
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
  /** Solo apunta a textos que realmente se renderizan (error con texto o hint). */
  protected readonly describedById = computed(() =>
    describedBy(this.id(), this.errorPlacement(), this.errorMessage(), this.hint()),
  );
  protected readonly errorInside = computed(() => this.errorPlacement() === 'inside');
  private readonly insideError = viewChild(FieldErrorComponent);
  /** El mensaje entero, si dentro del campo no cabe. */
  protected readonly errorTip = computed(() =>
    this.insideError()?.clipped() ? this.errorMessage() : '',
  );

  // --- Clases ---

  protected readonly fieldClasses = computed(() => {
    const sizeMap: Record<NumberInputSize, string> = {
      sm: 'h-8 pl-2.5 text-xs rounded-lg',
      md: 'h-9 pl-3 text-sm rounded-[10px]',
      lg: 'h-10 pl-3.5 text-base rounded-xl',
    };
    // `overflow-hidden`: el fondo de los botones sigue las esquinas del campo.
    const base = `relative flex items-center gap-1.5 overflow-hidden transition-[color,background-color,border-color,opacity] ${FIELD_WELL}`;
    const state = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : `${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_45%)]`;
    const disabled = this.isDisabled()
      ? 'opacity-50 cursor-not-allowed bg-[var(--color-muted)]/40'
      : '';
    return [base, sizeMap[this.size()], state, disabled].join(' ');
  });

  protected readonly buttonClasses = computed(() => {
    const sizeMap: Record<NumberInputSize, string> = { sm: 'w-7', md: 'w-8', lg: 'w-9' };
    return `flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center border-l-[length:var(--hairline,1px)] ${FIELD_EDGE} text-[var(--color-muted-foreground)] transition-colors select-none hover:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)] hover:text-[var(--color-foreground)] disabled:pointer-events-none [&:disabled>ui-icon]:opacity-40 ${sizeMap[this.size()]}`;
  });

  // --- Escribir ---

  protected onFocus() {
    // Sin separador de miles: borrar una cifra de «1,200» no debe dejar «1,20».
    this.edit(this.value());
  }

  /** Ignora las letras al teclear. Lo pegado se limpia al leerlo. */
  protected onBeforeInput(event: InputEvent) {
    if (event.inputType === 'insertText' && /[^\d.,\s−-]/.test(event.data ?? '')) {
      event.preventDefault();
    }
  }

  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    const parsed = parseNumber(text, this.separator());
    const value = parsed === null ? null : roundTo(parsed, this.places());
    this.draft.set({ text, value, typed: true });
    this.commit(value);
  }

  protected onBlur() {
    this.settle();
    this.draft.set(null);
    this.onTouched();
  }

  /** Mete en los límites lo que se escribió. Pasar por el campo sin escribir no cambia nada. */
  private settle() {
    const draft = this.draft();
    if (!draft?.typed || draft.value === null || draft.value !== this.value()) return;
    const value = clamp(draft.value, this.low(), this.high());
    this.edit(value);
    this.commit(value);
  }

  private edit(value: number | null) {
    this.draft.set({ text: this.format(value, false), value });
  }

  private commit(value: number | null) {
    if (value === this.value()) return;
    this.value.set(value);
    this.onChange(value);
  }

  // --- Pasos ---

  /** Avanza `count` pasos, cayendo siempre en la cuadrícula que empieza en `min`. */
  private stepBy(count: number) {
    if (!this.editable()) return;
    const step = this.step();
    const base = this.min() ?? 0;
    const current = this.value() ?? 0;
    // Desde 7 con pasos de 5, + va a 10 y − va a 5. El redondeo quita el ruido binario.
    const position = roundTo((current - base) / step, 8);
    const target = (count > 0 ? Math.floor(position) : Math.ceil(position)) + count;
    const places = Math.max(this.places(), decimalsOf(step), decimalsOf(base));
    const next = clamp(roundTo(base + target * step, places), this.low(), this.high());
    // Con el campo enfocado se sigue editando sin separador de miles.
    if (this.draft()) this.edit(next);
    this.commit(next);
  }

  protected onKeydown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: PAGE,
      PageDown: -PAGE,
    };
    if (event.key in steps) {
      event.preventDefault();
      this.stepBy(steps[event.key]);
    } else if (event.key === 'Enter') {
      // El formulario se envía sin salir del campo: hay que ajustar antes.
      this.settle();
    }
  }

  // --- Dejar pulsado un botón ---

  private timer?: ReturnType<typeof setTimeout>;
  /** El botón ya repitió: el `click` que llega al soltarlo no cuenta. */
  private repeated = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  protected hold(count: 1 | -1, event: PointerEvent) {
    if (event.button !== 0) return;
    this.release();
    this.repeated = false;
    const repeat = () => {
      this.repeated = true;
      this.stepBy(count);
      // En el límite el botón se deshabilita y ya no avisaría al soltarlo.
      if (count > 0 ? this.canIncrease() : this.canDecrease()) {
        this.timer = setTimeout(repeat, HOLD_EVERY);
      }
    };
    this.timer = setTimeout(repeat, HOLD_DELAY);
  }

  protected release() {
    clearTimeout(this.timer);
  }

  protected onStepClick(count: 1 | -1, event: MouseEvent) {
    this.release();
    // `detail` 0: lo activó un lector de pantalla, no el ratón ni el dedo.
    if (!this.repeated || event.detail === 0) this.stepBy(count);
    this.repeated = false;
    this.onTouched();
  }

  // --- ControlValueAccessor ---
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: number | null): void {
    // Basura real (un texto, NaN) se normaliza a vacío.
    this.value.set(typeof value === 'number' && !Number.isNaN(value) ? value : null);
  }
  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}
