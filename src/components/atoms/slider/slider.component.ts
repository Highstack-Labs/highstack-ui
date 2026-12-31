import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';
import {
  CONTROL_FOCUS_PEER,
  CONTROL_KNOB,
  PROGRESS_FILL,
  PROGRESS_TRACK,
} from '../../shared/field-styles';
import { clamp, snapToStep } from '../../shared/number-step';

export type SliderSize = 'sm' | 'md' | 'lg';
/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface SliderValidationError {
  kind?: string;
  message?: string;
}

/** Diámetro del tirador (px). */
const THUMB: Record<SliderSize, number> = { sm: 16, md: 20, lg: 24 };

let nextId = 0;

/**
 * Selector deslizante de un valor o, con `range`, de un rango.
 *
 * Los `<input type="range">` nativos siguen ahí, invisibles: aportan el teclado y el lector de
 * pantalla, también en el móvil. El arrastre se maneja aparte porque dos campos nativos
 * superpuestos se taparían entre sí.
 *
 * @example
 * ```html
 * <ui-slider label="Volumen" showValue [(value)]="volumen" />
 * <ui-slider label="Precio" range [max]="500" [step]="10" [(value)]="precio" />
 * ```
 */
@Component({
  selector: 'ui-slider',
  templateUrl: './slider.component.html',
  imports: [LabelComponent],
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SliderComponent), multi: true },
  ],
})
export class SliderComponent<
  T extends number | readonly number[] = number,
> implements ControlValueAccessor {
  /** Valor: `number`, o `[desde, hasta]` con `range`. */
  readonly value = model<T>(0 as T);
  readonly range = input(false, { transform: booleanAttribute });

  // Signal Forms escribe `undefined` cuando el campo no tiene validadores min() o max(), y en un
  // rango los tipa como el propio valor (una lista), aunque nunca llega a mandarla.
  readonly min = input(0, {
    transform: (v: number | NoInfer<T> | undefined) => (typeof v === 'number' ? v : 0),
  });
  readonly max = input(100, {
    transform: (v: number | NoInfer<T> | undefined) => (typeof v === 'number' ? v : 100),
  });
  /**
   * `[mín, máx]` en un solo input. Es la forma de fijar los límites de un rango con `[formField]`,
   * que no deja poner `min` ni `max` en la plantilla.
   */
  readonly bounds = input<readonly [number, number]>();
  readonly step = input(1);

  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly size = input<SliderSize>('md');
  readonly id = input<string>(`ui-slider-${nextId++}`);
  /** Muestra el valor junto al label. */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Cómo se escribe el valor: `(v) => '$' + v`. También lo lee el lector de pantalla. */
  readonly formatValue = input<(value: number) => string>(String);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly SliderValidationError[]>([]);

  private readonly trackRef = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly inputRefs = viewChildren<ElementRef<HTMLInputElement>>('native');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  protected readonly low = computed(() => this.bounds()?.[0] ?? this.min());
  protected readonly high = computed(() => Math.max(this.low(), this.bounds()?.[1] ?? this.max()));

  /** Los valores que se pintan, dentro de los límites: uno, o dos en orden con `range`. */
  protected readonly values = computed<readonly number[]>(() => {
    const value: number | readonly number[] = this.value();
    const [low, high] = [this.low(), this.high()];
    if (!this.range()) {
      return [clamp((typeof value === 'number' ? value : value[0]) || 0, low, high)];
    }
    // Un rango sin valor todavía abarca todo.
    if (typeof value === 'number' || value.length < 2) return [low, high];
    return [...value]
      .slice(0, 2)
      .map((v) => clamp(v, low, high))
      .sort((a, b) => a - b);
  });

  protected readonly thumbs = computed(() => {
    const values = this.values();
    return values.map((value, i) => ({
      value,
      // Cada extremo de un rango llega como mucho hasta el otro.
      min: i === 1 ? values[0] : this.low(),
      max: i === 0 && this.range() ? values[1] : this.high(),
      left: this.position(value),
      text: this.formatValue()(value),
      name: this.range() ? [this.label(), i ? 'hasta' : 'desde'].filter(Boolean).join(', ') : null,
    }));
  });
  protected readonly valueText = computed(() =>
    this.thumbs()
      .map((thumb) => thumb.text)
      .join(' – '),
  );

  /** Tramo pintado: desde el inicio o, en un rango, entre los dos tiradores. */
  protected readonly fillLeft = computed(() =>
    this.range() ? this.position(this.values()[0]) : '0px',
  );
  protected readonly fillRight = computed(
    () => `calc(100% - ${this.position(this.values().at(-1)!)})`,
  );

  /** Centro del tirador: medio tirador de margen en cada punta, para que nunca se salga. */
  private position(value: number) {
    const span = this.high() - this.low();
    const ratio = span ? (value - this.low()) / span : 0;
    const thumb = THUMB[this.size()];
    return `calc(${thumb / 2}px + (100% - ${thumb}px) * ${ratio})`;
  }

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

  protected readonly rootClasses = computed(() => {
    // El alto es la zona que se puede tocar, mayor que la línea.
    const sizeMap: Record<SliderSize, string> = { sm: 'h-6', md: 'h-7', lg: 'h-8' };
    const cursor = this.isDisabled()
      ? 'cursor-not-allowed opacity-50'
      : this.readonly()
        ? ''
        : 'cursor-pointer';
    // `pan-y`: deslizar en vertical sobre el control sigue moviendo la página.
    return `relative touch-pan-y select-none ${sizeMap[this.size()]} ${cursor}`;
  });
  private readonly lineClasses = computed(() => {
    const sizeMap: Record<SliderSize, string> = { sm: 'h-1', md: 'h-1.5', lg: 'h-2' };
    return `absolute top-1/2 -translate-y-1/2 rounded-full ${sizeMap[this.size()]}`;
  });
  protected readonly trackClasses = computed(
    () => `inset-x-0 ${this.lineClasses()} ${PROGRESS_TRACK}`,
  );
  protected readonly fillClasses = computed(
    () =>
      `${this.lineClasses()} ${this.hasError() ? 'bg-[var(--color-destructive)]' : PROGRESS_FILL}`,
  );
  protected readonly thumbClasses = computed(() => {
    const sizeMap: Record<SliderSize, string> = { sm: 'size-4', md: 'size-5', lg: 'size-6' };
    const grabbed = this.dragging() !== null ? 'scale-115' : '';
    return `pointer-events-none absolute top-1/2 -translate-1/2 rounded-full transition-[scale] duration-200 ease-(--motion-spring) motion-reduce:transition-none ${grabbed} ${sizeMap[this.size()]} ${CONTROL_KNOB} ${CONTROL_FOCUS_PEER}`;
  });

  // --- Teclado: lo resuelve el campo nativo, que avisa con `input` ---

  protected onNativeInput(event: Event, index: number) {
    this.setThumb(index, (event.target as HTMLInputElement).valueAsNumber);
  }

  // --- Ratón y dedo ---

  /** Tirador que se está arrastrando, o `null`. */
  private readonly dragging = signal<number | null>(null);

  protected onPointerDown(event: PointerEvent) {
    if (!this.editable() || event.button !== 0) return;
    const target = this.valueAt(event.clientX);
    const index = this.closestThumb(target);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragging.set(index);
    this.inputRefs()[index].nativeElement.focus({ preventScroll: true });
    this.setThumb(index, target);
  }

  protected onPointerMove(event: PointerEvent) {
    const index = this.dragging();
    if (index !== null) this.setThumb(index, this.valueAt(event.clientX));
  }

  protected onPointerEnd() {
    this.dragging.set(null);
  }

  private valueAt(clientX: number): number {
    const rect = this.trackRef().nativeElement.getBoundingClientRect();
    const thumb = THUMB[this.size()];
    const ratio = clamp((clientX - rect.left - thumb / 2) / (rect.width - thumb || 1), 0, 1);
    const [low, high] = [this.low(), this.high()];
    return snapToStep(low + ratio * (high - low), low, high, this.step());
  }

  private closestThumb(target: number): number {
    if (!this.range()) return 0;
    const [from, to] = this.values();
    // Juntos en el mismo punto, se mueve el que tiene sitio hacia ese lado.
    if (from === to) return target < from || from >= this.high() ? 0 : 1;
    return Math.abs(target - from) <= Math.abs(target - to) ? 0 : 1;
  }

  private setThumb(index: number, next: number) {
    if (!this.editable()) return;
    const { min, max, value } = this.thumbs()[index];
    const bounded = clamp(next, min, max);
    if (bounded === value) return;
    const values = this.values().map((v, i) => (i === index ? bounded : v));
    const result = (this.range() ? values : values[0]) as T;
    this.value.set(result);
    this.onChange(result);
  }

  // --- ControlValueAccessor ---
  private onChange: (value: T) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: T | null): void {
    this.value.set(value ?? ((this.range() ? [] : 0) as unknown as T));
  }
  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}
