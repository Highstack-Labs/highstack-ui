import {
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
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
  FIELD_EDGE,
} from '../../shared/field-styles';

export type RadioSize = 'sm' | 'md';
export type RadioOrientation = 'vertical' | 'horizontal';
export type RadioAppearance = 'default' | 'card';

interface RadioValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Grupo de selección única. El valor vive aquí. Funciona con Signal Forms
 * (`[formField]`, FormValueControl), ControlValueAccessor y two-way `[(value)]`.
 * Los ui-radio hijos lo inyectan por DI.
 */
@Component({
  selector: 'ui-radio-group',
  // Las opciones van en un contenedor propio para que el mensaje de error/hint
  // quede debajo del grupo y no como un item más del flex (roto en horizontal).
  template: `
    <div [class]="listClasses()"><ng-content /></div>
    @if (errorMessage()) {
      <p
        [id]="describedById()"
        class="mt-1.5 text-xs text-[color-mix(in_oklab,var(--color-destructive),var(--color-foreground)_var(--destructive-ink,0%))]"
      >
        {{ errorMessage() }}
      </p>
    } @else if (hint()) {
      <p [id]="describedById()" class="mt-1.5 text-xs text-[var(--color-muted-foreground)]">
        {{ hint() }}
      </p>
    }
  `,
  host: {
    role: 'radiogroup',
    class: 'block',
    '[attr.aria-required]': 'required() || null',
    '[attr.aria-invalid]': 'hasError() || null',
    '[attr.aria-describedby]': 'describedById()',
  },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RadioGroupComponent), multi: true },
  ],
})
export class RadioGroupComponent implements ControlValueAccessor {
  readonly value = model<string>('');

  readonly size = input<RadioSize>('md');
  readonly orientation = input<RadioOrientation>('vertical');
  readonly appearance = input<RadioAppearance>('default');
  readonly name = input<string>(`ui-radio-group-${nextId++}`);
  readonly id = input<string>(`ui-radio-group-field-${nextId++}`);
  readonly hint = input<string>('');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Mensaje de error manual (tiene prioridad sobre los errors de Signal Forms). */
  readonly error = input<string>('');
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly RadioValidationError[]>([]);

  private readonly cvaDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  readonly errorMessage = computed(() => {
    if (this.error()) return this.error();
    // Los errores de validación (Signal Forms) solo se muestran tras interactuar.
    if (this.touched()) {
      const first = this.errors()[0];
      if (first) return first.message ?? first.kind ?? 'Campo inválido';
    }
    return '';
  });
  readonly hasError = computed(() => !!this.errorMessage() || (this.invalid() && this.touched()));

  /** Solo apunta a un `<p>` que realmente se renderiza (error con texto o hint). */
  protected readonly describedById = computed(() =>
    this.errorMessage() || this.hint() ? `${this.id()}-desc` : null,
  );

  protected readonly listClasses = computed(() =>
    this.orientation() === 'horizontal' ? 'flex flex-row flex-wrap gap-3' : 'flex flex-col gap-3',
  );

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

  /** Llamado por un ui-radio hijo al seleccionarse. */
  select(value: string) {
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
  }
}

/** Una opción dentro de ui-radio-group. */
@Component({
  selector: 'ui-radio',
  templateUrl: './radio.component.html',
  host: { class: 'block' },
})
export class RadioComponent {
  protected readonly group = inject(RadioGroupComponent);

  readonly value = input.required<string>();
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly id = `ui-radio-${nextId++}`;

  protected readonly checked = computed(() => this.group.value() === this.value());
  protected readonly isDisabled = computed(() => this.group.isDisabled() || this.disabled());

  /** Hueco redondo donde encaja la esfera. */
  protected readonly circleClasses = computed(() => {
    const sizeMap: Record<RadioSize, string> = { sm: 'size-4.5', md: 'size-5.5' };
    const base = `flex shrink-0 items-center justify-center rounded-full transition-[border-color,opacity] ${CONTROL_SOCKET} ${CONTROL_FOCUS_PEER}`;
    const edge = this.group.hasError() ? 'border-[var(--color-destructive)]' : CONTROL_EDGE;
    const disabled = this.isDisabled() ? 'opacity-50' : '';
    return [base, sizeMap[this.group.size()], edge, disabled].join(' ');
  });

  /** Esfera brillante de la opción elegida. Siempre está, para que al cambiar aparezca creciendo. */
  protected readonly dotClasses = computed(() => {
    const sizeMap: Record<RadioSize, string> = { sm: 'size-2.5', md: 'size-3' };
    const state = this.checked() ? 'scale-100 opacity-100' : 'scale-40 opacity-0';
    return `rounded-full transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none ${CONTROL_PIECE} ${sizeMap[this.group.size()]} ${state}`;
  });

  protected readonly cardClasses = computed(() => {
    const base =
      'rounded-[var(--radius)] border-[length:var(--hairline,1px)] p-4 transition-[background-color,border-color,box-shadow,opacity]';
    const state = this.checked()
      ? 'border-[var(--color-primary)] bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-background),white_6%),var(--color-primary)_4%)] shadow-[0_1px_2px_rgb(0_0_0/0.035),0_3px_8px_-3px_rgb(0_0_0/0.07)]'
      : `${FIELD_EDGE} bg-[color-mix(in_oklab,var(--color-background),white_6%)] hover:bg-[color-mix(in_oklab,var(--color-background),white_9%)] hover:shadow-[0_1px_2px_rgb(0_0_0/0.035)]`;
    const disabled = this.isDisabled() ? 'opacity-50' : '';
    return [base, state, disabled].join(' ');
  });

  protected onSelect() {
    if (!this.isDisabled()) this.group.select(this.value());
  }
}
