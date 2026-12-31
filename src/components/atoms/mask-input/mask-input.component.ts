import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase } from '../../shared/field-base';
import { ErrorPlacement } from '../../shared/field-error.component';
import { InputComponent } from '../input/input.component';
import { applyMask, caretAfter, maskLength, parseMasked, unmask } from './mask';

export { INPUT_MASKS } from './mask';

let nextId = 0;

/**
 * Campo con formato fijo: cédula, RNC, tarjeta, placa. Los separadores se escriben solos.
 *
 * El valor son solo los caracteres, sin separadores (`'00112345678'`); con `keepMask` se guarda tal
 * como se ve (`'001-1234567-8'`).
 *
 * @example
 * ```html
 * <ui-mask-input label="Cédula" [mask]="masks.cedulaDO" [(value)]="cedula" />
 * ```
 * ```ts
 * masks = INPUT_MASKS; // o la tuya: '##-AA-**'
 * ```
 */
@Component({
  selector: 'ui-mask-input',
  imports: [InputComponent],
  template: `
    <ui-input
      [id]="id()"
      [name]="name()"
      [label]="label()"
      [hint]="hint()"
      [error]="message()"
      [errorPlacement]="errorPlacement()"
      [size]="size()"
      [placeholder]="placeholder() || example()"
      [inputMode]="onlyDigits() ? 'numeric' : ''"
      [autocomplete]="autocomplete()"
      [disabled]="isDisabled()"
      [readonly]="readonly()"
      [required]="required()"
      [invalid]="invalid()"
      [touched]="touched()"
      [errors]="errors()"
      [value]="text()"
      (valueChange)="onInput($event)"
      (focusin)="left.set(false)"
      (focusout)="onLeave()"
    >
      <ng-content select="[slot=prefix]" ngProjectAs="[slot=prefix]" />
      <ng-content select="[slot=suffix]" ngProjectAs="[slot=suffix]" />
    </ui-input>
  `,
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MaskInputComponent), multi: true },
  ],
})
export class MaskInputComponent extends FieldBase<string> implements ControlValueAccessor {
  readonly value = model<string>('');
  /** `#` es un número, `A` una letra y `*` cualquiera de los dos; lo demás se escribe solo. */
  readonly mask = input.required<string>();
  /** Guarda el valor con sus separadores. */
  readonly keepMask = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>('');
  /** Dónde se lee el error: debajo del campo o dentro de su caja. */
  readonly errorPlacement = input<ErrorPlacement>('below');
  readonly autocomplete = input<string>('');
  /** Se muestra al salir del campo con la máscara a medias. Vacío para no mostrar nada. */
  readonly incompleteMessage = input<string>('Faltan caracteres');
  readonly id = input<string>(`ui-mask-input-${nextId++}`);

  /** Se llenó la máscara. Emite el valor. */
  readonly completed = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly field = viewChild.required(InputComponent);
  /** Ya se salió del campo: antes de eso no se avisa de que falta algo. */
  protected readonly left = signal(false);

  private readonly raw = computed(() =>
    (this.keepMask() ? parseMasked : unmask)(this.value() ?? '', this.mask()),
  );
  protected readonly text = computed(() => applyMask(this.raw(), this.mask()));
  protected readonly example = computed(() => this.mask().replace(/[#*]/g, '0'));
  protected readonly onlyDigits = computed(() => !/[A*]/.test(this.mask()));
  protected readonly message = computed(() => {
    const length = this.raw().length;
    const partial = this.left() && length > 0 && length < maskLength(this.mask());
    return this.errorMessage() || (partial ? this.incompleteMessage() : '');
  });

  protected onInput(typed: string) {
    const input = this.host.querySelector('input')!;
    const typedBefore = typed.slice(0, input.selectionStart ?? typed.length);
    const before = parseMasked(typedBefore, this.mask()).length;
    const previous = this.raw();
    const raw = parseMasked(typed, this.mask());
    const text = applyMask(raw, this.mask());

    // Se corrige también en el propio campo: si lo escrito no cabe, el valor no cambia y Angular no
    // volvería a pintarlo.
    this.field().value.set(text);
    input.value = text;
    const caret = caretAfter(text, this.mask(), before);
    input.setSelectionRange(caret, caret);

    if (raw === previous) return;
    const value = this.keepMask() ? text : raw;
    this.value.set(value);
    this.onChange(value);
    if (raw.length === maskLength(this.mask())) this.completed.emit(value);
  }

  protected onLeave() {
    this.left.set(true);
    this.onTouched();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }
}
