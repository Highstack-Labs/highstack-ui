import {
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  CONTROL_EDGE,
  CONTROL_FOCUS_PEER,
  CONTROL_PIECE,
  CONTROL_SOCKET,
} from '../../shared/field-styles';

export type CheckboxSize = 'sm' | 'md';

interface CheckboxValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Casilla de verificación. Funciona con Signal Forms (`[formField]`, contrato
 * FormCheckboxControl), ControlValueAccessor (ngModel/Reactive) y two-way `[(checked)]`.
 */
@Component({
  selector: 'ui-checkbox',
  templateUrl: './checkbox.component.html',
  // 1,5 px reales en pantallas 1x, como ui-icon. Sin vector-effect: rompería el visto animado.
  styles: `
    @media (max-resolution: 1.49dppx) {
      svg {
        stroke-width: 3;
      }
      svg[width='10'] {
        stroke-width: 3.6;
      }
    }
  `,
  host: { class: 'block', '[attr.aria-label]': 'null' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxComponent), multi: true },
  ],
})
export class CheckboxComponent implements ControlValueAccessor {
  /** Fuente única de verdad (Signal Forms usa `checked` para checkboxes). */
  readonly checked = model<boolean>(false);

  readonly label = input<string>('');
  /** Nombre para el lector de pantalla cuando no lleva `label`: la casilla de una fila. */
  readonly ariaLabel = input<string>('', { alias: 'aria-label' });
  /** Texto secundario en línea, debajo del label y junto a la casilla. */
  readonly description = input<string>('');
  /** Texto de ayuda debajo de todo el control (mismo lugar que en input/select). */
  readonly hint = input<string>('');
  readonly size = input<CheckboxSize>('md');
  readonly id = input<string>(`ui-checkbox-${nextId++}`);
  readonly name = input<string>('');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly indeterminate = input(false, { transform: booleanAttribute });

  /** Mensaje de error manual (tiene prioridad sobre los errors de Signal Forms). */
  readonly error = input<string>('');
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly CheckboxValidationError[]>([]);

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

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

  /** Solo apunta a un `<p>` que realmente se renderiza (error con texto o hint). */
  protected readonly describedById = computed(() =>
    this.errorMessage() || this.hint() ? `${this.id()}-desc` : null,
  );

  /** Contorno de la casilla vacía; al marcarla, la pieza lo cubre entero. */
  protected readonly boxClasses = computed(() => {
    const sizeMap: Record<CheckboxSize, string> = {
      sm: 'size-4.5 rounded-[5px]',
      md: 'size-5.5 rounded-md',
    };
    const base = `relative block shrink-0 transition-[border-color,opacity] ${CONTROL_SOCKET} ${CONTROL_FOCUS_PEER}`;
    const edge = this.hasError() ? 'border-[var(--color-destructive)]' : CONTROL_EDGE;
    const disabled = this.isDisabled() ? 'opacity-50' : '';
    return [base, sizeMap[this.size()], edge, disabled].join(' ');
  });

  /** Relleno que aparece al marcar. */
  protected readonly pieceClasses = computed(() => {
    const on = this.checked() || this.indeterminate();
    return [
      'absolute -inset-[var(--hairline,1px)] flex items-center justify-center transition-[opacity,scale] duration-200 ease-(--motion-spring) motion-reduce:transition-none',
      CONTROL_PIECE,
      this.size() === 'sm' ? 'rounded-[5px]' : 'rounded-md',
      on ? 'scale-100 opacity-100' : 'scale-60 opacity-0',
    ].join(' ');
  });

  // --- ControlValueAccessor ---
  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: boolean): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggle(event: Event) {
    const next = (event.target as HTMLInputElement).checked;
    this.checked.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
