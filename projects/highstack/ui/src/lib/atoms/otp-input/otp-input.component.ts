import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabelComponent } from '../label/label.component';
import { FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';

export type OtpInputSize = 'sm' | 'md' | 'lg';
/** `numeric`: solo cifras. `alphanumeric`: cifras y letras, que se pasan a mayúsculas. */
export type OtpInputType = 'numeric' | 'alphanumeric';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface OtpValidationError {
  kind?: string;
  message?: string;
}

/** Verdadero desde que la condición pasa a cumplirse, pero no si ya se cumplía al principio. */
const justBecameTrue = (now: boolean, previous?: { source: boolean; value: boolean }) =>
  now && !!previous && (!previous.source || previous.value);

let nextId = 0;

/**
 * Código de verificación en casillas.
 *
 * Por debajo hay un solo campo de texto, transparente y del tamaño de todas las casillas. Por eso
 * funcionan pegar el código entero, el código que sugiere el teclado del móvil al llegar un SMS y el
 * lector de pantalla, que lee un campo y no seis.
 *
 * @example
 * ```html
 * <ui-otp-input label="Código" [(value)]="codigo" (completed)="verificar($event)" />
 * ```
 */
@Component({
  selector: 'ui-otp-input',
  templateUrl: './otp-input.component.html',
  imports: [LabelComponent],
  // Prefijo `otp-`, para no chocar con utilidades de Tailwind. Se anima `translate` y no
  // `transform`, que Tailwind usa para otras cosas.
  styles: `
    .otp-enter {
      animation: otp-enter 260ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
    }
    .otp-leave {
      position: absolute;
      animation: otp-leave 160ms ease-in forwards;
    }
    .otp-wave {
      animation: otp-wave 420ms cubic-bezier(0.3, 0.8, 0.4, 1) backwards;
    }
    .otp-shake {
      animation: otp-shake 420ms ease-in-out;
    }
    .otp-caret {
      animation: otp-blink 1.1s ease-in-out infinite;
    }
    @keyframes otp-enter {
      from {
        opacity: 0;
        translate: 0 45%;
        scale: 0.6;
      }
    }
    @keyframes otp-leave {
      to {
        opacity: 0;
        translate: 0 -35%;
        scale: 0.7;
      }
    }
    @keyframes otp-wave {
      40% {
        translate: 0 -6px;
        border-color: var(--color-primary);
      }
    }
    @keyframes otp-shake {
      20%,
      60% {
        translate: -6px;
      }
      40%,
      80% {
        translate: 6px;
      }
    }
    @keyframes otp-blink {
      50% {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .otp-enter,
      .otp-leave,
      .otp-wave,
      .otp-shake,
      .otp-caret {
        animation: none;
      }
    }
  `,
  // En una fila flex, sin esto las casillas no llegarían a encogerse.
  host: { class: 'block min-w-0 max-w-full' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => OtpInputComponent), multi: true },
  ],
})
export class OtpInputComponent implements ControlValueAccessor {
  /** Lo escrito hasta ahora, sin espacios ni guiones. */
  readonly value = model<string>('');

  readonly length = input(6);
  readonly type = input<OtpInputType>('numeric');
  /** Separa las casillas en grupos de este tamaño: con 3, `123 – 456`. */
  readonly groupSize = input<number>();
  /** Muestra puntos en vez del código. */
  readonly masked = input(false, { transform: booleanAttribute });

  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly size = input<OtpInputSize>('md');
  readonly id = input<string>(`ui-otp-input-${nextId++}`);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly OtpValidationError[]>([]);

  /** El código, al llenar la última casilla: es el momento de verificarlo. */
  readonly completed = output<string>();

  private readonly injector = inject(Injector);
  private readonly boxRef = viewChild.required<ElementRef<HTMLInputElement>>('box');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly focused = signal(false);

  protected readonly cells = computed(() => {
    const value = this.clean(this.value());
    // Con el código completo, la última casilla sigue marcada: es la que borra Retroceso.
    const active = Math.min(value.length, this.length() - 1);
    const group = this.groupSize();
    return Array.from({ length: this.length() }, (_, i) => ({
      char: value[i] ? (this.masked() ? '•' : value[i]) : '',
      active: this.focused() && i === active,
      caret: this.focused() && !this.readonly() && i === value.length,
      gap: !!group && i > 0 && i % group === 0,
    }));
  });

  // --- Animación: solo por lo que pasa en pantalla, nunca por el valor o el error iniciales ---

  /** Desde qué casilla entran las cifras nuevas: al pegar varias, aparecen una tras otra. */
  private readonly enterFrom = signal<number | null>(null);
  protected enterDelay(index: number): number | null {
    const from = this.enterFrom();
    return from === null ? null : Math.max(0, index - from) * 45;
  }

  /** Al completar el código, una ola recorre las casillas. */
  protected readonly wave = linkedSignal<boolean, boolean>({
    source: () => this.clean(this.value()).length === this.length() && !this.hasError(),
    computation: justBecameTrue,
  });
  /** Al aparecer un error, la fila se sacude. */
  protected readonly shake = linkedSignal<boolean, boolean>({
    source: () => this.hasError(),
    computation: justBecameTrue,
  });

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

  protected readonly rootClasses = computed(() => {
    const gap = { sm: 'gap-1.5', md: 'gap-2', lg: 'gap-2.5' }[this.size()];
    return `relative flex w-fit max-w-full items-center ${gap} ${this.isDisabled() ? 'opacity-50' : ''}`;
  });
  protected cellClasses(active: boolean): string {
    // `min-w-0` y `flex-1`: en pantallas muy angostas se encogen en vez de salirse.
    const sizeMap: Record<OtpInputSize, string> = {
      sm: 'h-9 w-8 text-sm rounded-[10px]',
      md: 'h-11 w-10 text-lg rounded-xl',
      lg: 'h-13 w-12 text-xl rounded-[14px]',
    };
    const lift = active
      ? '-translate-y-0.5 shadow-[0_1px_2px_rgb(0_0_0/0.035),0_3px_8px_-3px_rgb(0_0_0/0.07)]!'
      : '';
    const edge = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : active
        ? 'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)]'
        : FIELD_EDGE;
    return `relative flex min-w-0 shrink items-center justify-center font-semibold text-[var(--color-foreground)] transition-[border-color,box-shadow,translate] duration-200 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none ${FIELD_WELL} ${sizeMap[this.size()]} ${edge} ${lift}`;
  }

  /** Lleva el foco al código, por ejemplo al abrir la ventana que lo pide. */
  focus() {
    this.boxRef().nativeElement.focus();
  }

  /** Quita lo que no va en el código: espacios, guiones y, si es numérico, letras. */
  private clean(text: string): string {
    const allowed = this.type() === 'numeric' ? /\D/g : /[^a-z0-9]/gi;
    return text.replace(allowed, '').toUpperCase().slice(0, this.length());
  }

  protected onInput(event: Event) {
    this.update((event.target as HTMLInputElement).value);
  }

  /** Pegar un código entero reemplaza lo que hubiera; pegar un trozo se suma, como siempre. */
  protected onPaste(event: ClipboardEvent) {
    const code = this.clean(event.clipboardData?.getData('text') ?? '');
    if (code.length < this.length() || this.readonly()) return;
    event.preventDefault();
    this.update(code);
  }

  private update(text: string) {
    const next = this.clean(text);
    // Lo rechazado no llega a `value`, así que hay que quitarlo del campo a mano.
    this.boxRef().nativeElement.value = next;
    if (next === this.value()) return;
    this.enterFrom.set(this.value().length);
    this.value.set(next);
    this.onChange(next);
    if (next.length < this.length()) return;
    // Tras pintar: si la app responde vaciando el valor en el acto, Angular ya conoce el anterior y
    // detecta el cambio. Emitiendo aquí mismo, las casillas se quedarían llenas.
    afterNextRender(() => this.completed.emit(next), { injector: this.injector });
  }

  protected onFocus() {
    this.focused.set(true);
    this.caretToEnd();
  }

  protected onBlur() {
    this.focused.set(false);
    this.onTouched();
  }

  /** Las casillas se llenan en orden: el cursor real va siempre al final, donde se ve. */
  protected caretToEnd() {
    const box = this.boxRef().nativeElement;
    const end = box.value.length;
    if (box.selectionStart !== end || box.selectionEnd !== end) box.setSelectionRange(end, end);
  }

  // --- ControlValueAccessor ---
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value.set(this.clean(value ?? ''));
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
}
