import { Component, booleanAttribute, computed, forwardRef, input, model, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';
import { FIELD_EDGE, FIELD_NO_ZOOM, FIELD_WELL } from '../../shared/field-styles';
import {
  ErrorPlacement,
  FieldErrorComponent,
  describedBy,
} from '../../shared/field-error.component';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { IconComponent } from '../icon/icon.component';
import { iconEye, iconEyeOff } from '../icon/icons';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface InputValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Campo de texto. Funciona con:
 *  - Signal Forms (Angular 22) vía `[formField]` — implementa el contrato
 *    FormValueControl por duck typing (value = model + errors/disabled/... = input).
 *  - ControlValueAccessor — ngModel, Reactive Forms, formControlName.
 *  - Two-way simple `[(value)]`.
 */
@Component({
  selector: 'ui-input',
  templateUrl: './input.component.html',
  imports: [FieldErrorComponent, IconComponent, LabelComponent, TooltipDirective],
  // El nombre va en el <input> de dentro: en el host, el lector de pantalla no lo leería.
  host: { class: 'block', '[attr.aria-label]': 'null' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => InputComponent), multi: true },
  ],
})
export class InputComponent implements ControlValueAccessor {
  protected readonly noZoom = FIELD_NO_ZOOM;
  protected readonly iconEye = iconEye;
  protected readonly iconEyeOff = iconEyeOff;

  /** Fuente única de verdad del valor (Signal Forms + two-way). */
  readonly value = model<string>('');

  readonly type = input<InputType>('text');
  readonly size = input<InputSize>('md');
  readonly label = input<string>('');
  /** Nombre para el lector de pantalla, cuando no hay `label` a la vista. */
  readonly ariaLabel = input<string>('', { alias: 'aria-label' });
  readonly hint = input<string>('');
  readonly placeholder = input<string>('');
  readonly name = input<string>('');
  /** Teclado que abre el móvil: `numeric`, `decimal`, `tel`… */
  readonly inputMode = input<string>('');
  /** Pista para el autocompletado del navegador: `email`, `cc-number`… */
  readonly autocomplete = input<string>('');
  readonly id = input<string>(`ui-input-${nextId++}`);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Muestra el botón de ojito para revelar/ocultar la contraseña (solo type="password"). */
  readonly passwordToggle = input(true, { transform: booleanAttribute });

  /** Mensaje de error manual (tiene prioridad sobre los errors de Signal Forms). */
  readonly error = input<string>('');
  /** Dónde se lee el error: debajo del campo o dentro de su caja. */
  readonly errorPlacement = input<ErrorPlacement>('below');
  /** Estado de validación que cablea Signal Forms automáticamente. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly InputValidationError[]>([]);

  /** disabled puede venir del input o de CVA (setDisabledState). */
  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  /** Estado y tipo efectivo para el toggle de contraseña. */
  protected readonly showPassword = signal(false);
  protected readonly hasPasswordToggle = computed(
    () => this.type() === 'password' && this.passwordToggle(),
  );
  protected readonly resolvedType = computed(() =>
    this.type() === 'password' && this.showPassword() ? 'text' : this.type(),
  );

  protected readonly errorMessage = computed(() => {
    if (this.error()) return this.error();
    // Los errores de validación (Signal Forms) solo se muestran tras interactuar.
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

  protected readonly wrapperClasses = computed(() => {
    // Radio ligado al tamaño: menos alto -> menos redondez (estilo shadcn).
    const sizeMap: Record<InputSize, string> = {
      sm: 'h-8 px-2.5 gap-2 text-xs rounded-lg',
      md: 'h-9 px-3 gap-2 text-sm rounded-[10px]',
      lg: 'h-10 px-3.5 gap-2 text-base rounded-xl',
    };

    const base = `relative flex items-center transition-[color,background-color,border-color,opacity] ${FIELD_WELL}`;

    const state = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : `${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_45%)]`;

    const disabled = this.isDisabled()
      ? 'opacity-50 cursor-not-allowed bg-[var(--color-muted)]/40'
      : '';

    return [base, sizeMap[this.size()], state, disabled].join(' ');
  });

  // --- ControlValueAccessor ---
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string): void {
    this.value.set(value ?? '');
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInput(event: Event) {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur() {
    this.onTouched();
  }
}
