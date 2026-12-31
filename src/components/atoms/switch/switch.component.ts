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
import { CONTROL_EDGE, CONTROL_FOCUS_PEER, CONTROL_TRACK } from '../../shared/field-styles';

export type SwitchSize = 'sm' | 'md';

let nextId = 0;

/**
 * Interruptor on/off. Funciona con Signal Forms (`[formField]`, contrato
 * FormCheckboxControl), ControlValueAccessor (ngModel/Reactive) y two-way `[(checked)]`.
 */
@Component({
  selector: 'ui-switch',
  templateUrl: './switch.component.html',
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SwitchComponent), multi: true },
  ],
})
export class SwitchComponent implements ControlValueAccessor {
  readonly checked = model<boolean>(false);

  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly size = input<SwitchSize>('md');
  readonly id = input<string>(`ui-switch-${nextId++}`);
  readonly name = input<string>('');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  protected readonly trackClasses = computed(() => {
    const sizeMap: Record<SwitchSize, string> = {
      sm: 'h-5 w-9',
      md: 'h-6 w-11',
    };
    const base = `relative block shrink-0 rounded-full transition-colors ${CONTROL_FOCUS_PEER}`;
    const state = this.checked()
      ? 'border-[length:var(--hairline,1px)] border-[var(--color-primary)] bg-[var(--color-primary)]'
      : `${CONTROL_TRACK} ${CONTROL_EDGE}`;
    const disabled = this.isDisabled() ? 'opacity-50' : '';
    return [base, sizeMap[this.size()], state, disabled].join(' ');
  });

  protected readonly thumbClasses = computed(() => {
    const sm = this.size() === 'sm';
    const dims = sm ? 'h-3.5 w-[17px]' : 'h-[18px] w-[22px]';
    // Medido desde el borde interior de la pista: el margen es igual en los dos extremos.
    const position = !this.checked()
      ? 'left-0.5'
      : sm
        ? 'left-[calc(100%-19px)]'
        : 'left-[calc(100%-24px)]';
    // Al pulsarlo se estira hacia el lado al que va a moverse.
    const pressed = this.isDisabled()
      ? ''
      : sm
        ? `group-active/switch:w-5 ${this.checked() ? 'group-active/switch:left-[calc(100%-22px)]' : ''}`
        : `group-active/switch:w-[26px] ${this.checked() ? 'group-active/switch:left-[calc(100%-28px)]' : ''}`;
    const base =
      'absolute top-1/2 -translate-y-1/2 rounded-full transition-[left,width,background-color] duration-250 ease-(--motion-spring) motion-reduce:transition-none';
    // En oscuro, apagada va en gris: en blanco llamaría más la atención que encendida.
    // Encendida toma el color de contraste del tema: con primarios claros, el blanco se perdería.
    const state = this.checked()
      ? 'bg-[var(--color-primary-foreground)]'
      : 'bg-white in-[.dark]:bg-[oklch(0.7_0.01_286)]';
    return [base, dims, position, pressed, state].join(' ');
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
