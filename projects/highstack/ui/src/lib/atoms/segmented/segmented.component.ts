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
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { IconData } from '../icon/icons';
import {
  CONTROL_FOCUS,
  SEGMENT_EDGE,
  SEGMENT_IDLE,
  SEGMENT_KEY,
  SEGMENT_TRACK,
} from '../../shared/field-styles';

/** Mismas alturas que ui-button, para que alineen al ponerlos juntos. */
export type SegmentedSize = 'xs' | 'sm' | 'md' | 'lg';

export interface SegmentedOption {
  value: string;
  label: string;
  /**
   * Icono opcional a la izquierda del label: uno del set (`iconList`) o un SVG inline. El SVG se
   * inserta tal cual, sin limpiar: escríbelo tú, nunca lo tomes de lo que escriba un usuario.
   */
  icon?: IconData | string;
  disabled?: boolean;
}

interface SegmentedValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Control de selección única con apariencia de botones conectados (segmented
 * control). Data-driven vía `options`. Funciona con Signal Forms (`[formField]`,
 * FormValueControl), ControlValueAccessor (ngModel/Reactive) y two-way `[(value)]`.
 */
@Component({
  selector: 'ui-segmented',
  imports: [IconComponent],
  templateUrl: './segmented.component.html',
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SegmentedComponent), multi: true },
  ],
})
export class SegmentedComponent implements ControlValueAccessor {
  private readonly sanitizer = inject(DomSanitizer);

  /** Fuente única de verdad del valor (Signal Forms + two-way). */
  readonly value = model<string>('');

  readonly options = input<readonly SegmentedOption[]>([]);
  readonly size = input<SegmentedSize>('md');
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly name = input<string>(`ui-segmented-${nextId++}`);
  readonly id = input<string>(`ui-segmented-field-${nextId++}`);
  readonly hint = input<string>('');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Mensaje de error manual (tiene prioridad sobre los errors de Signal Forms). */
  readonly error = input<string>('');
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly SegmentedValidationError[]>([]);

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

  protected iconData(icon: SegmentedOption['icon']): IconData | null {
    return typeof icon === 'object' ? icon : null;
  }

  /** Cache de los SVG ya marcados como de confianza, para no rehacer el trabajo en cada CD. */
  private readonly safeIcons = new Map<string, SafeHtml>();
  protected safeIcon(icon: SegmentedOption['icon']): SafeHtml | null {
    if (typeof icon !== 'string') return null;
    let safe = this.safeIcons.get(icon);
    if (!safe) {
      safe = this.sanitizer.bypassSecurityTrustHtml(icon);
      this.safeIcons.set(icon, safe);
    }
    return safe;
  }

  protected readonly trackClasses = computed(() => {
    const sizeMap: Record<SegmentedSize, string> = {
      xs: 'h-6 p-px gap-px text-xs rounded-lg',
      sm: 'h-8 p-0.5 gap-0.5 text-xs rounded-[10px]',
      md: 'h-9 p-0.5 gap-0.5 text-sm rounded-xl',
      lg: 'h-10 p-0.5 gap-0.5 text-sm rounded-[14px]',
    };
    const layout = this.fullWidth() ? 'flex w-full' : 'inline-flex';
    const base = `items-center transition-colors ${SEGMENT_TRACK}`;
    const state = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : SEGMENT_EDGE;
    const disabled = this.isDisabled() ? 'opacity-50 cursor-not-allowed' : '';
    return [layout, base, sizeMap[this.size()], state, disabled].join(' ');
  });

  protected segmentClasses(option: SegmentedOption): string {
    const active = this.value() === option.value;
    const optDisabled = this.isDisabled() || !!option.disabled;
    const sizeMap: Record<SegmentedSize, string> = {
      xs: 'gap-1 px-2 rounded-[6px]',
      sm: 'gap-1.5 px-3 rounded-[7px]',
      md: 'gap-1.5 px-3.5 rounded-[9px]',
      lg: 'gap-2 px-4 rounded-[11px]',
    };
    const base = `inline-flex items-center justify-center h-full font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity] ${CONTROL_FOCUS}`;
    const grow = this.fullWidth() ? 'flex-1' : '';
    const state = active
      ? SEGMENT_KEY
      : SEGMENT_IDLE;
    const disabled = optDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
    return [base, sizeMap[this.size()], grow, state, disabled].join(' ');
  }

  protected isOptionDisabled(option: SegmentedOption): boolean {
    return this.isDisabled() || !!option.disabled;
  }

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

  protected select(option: SegmentedOption) {
    if (this.isOptionDisabled(option)) return;
    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();
  }
}
