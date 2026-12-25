import { Directive, Signal, booleanAttribute, computed, input, signal } from '@angular/core';

export type FieldSize = 'sm' | 'md' | 'lg';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
export interface FieldError {
  kind?: string;
  message?: string;
}

/**
 * Lo que comparten los campos de formulario: etiqueta, ayuda, errores, estados y la conexión con
 * Reactive Forms. Cada uno declara su `id` y su `value`, que es un `model` del tipo que guarde.
 */
@Directive()
export abstract class FieldBase<T> {
  readonly label = input<string>('');
  readonly hint = input<string>('');
  /** Mensaje de error manual; gana sobre los de Signal Forms. */
  readonly error = input<string>('');
  readonly name = input<string>('');
  readonly size = input<FieldSize>('md');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly FieldError[]>([]);

  abstract readonly id: Signal<string>;

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  protected readonly errorMessage = computed(() => {
    if (this.error()) return this.error();
    // Los errores de validación solo se muestran tras interactuar.
    const first = this.touched() ? this.errors()[0] : undefined;
    return first ? (first.message ?? first.kind ?? 'Campo inválido') : '';
  });
  protected readonly hasError = computed(
    () => !!this.errorMessage() || (this.invalid() && this.touched()),
  );
  /** Solo apunta a un `<p>` que realmente se renderiza (error con texto o hint). */
  protected readonly describedById = computed(() =>
    this.errorMessage() || this.hint() ? `${this.id()}-desc` : null,
  );

  // --- ControlValueAccessor (writeValue lo pone cada campo) ---
  protected onChange: (value: T) => void = () => {};
  protected onTouched: () => void = () => {};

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
