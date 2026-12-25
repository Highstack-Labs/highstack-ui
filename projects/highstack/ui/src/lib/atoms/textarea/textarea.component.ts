import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';
import { FIELD_EDGE, FIELD_NO_ZOOM, FIELD_WELL } from '../../shared/field-styles';

interface TextareaValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Campo de texto multilínea. Funciona con Signal Forms (`[formField]`),
 * ControlValueAccessor (ngModel/Reactive) y two-way `[(value)]`.
 */
@Component({
  selector: 'ui-textarea',
  templateUrl: './textarea.component.html',
  imports: [LabelComponent],
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextareaComponent), multi: true },
  ],
})
export class TextareaComponent implements ControlValueAccessor {
  readonly value = model<string>('');

  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly placeholder = input<string>('');
  readonly name = input<string>('');
  readonly id = input<string>(`ui-textarea-${nextId++}`);
  readonly rows = input(4, { transform: numberAttribute });

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Crece en alto según el contenido. */
  readonly autoGrow = input(false, { transform: booleanAttribute });

  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly TextareaValidationError[]>([]);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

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

  protected readonly fieldClasses = computed(() => {
    const base =
      `block w-full rounded-xl ${FIELD_WELL} px-3 py-2 text-sm ${FIELD_NO_ZOOM} text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] transition-[color,background-color,border-color,box-shadow,opacity] outline-none resize-y disabled:cursor-not-allowed`;
    const state = this.hasError()
      ? 'border-[var(--color-destructive)] focus:shadow-[0_1px_2px_rgb(0_0_0/0.035),0_3px_8px_-3px_rgb(0_0_0/0.07)]'
      : `${FIELD_EDGE} focus:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)] focus:shadow-[0_1px_2px_rgb(0_0_0/0.035),0_3px_8px_-3px_rgb(0_0_0/0.07)]`;
    const disabled = this.isDisabled() ? 'opacity-50 bg-[var(--color-muted)]/40' : '';
    const grow = this.autoGrow() ? 'resize-none overflow-hidden' : '';
    return [base, state, disabled, grow].join(' ');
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
    const el = event.target as HTMLTextAreaElement;
    this.value.set(el.value);
    this.onChange(el.value);
    if (this.autoGrow()) this.grow(el);
  }

  protected onBlur() {
    this.onTouched();
  }

  private grow(el: HTMLTextAreaElement) {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }
}
