import {
  Directive,
  ElementRef,
  Injector,
  Signal,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { containsTarget } from './overlay-container';
import { positionOverlay } from './overlay-position';
import { trackOverlay, visibleBottom } from './overlay-track';
import { PANEL_FLOAT, PANEL_SURFACE } from './panel-styles';

export type PickerSize = 'sm' | 'md' | 'lg';

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface PickerValidationError {
  kind?: string;
  message?: string;
}

/** Signal Forms escribe `undefined` en min y max; dentro siempre son string. */
const limit = (value: string | undefined) => value ?? '';

/**
 * Lo común a los campos que se eligen en un panel y guardan un string: mes, fecha con hora.
 *
 * El campo entero es el disparador. Cada selector aporta el texto que se ve, cómo se valida un valor
 * que llega de fuera y qué recibe el foco al abrir. La plantilla marca el campo con `#field` y el
 * panel con `#panel`.
 */
@Directive({ host: { class: 'block', '(focusout)': 'onFocusOut($event)' } })
export abstract class PickerBase implements ControlValueAccessor {
  /** El valor elegido, o `''` si no hay. */
  readonly value = model<string>('');

  readonly label = input<string>('');
  readonly hint = input<string>('');
  /** Mensaje de error manual; gana sobre los de Signal Forms. */
  readonly error = input<string>('');
  readonly name = input<string>('');
  readonly size = input<PickerSize>('md');
  /** Muestra la × que borra lo elegido. */
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly locale = input<string>('es-MX');

  readonly min = input('', { transform: limit });
  readonly max = input('', { transform: limit });
  /** `[mín, máx]` en un solo input, para usar con `[formField]`, que no deja poner min ni max. */
  readonly bounds = input<readonly [string, string]>();

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly PickerValidationError[]>([]);

  /** Lo que se lee en el campo. */
  protected abstract readonly text: Signal<string>;
  /** Deja pasar un valor bien escrito y convierte lo demás en `''`. */
  protected abstract normalize(value: unknown): string;
  /** Prepara el panel antes de abrirlo. */
  protected abstract onOpen(): void;
  /** Qué recibe el foco dentro del panel. */
  protected abstract focusTarget(panel: HTMLElement): HTMLElement | null;

  readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());
  protected readonly canClear = computed(
    () => this.clearable() && this.editable() && !!this.text(),
  );

  protected readonly low = computed(() => this.bounds()?.[0] || this.min());
  protected readonly high = computed(() => this.bounds()?.[1] || this.max());

  protected readonly panelClasses = `pointer-events-auto fixed max-w-[calc(100vw-1rem)] outline-none transition-opacity duration-100 starting:opacity-0 motion-reduce:transition-none ${PANEL_SURFACE} ${PANEL_FLOAT}`;
  protected readonly iconClasses =
    'relative flex shrink-0 cursor-pointer items-center text-[var(--color-muted-foreground)] transition-colors after:absolute after:-inset-1 hover:text-[var(--color-foreground)] disabled:cursor-not-allowed';

  constructor() {
    afterRenderEffect(() => this.open() && this.place());
    trackOverlay(this.open, () => this.place());
  }

  // --- Panel ---

  private place() {
    const panel = this.panelRef()?.nativeElement;
    // La caja del campo, sin la etiqueta ni el mensaje de abajo.
    const field = this.input()?.parentElement;
    if (!panel || !field) return;
    const { top, left } = positionOverlay(
      field.getBoundingClientRect(),
      panel.getBoundingClientRect(),
      { width: window.innerWidth, height: visibleBottom() },
    );
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  protected toggle() {
    if (this.open()) return this.close();
    if (!this.editable()) return;
    this.onOpen();
    this.open.set(true);
    this.focusPanel();
  }

  /** Lleva el foco a donde diga el selector, cuando el panel ya se haya pintado. */
  protected focusPanel() {
    afterNextRender(
      () => {
        const panel = this.panelRef()?.nativeElement;
        if (panel) (this.focusTarget(panel) ?? panel).focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  /** Evita que el foco se pierda (y el panel se cierre) cuando va a desaparecer lo que lo tiene. */
  protected holdFocus() {
    this.panelRef()?.nativeElement.focus({ preventScroll: true });
  }

  protected close(returnFocus = true) {
    if (!this.open()) return;
    this.open.set(false);
    if (returnFocus) this.input()?.focus();
  }

  /** La etiqueta y el mensaje también están dentro de ui-input, pero no abren el panel. */
  protected onFieldClick(event: MouseEvent) {
    if (this.input()?.parentElement?.contains(event.target as Node)) this.toggle();
  }

  protected onFieldKeydown(event: KeyboardEvent) {
    if (this.open() || !['Enter', ' ', 'ArrowDown'].includes(event.key)) return;
    // Sobre la × o el ícono, Enter y Espacio son para ese botón.
    if (event.target !== this.input()) return;
    event.preventDefault();
    this.toggle();
  }

  protected onPanelKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    // Solo cierra este panel: el modal o el drawer que lo contiene sigue abierto.
    event.preventDefault();
    this.close();
  }

  /** Sin trampa de foco: salir del campo y del panel, con Tab o con un clic, lo cierra. */
  protected onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (containsTarget(next, this.host, this.panelRef()?.nativeElement ?? null)) return;
    this.close(false);
    this.onTouched();
  }

  private input(): HTMLInputElement | null {
    return this.host.querySelector('input');
  }

  // --- Valor ---

  protected save(value: string) {
    this.value.set(value);
    this.onChange(value);
  }

  protected clear() {
    this.save('');
    this.input()?.focus();
  }

  // --- ControlValueAccessor ---
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    this.value.set(this.normalize(value));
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
