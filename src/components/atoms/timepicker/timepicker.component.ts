import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { InputComponent } from '../input/input.component';
import { TimeColumnsComponent } from './time-columns.component';
import { positionOverlay } from '../../shared/overlay-position';
import { containsTarget } from '../../shared/overlay-container';
import { onDocumentClick } from '../../shared/outside-click';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import {
  HourFormat,
  compareTimes,
  formatTimeForDisplay,
  isValidIsoTime,
  now,
  parseIsoTime,
  parseLocalizedTime,
  toIsoTime,
} from './time-utils';
import { CONTROL_FOCUS, CONTROL_PIECE } from '../../shared/field-styles';
import { PANEL_ENTER, PANEL_FLOAT, PANEL_SURFACE } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconClock } from '../icon/icons';

export type TimepickerSize = 'sm' | 'md' | 'lg';

// Los tipos que aparecen en la API pública del componente se re-exportan aquí,
// para que `time-utils` siga siendo interno (igual que `date-utils` en calendar).
export type { HourFormat, IsoTime } from './time-utils';

export type { TimeColumn, TimeColumnKind, TimeOption } from './time-columns.component';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface TimepickerValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Selector de hora: compone ui-input (para el campo, el label y el mensaje) con
 * un panel de columnas (horas | minutos | [segundos] | AM·PM).
 *
 * Es el gemelo del Datepicker y comparte sus dos decisiones de fondo:
 *
 *  - **El valor es un string en 24h** (`'HH:mm'`, o `'HH:mm:ss'` con
 *    `showSeconds`), nunca un `Date`. El formato de 12 horas es solo presentación.
 *  - Mantiene DOS fuentes de verdad sincronizadas: `value` (lo que ve el
 *    formulario) y `text` (lo que hay en la caja). Las reglas de esa sincronía
 *    están documentadas en cada método.
 *
 * A diferencia del calendario, **elegir en una columna no cierra el panel**:
 * elegir la hora no es la acción terminal, todavía faltan los minutos.
 */
@Component({
  selector: 'ui-timepicker',
  templateUrl: './timepicker.component.html',
  imports: [IconComponent, InputComponent, OverlayPortalDirective, TimeColumnsComponent],
  host: { class: 'block', '[attr.aria-label]': 'null' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TimepickerComponent), multi: true },
  ],
})
export class TimepickerComponent implements ControlValueAccessor {
  protected readonly iconClock = iconClock;

  protected readonly panelClasses = `fixed outline-none ${PANEL_ENTER} ${PANEL_SURFACE} ${PANEL_FLOAT}`;
  protected readonly doneClasses = `cursor-pointer rounded-md px-3 py-1 text-xs font-medium ${CONTROL_PIECE} ${CONTROL_FOCUS}`;

  /** Hora en 24h: `'HH:mm'`, o `'HH:mm:ss'` con `showSeconds`. `''` si no hay. */
  readonly value = model<string>('');

  readonly label = input<string>('');
  /** Nombre para el lector de pantalla, cuando no hay `label` a la vista. */
  readonly ariaLabel = input<string>('', { alias: 'aria-label' });
  readonly hint = input<string>('');
  readonly placeholder = input<string>('');
  readonly name = input<string>('');
  readonly id = input<string>(`ui-timepicker-${nextId++}`);
  readonly size = input<TimepickerSize>('md');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * Permite escribir la hora a mano.
   *
   * Por defecto está apagado: el campo entero se comporta como el trigger de un
   * select — un clic en cualquier parte abre el panel y no se puede teclear.
   * Ponlo a `true` para recuperar el campo de texto con su parseo (`9`, `930`,
   * `9:30 pm`, `21:30`…).
   */
  readonly typeable = input(false, { transform: booleanAttribute });

  /** Mensaje de error manual (tiene prioridad sobre todo lo demás). */
  readonly error = input<string>('');
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly TimepickerValidationError[]>([]);

  readonly locale = input<string>('es-MX');
  /** 12, 24, o `'auto'` para derivarlo del locale. */
  readonly hourFormat = input<HourFormat>('auto');
  readonly showSeconds = input(false, { transform: booleanAttribute });
  /** Paso de la columna de minutos. Se clampea a [1, 60]. */
  readonly minuteStep = input(5, { transform: numberAttribute });

  // Signal Forms escribe min/max como `string | undefined` al cablear
  // [formField]; el transform los normaliza a '' para que dentro siempre sean
  // string y no haya que defenderse en cada comparación.
  readonly min = input('', { transform: (v: string | undefined) => v ?? '' });
  readonly max = input('', { transform: (v: string | undefined) => v ?? '' });
  readonly disabledTimes = input<readonly string[]>([]);
  readonly timeDisabled = input<((iso: string) => boolean) | undefined>(undefined);

  /** Lo que hay literalmente en la caja de texto. */
  protected readonly text = signal<string>('');
  /** ¿El usuario ya editó el texto? Ver `onBlur`. */
  private dirty = false;
  private focusedField = false;
  /** Error de parseo/restricción, revelado solo tras blur o Enter. */
  protected readonly parseError = signal<string>('');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  constructor() {
    onDocumentClick((event) => this.closeFromOutside(event));

    // El valor puede cambiar desde afuera (writeValue, [(value)], formField).
    // Reformatear mientras el campo tiene foco movería el caret bajo el cursor,
    // así que solo se sincroniza cuando no está enfocado.
    effect(() => {
      const iso = this.value();
      if (this.focusedField) return;
      this.text.set(this.display(iso));
    });
  }

  private display(iso: string): string {
    return formatTimeForDisplay(iso, {
      locale: this.locale(),
      hourFormat: this.hourFormat(),
      showSeconds: this.showSeconds(),
    });
  }

  /** Precedencia: manual > parseo > Signal Forms (tras touched). */
  protected readonly resolvedError = computed(() => {
    if (this.error()) return this.error();
    if (this.parseError()) return this.parseError();
    if (this.touched()) {
      const first = this.errors()[0];
      if (first) return first.message ?? first.kind ?? 'Campo inválido';
    }
    return '';
  });

  // --- Modelo del panel ---

  /** Pasa una hora a la precisión que el componente publica. */
  private canonical(h: number, m: number, s: number): string {
    return toIsoTime(h, m, s, this.showSeconds());
  }

  /** ¿Esta hora incumple min/max o está en la lista de no disponibles? */
  protected readonly isTimeDisabled = (iso: string): boolean => {
    const min = this.min();
    if (min && compareTimes(iso, min) < 0) return true;

    const max = this.max();
    if (max && compareTimes(iso, max) > 0) return true;

    if (this.disabledTimes().some((t) => compareTimes(t, iso) === 0)) return true;
    return !!this.timeDisabled()?.(iso);
  };

  /** Pone la hora actual en el campo. */
  protected pickNow() {
    const p = parseIsoTime(now(this.minuteStep()))!;
    this.commit(this.canonical(p.h, p.m, p.s));
  }

  /** Elegir en una columna. Emite en vivo y NO cierra el panel. */
  protected commit(iso: string) {
    this.dirty = true;
    this.value.set(iso);
    this.text.set(this.display(iso));
    this.parseError.set('');
    this.onChange(iso);
    this.onTouched();
  }

  // --- Sincronización texto -> valor ---

  protected onTextInput(next: string) {
    this.dirty = true;
    this.text.set(next);
    // Al teclear NUNCA se muestra error: '9:' es un estado de camino válido.
    this.parseError.set('');

    // `parseLocalizedTime` devuelve la forma canónica con segundos; se vuelve a
    // partir para poder aplicarle la precisión del componente y las reglas.
    const parsed = parseIsoTime(
      parseLocalizedTime(next, { locale: this.locale(), hourFormat: this.hourFormat() }) ?? '',
    );
    // Texto que no se entiende, o que se entiende pero apunta a una hora
    // prohibida, deja el valor vacío: el formulario no debe ver algo inválido.
    const next24 = parsed ? this.canonical(parsed.h, parsed.m, parsed.s) : '';
    this.value.set(next24 && !this.isTimeDisabled(next24) ? next24 : '');
    this.onChange(this.value());
  }

  protected onFocus() {
    this.focusedField = true;
  }

  /**
   * Al salir del campo se revela el error, si lo hay.
   *
   * Solo se valida texto que el usuario editó: si el valor vino de afuera y
   * nadie tecleó, pasar con Tab por un formulario precargado no debe borrar nada
   * ni marcar error.
   */
  protected onBlur() {
    this.focusedField = false;
    this.onTouched();

    if (!this.dirty) {
      this.text.set(this.display(this.value()));
      return;
    }

    this.parseError.set(this.validateText(this.text()));
    if (!this.parseError() && this.value()) {
      this.text.set(this.display(this.value()));
    }
  }

  /** Devuelve el mensaje adecuado, o '' si el texto está bien. */
  private validateText(text: string): string {
    if (!text.trim()) return '';

    const parsed = parseIsoTime(
      parseLocalizedTime(text, { locale: this.locale(), hourFormat: this.hourFormat() }) ?? '',
    );
    if (!parsed) {
      // Distinguir "no existe" de "no se entiende": si los números están
      // completos pero el reloj no llega ahí, el mensaje debe decirlo.
      const chunks = text
        .trim()
        .split(/[^\d]+/)
        .filter(Boolean);
      const looksComplete = chunks.length >= 2;
      return looksComplete ? 'Esa hora no existe' : 'Hora incompleta o inválida';
    }

    const iso = this.canonical(parsed.h, parsed.m, parsed.s);

    const min = this.min();
    if (min && compareTimes(iso, min) < 0) {
      return `La hora debe ser posterior a ${this.display(min)}`;
    }

    const max = this.max();
    if (max && compareTimes(iso, max) > 0) {
      return `La hora debe ser anterior a ${this.display(max)}`;
    }

    if (this.disabledTimes().some((t) => compareTimes(t, iso) === 0) || this.timeDisabled()?.(iso)) {
      return 'Esa hora no está disponible';
    }

    return '';
  }

  // --- Panel flotante ---

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  readonly open = signal(false);
  /** Evita el parpadeo: el panel no se ve hasta estar posicionado. */
  protected readonly ready = signal(false);
  protected readonly panelTop = signal(0);
  protected readonly panelLeft = signal(0);

  /**
   * El panel está portalizado a nivel de <body>, así que ya no se puede buscar
   * con un querySelector desde el host: hay que quedarse con la referencia de la
   * plantilla.
   */
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly columnsRef = viewChild(TimeColumnsComponent);

  private readonly scrollTeardown = (() => {
    const onScroll = () => this.open() && this.updatePosition();
    // Captura para que también reposicione al hacer scroll en un contenedor
    // interno, no solo en la ventana. Se excluye el scroll de las propias
    // columnas, que no mueve el panel.
    window.addEventListener('scroll', onScroll, true);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('scroll', onScroll, true));
  })();

  protected toggle() {
    if (this.isDisabled() || this.readonly()) return;
    this.open() ? this.close() : this.openPanel();
  }

  /**
   * En modo solo-selección toda la caja es el trigger, no solo el reloj del
   * final. `readonly` sigue significando campo inerte: ni se teclea ni se abre
   * nada.
   */
  protected onFieldClick(event: MouseEvent) {
    // La etiqueta y el mensaje también están dentro de ui-input. Pulsar la etiqueta ya hace clic en
    // el campo por su cuenta: contarla aparte abriría el panel y lo cerraría en el mismo gesto.
    const box = this.textInputEl()?.parentElement;
    if (this.typeable() || !box?.contains(event.target as Node)) return;
    this.toggle();
  }

  /**
   * Teclado del campo en modo solo-selección: se abre igual que un `ui-select`.
   * Con `typeable` no se toca nada, para no comerse el Espacio de quien escribe.
   */
  protected onFieldKeydown(event: KeyboardEvent) {
    if (this.typeable() || this.open()) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.toggle();
    }
  }

  private openPanel() {
    this.ready.set(false);
    this.open.set(true);
    // afterNextRender y no requestAnimationFrame: un rAF dispara antes de que el
    // panel esté montado y lo deja mal posicionado hasta el primer resize.
    afterNextRender(
      () => {
        this.updatePosition();
        this.ready.set(true);
        this.columnsRef()?.scrollToSelected();
        this.panelEl()?.focus();
      },
      { injector: this.injector },
    );
  }

  protected close(returnFocus = true) {
    if (!this.open()) return;
    this.open.set(false);
    this.ready.set(false);
    if (returnFocus) this.textInputEl()?.focus();
  }

  private panelEl(): HTMLElement | null {
    return this.panelRef()?.nativeElement ?? null;
  }
  private textInputEl(): HTMLElement | null {
    return this.el.nativeElement.querySelector('input');
  }

  private updatePosition() {
    const panel = this.panelEl();
    const trigger = this.el.nativeElement.querySelector('[data-trigger]') as HTMLElement | null;
    if (!panel || !trigger) return;

    // Se ancla a la caja del campo y no al botón, que es más bajo: así el panel no pisa el borde.
    const field = trigger.closest('ui-input')?.querySelector('input')?.parentElement ?? trigger;
    const t = field.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const placement = positionOverlay(
      { top: t.top, left: t.left, width: t.width, height: t.height },
      { width: p.width, height: p.height },
      { width: window.innerWidth, height: window.innerHeight },
      'end',
    );

    this.panelTop.set(placement.top);
    this.panelLeft.set(placement.left);
  }

  @HostListener('window:resize')
  protected onResize() {
    if (this.open()) this.updatePosition();
  }

  private closeFromOutside(event: MouseEvent) {
    if (!this.open()) return;
    // El panel vive fuera del host (portalizado): hay que preguntar por los dos,
    // o cualquier clic dentro de las columnas cerraría el panel.
    if (!containsTarget(event.target as Node, this.el.nativeElement, this.panelEl())) {
      this.close(false);
    }
  }

  /**
   * Teclado del panel. Va colgado del propio panel en la plantilla: al estar
   * portalizado fuera del host, un @HostListener ya no vería estas teclas.
   */
  protected onPanelKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }
    this.columnsRef()?.onKeydown(event);
  }

  /**
   * El panel no es modal: no hay trampa de foco, así que tabular fuera lo
   * cierra. `relatedTarget` es a dónde va el foco; si sigue dentro del host o
   * del propio panel (por ejemplo de una columna a otra) no se cierra nada.
   */
  protected onPanelFocusout(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (containsTarget(next, this.el.nativeElement, this.panelEl())) return;
    this.close(false);
  }

  // --- ControlValueAccessor ---
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string): void {
    // Basura real se normaliza a '': no hay nada que mostrar.
    const parsed = typeof value === 'string' && isValidIsoTime(value) ? parseIsoTime(value) : null;
    const iso = parsed ? this.canonical(parsed.h, parsed.m, parsed.s) : '';
    this.value.set(iso);
    this.text.set(this.display(iso));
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
