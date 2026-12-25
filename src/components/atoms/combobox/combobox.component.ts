import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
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
import { SpinnerComponent } from '../loading/loading.component';
import { CONTROL_FOCUS, FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';
import { containsTarget } from '../../shared/overlay-container';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { positionOverlay } from '../../shared/overlay-position';
import {
  PANEL_FLOAT,
  PANEL_ITEM,
  PANEL_ITEM_ACTIVE,
  PANEL_SURFACE,
} from '../../shared/panel-styles';
import { TONE, TONE_SOFT, TONE_TEXT } from '../../shared/tone-styles';

export type ComboboxSize = 'sm' | 'md' | 'lg';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Texto secundario bajo el label. También cuenta para la búsqueda. */
  description?: string;
  disabled?: boolean;
}

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface ComboboxValidationError {
  kind?: string;
  message?: string;
}

/** Alto máximo de la lista (px). */
const MAX_HEIGHT = 264;
/** Aire entre campo, panel y borde de la pantalla: el GAP más el MARGIN de positionOverlay. */
const CLEARANCE = 14;
/** Relleno del panel (p-1.5), para que la opción activa no quede pegada al borde. */
const PANEL_PADDING = 6;
/** Opciones que avanzan AvPág y RePág. */
const PAGE = 10;

/** Minúsculas y sin acentos, para que "mexico" encuentre "México". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

let nextId = 0;

/**
 * Select con búsqueda, de opción simple o múltiple.
 *
 * El valor es un `string` y, con `multiple`, un `string[]`. Se enlaza con `[(value)]`, con
 * ngModel / Reactive Forms y con Signal Forms, igual que ui-input y ui-select.
 *
 * El foco se queda siempre en el campo: la opción activa se señala con `aria-activedescendant`,
 * para poder seguir escribiendo mientras se navega con las flechas.
 *
 * @example
 * ```html
 * <ui-combobox label="País" [options]="paises" [(value)]="pais" />
 * <ui-combobox label="Etiquetas" multiple [options]="etiquetas" [(value)]="elegidas" />
 * ```
 */
@Component({
  selector: 'ui-combobox',
  templateUrl: './combobox.component.html',
  imports: [LabelComponent, SpinnerComponent, OverlayPortalDirective],
  host: { class: 'block', '(focusout)': 'onFocusOut($event)' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ComboboxComponent), multi: true },
  ],
})
export class ComboboxComponent<
  T extends string | readonly string[] = string,
> implements ControlValueAccessor {
  /** Valor elegido: `string`, o `string[]` con `multiple`. */
  readonly value = model<T>('' as T);
  readonly options = input<readonly ComboboxOption[]>([]);
  /** Permite elegir varias opciones, que se ven como etiquetas removibles. */
  readonly multiple = input(false, { transform: booleanAttribute });

  readonly placeholder = input<string>('Selecciona…');
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly size = input<ComboboxSize>('md');
  readonly id = input<string>(`ui-combobox-${nextId++}`);

  /** Muestra la × que borra la selección. */
  readonly clearable = input(true, { transform: booleanAttribute });
  /** Muestra «Cargando…» en lugar de la lista. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Ponlo a `false` si filtras tú, por ejemplo en el servidor, escuchando `searchChange`. */
  readonly filter = input(true, { transform: booleanAttribute });
  /** Texto cuando no hay nada que mostrar. Por defecto menciona lo que se buscó. */
  readonly emptyMessage = input<string>('');
  readonly loadingMessage = input<string>('Cargando…');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly ComboboxValidationError[]>([]);

  /** Lo que se escribe en el campo; vuelve a `''` al elegir o al cerrar. */
  readonly searchChange = output<string>();

  readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly fieldRef = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('box');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  // --- Selección ---

  protected readonly selectedValues = computed<readonly string[]>(() => {
    const value: string | readonly string[] = this.value();
    if (typeof value === 'string') return value ? [value] : [];
    return value;
  });

  /**
   * Todas las opciones vistas hasta ahora. Al buscar en el servidor, la lista nueva puede no traer
   * lo ya elegido, y su etiqueta se perdería.
   */
  private readonly known = linkedSignal<readonly ComboboxOption[], ReadonlyMap<string, string>>({
    source: this.options,
    computation: (options, previous) =>
      new Map([
        ...(previous?.value ?? []),
        ...options.map((o): [string, string] => [o.value, o.label]),
      ]),
  });

  protected readonly selected = computed(() =>
    this.selectedValues().map((value) => ({ value, label: this.known().get(value) ?? value })),
  );
  protected readonly tags = computed(() => (this.multiple() ? this.selected() : []));
  protected readonly canClear = computed(
    () => this.clearable() && this.editable() && this.selectedValues().length > 0,
  );

  // --- Búsqueda ---

  /** Lo que se está escribiendo; `null` si no se está buscando y el campo muestra lo elegido. */
  private readonly query = signal<string | null>(null);
  protected readonly text = computed(
    () => this.query() ?? (this.multiple() ? '' : (this.selected()[0]?.label ?? '')),
  );

  protected readonly visible = computed(() => {
    const words = normalize(this.query() ?? '').split(/\s+/);
    if (!this.filter() || !words[0]) return this.options();
    return this.options().filter((option) => {
      const target = normalize(`${option.label} ${option.description ?? ''}`);
      return words.every((word) => target.includes(word));
    });
  });

  /**
   * Opción resaltada. Al buscar es la primera coincidencia, para elegirla con Enter; sin buscar es
   * la ya elegida, o ninguna.
   */
  protected readonly activeIndex = linkedSignal<readonly ComboboxOption[], number>({
    source: this.visible,
    computation: (options) => {
      if (this.query()?.trim()) return options.findIndex((o) => !o.disabled);
      const [first] = this.selectedValues();
      return options.findIndex((o) => o.value === first && !o.disabled);
    },
  });

  // --- Textos y accesibilidad ---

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

  protected readonly emptyText = computed(() => {
    const query = this.query()?.trim();
    return this.emptyMessage() || (query ? `Sin resultados para «${query}»` : 'No hay opciones');
  });
  /** Lo que anuncia el lector de pantalla mientras cambia la lista. */
  protected readonly status = computed(() => {
    if (!this.open()) return '';
    if (this.loading()) return this.loadingMessage();
    const total = this.visible().length;
    if (!total) return this.emptyText();
    return total === 1 ? '1 opción' : `${total} opciones`;
  });

  protected readonly listboxId = computed(() => `${this.id()}-listbox`);
  protected readonly hasList = computed(
    () => this.open() && !this.loading() && this.visible().length > 0,
  );
  protected readonly activeId = computed(() =>
    this.hasList() && this.activeIndex() >= 0 ? this.optionId(this.activeIndex()) : null,
  );
  protected optionId(index: number) {
    return `${this.id()}-option-${index}`;
  }

  // --- Clases ---

  protected readonly fieldClasses = computed(() => {
    const sizeMap: Record<ComboboxSize, string> = {
      sm: 'min-h-8 gap-1.5 pr-2 text-xs rounded-[10px]',
      md: 'min-h-9 gap-1.5 pr-2.5 text-sm rounded-xl',
      lg: 'min-h-10 gap-2 pr-3 text-base rounded-[14px]',
    };
    const startMap: Record<ComboboxSize, string> = { sm: 'pl-2.5', md: 'pl-3', lg: 'pl-3.5' };
    const base = `flex w-full items-center py-[5px] transition-[color,background-color,border-color,box-shadow,opacity] ${FIELD_WELL}`;
    const state = this.hasError()
      ? 'border-[var(--color-destructive)] focus-within:shadow-[0_1px_2px_rgb(0_0_0/0.048),0_5px_12px_-4px_rgb(0_0_0/0.128)]'
      : `${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)] focus-within:shadow-[0_1px_2px_rgb(0_0_0/0.048),0_5px_12px_-4px_rgb(0_0_0/0.128)]`;
    const cursor = this.isDisabled()
      ? 'opacity-50 cursor-not-allowed bg-[var(--color-muted)]/40'
      : 'cursor-text';
    // Con etiquetas, el aire de la izquierda iguala al de arriba y abajo.
    const start = this.tags().length ? 'pl-[5px]' : startMap[this.size()];
    return [base, sizeMap[this.size()], start, state, cursor].join(' ');
  });

  protected readonly boxClasses = computed(() => {
    const sizeMap: Record<ComboboxSize, string> = { sm: 'h-5', md: 'h-6', lg: 'h-7' };
    const inset = this.tags().length ? 'pl-1' : '';
    // Crece con lo que se escribe y baja de línea si no cabe junto a las etiquetas.
    return `min-w-8 max-w-full flex-1 field-sizing-content supports-[field-sizing:content]:basis-auto border-0 bg-transparent p-0 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted-foreground)] disabled:cursor-not-allowed ${sizeMap[this.size()]} ${inset}`;
  });

  protected readonly tagClasses = computed(() => {
    const sizeMap: Record<ComboboxSize, string> = {
      sm: 'h-5 gap-0.5 pl-1.5 pr-0.5 text-[11px] rounded-[6px]',
      md: 'h-6 gap-1 pl-2 pr-1 text-xs rounded-[8px]',
      lg: 'h-7 gap-1 pl-2.5 pr-1.5 text-sm rounded-[10px]',
    };
    return `inline-flex max-w-full items-center font-medium ${sizeMap[this.size()]} ${TONE.neutral} ${TONE_TEXT} ${TONE_SOFT}`;
  });
  protected readonly removeClasses = `flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 transition hover:bg-[color-mix(in_oklab,currentColor_14%,transparent)] hover:opacity-100 disabled:pointer-events-none ${CONTROL_FOCUS}`;

  protected readonly iconClasses =
    'flex size-5 shrink-0 cursor-pointer items-center justify-center text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] disabled:pointer-events-none';

  protected readonly panelClasses = `pointer-events-auto fixed overflow-y-auto overscroll-contain p-1.5 outline-none transition-opacity duration-100 starting:opacity-0 motion-reduce:transition-none ${PANEL_SURFACE} ${PANEL_FLOAT}`;

  protected optionClasses(option: ComboboxOption, index: number) {
    const state = option.disabled
      ? 'pointer-events-none opacity-50'
      : `cursor-pointer ${index === this.activeIndex() ? PANEL_ITEM_ACTIVE : ''}`;
    return `flex items-center gap-2 select-none ${PANEL_ITEM} ${state}`;
  }

  constructor() {
    // El panel cambia de alto al filtrar y el campo al sumar etiquetas: hay que recolocarlo.
    afterRenderEffect(() => {
      if (!this.open()) return;
      this.visible();
      this.loading();
      this.selected();
      this.place();
    });

    effect((onCleanup) => {
      if (!this.open()) return;
      const place = () => this.place();
      // Capture=true reposiciona también con scroll de contenedores internos.
      window.addEventListener('scroll', place, true);
      window.addEventListener('resize', place);
      window.visualViewport?.addEventListener('resize', place);
      onCleanup(() => {
        window.removeEventListener('scroll', place, true);
        window.removeEventListener('resize', place);
        window.visualViewport?.removeEventListener('resize', place);
      });
    });
  }

  // --- Panel ---

  /** Ancla el panel al campo, del mismo ancho y sin taparlo nunca. */
  private place() {
    const panel = this.panelRef()?.nativeElement;
    if (!panel) return;

    const field = this.fieldRef().nativeElement.getBoundingClientRect();
    const view = window.visualViewport;
    // En el móvil, el teclado encoge la zona visible pero no `innerHeight`.
    const bottom = view ? view.offsetTop + view.height : window.innerHeight;
    // Con el alto limitado al hueco más grande, el panel siempre cabe arriba o abajo del campo.
    const room = Math.max(bottom - field.bottom, field.top) - CLEARANCE;

    panel.style.width = `${field.width}px`;
    panel.style.maxHeight = `${Math.max(96, Math.min(MAX_HEIGHT, room))}px`;
    const { top, left } = positionOverlay(field, panel.getBoundingClientRect(), {
      width: window.innerWidth,
      height: bottom,
    });
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  }

  private show() {
    if (this.open() || !this.editable()) return;
    this.open.set(true);
    this.scrollToActive();
  }

  close() {
    this.open.set(false);
    this.setQuery(null);
  }

  private setQuery(query: string | null) {
    const changed = (query ?? '') !== (this.query() ?? '');
    this.query.set(query);
    if (changed) this.searchChange.emit(query ?? '');
  }

  /** Abre mostrando toda la lista, con el texto seleccionado para que escribir lo reemplace. */
  private openFromField() {
    if (this.open()) return;
    this.show();
    if (!this.multiple()) this.inputRef().nativeElement.select();
  }

  /** Mantiene el foco en el campo al pulsar cualquier otra parte del componente. */
  protected keepFocus(event: MouseEvent) {
    if (event.target !== this.inputRef().nativeElement) event.preventDefault();
  }

  protected onFieldClick(event: MouseEvent) {
    // Los botones de dentro (quitar, borrar, abrir) tienen su propia acción.
    if (!this.editable() || (event.target as Element).closest('button')) return;
    this.inputRef().nativeElement.focus();
    this.openFromField();
  }

  protected toggle() {
    this.inputRef().nativeElement.focus();
    if (this.open()) this.close();
    else this.openFromField();
  }

  protected onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (containsTarget(next, this.host, this.panelRef()?.nativeElement ?? null)) return;
    this.close();
    this.onTouched();
  }

  // --- Elegir y quitar ---

  private commit(values: readonly string[]) {
    const next = (this.multiple() ? values : (values[0] ?? '')) as T;
    this.value.set(next);
    this.onChange(next);
  }

  protected choose(option: ComboboxOption) {
    if (option.disabled) return;
    if (!this.multiple()) {
      this.commit([option.value]);
      this.close();
      return;
    }
    const values = this.selectedValues();
    this.commit(
      values.includes(option.value)
        ? values.filter((v) => v !== option.value)
        : [...values, option.value],
    );
    // La lista sigue abierta para elegir más, sin perder el sitio.
    this.setQuery(null);
    this.activeIndex.set(this.visible().findIndex((o) => o.value === option.value));
    this.scrollToActive();
  }

  protected removeTag(index: number) {
    if (!this.editable()) return;
    const buttons = this.tagButtons();
    // El botón va a desaparecer: antes se pasa el foco a la etiqueta vecina.
    if (document.activeElement === buttons[index]) {
      (buttons[index + 1] ?? buttons[index - 1] ?? this.inputRef().nativeElement).focus();
    }
    this.commit(this.selectedValues().filter((_, i) => i !== index));
    this.onTouched();
  }

  protected clear() {
    this.commit([]);
    this.setQuery(null);
    this.onTouched();
    this.inputRef().nativeElement.focus();
  }

  // --- Teclado ---

  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.setQuery(text);
    // En simple, vaciar el campo es la forma natural de quitar lo elegido.
    if (!text && !this.multiple() && this.clearable() && this.selectedValues().length) {
      this.commit([]);
    }
    this.show();
    this.scrollToActive();
  }

  protected onKeydown(event: KeyboardEvent) {
    // Las teclas que confirman un acento o un ideograma no son para la lista.
    if (event.isComposing || !this.editable()) return;
    const last = this.selectedValues().length - 1;
    const box = this.inputRef().nativeElement;
    const atStart = box.selectionStart === 0 && box.selectionEnd === 0;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (this.open()) return this.move(step);
        this.openFromField();
        if (this.activeIndex() < 0) this.move(step);
        return;
      }
      case 'Backspace':
        if (this.multiple() && atStart && last >= 0) this.removeTag(last);
        return;
      case 'ArrowLeft':
        if (this.multiple() && atStart && last >= 0) {
          event.preventDefault();
          this.tagButtons()[last]?.focus();
        }
        return;
    }

    if (!this.open()) return;
    switch (event.key) {
      case 'Enter': {
        // Con la lista abierta, Enter elige: no debe enviar el formulario.
        event.preventDefault();
        const option = this.visible()[this.activeIndex()];
        if (option && !this.loading()) this.choose(option);
        return;
      }
      case 'Escape':
        // Solo cierra la lista: el modal o el drawer que la contiene sigue abierto.
        event.preventDefault();
        event.stopPropagation();
        return this.close();
      case 'PageDown':
      case 'PageUp':
        event.preventDefault();
        return this.move(event.key === 'PageDown' ? PAGE : -PAGE, false);
      case 'Home':
      case 'End':
        event.preventDefault();
        return this.move(event.key === 'End' ? Infinity : -Infinity, false);
    }
  }

  /** Con el foco en una etiqueta: ←/→ pasan a la vecina y Supr o Retroceso la quitan. */
  protected onTagKeydown(event: KeyboardEvent, index: number) {
    const buttons = this.tagButtons();
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        return buttons[Math.max(0, index - 1)].focus();
      case 'ArrowRight':
        event.preventDefault();
        return (buttons[index + 1] ?? this.inputRef().nativeElement).focus();
      case 'Backspace':
      case 'Delete':
        event.preventDefault();
        return this.removeTag(index);
    }
  }

  private tagButtons() {
    return this.host.querySelectorAll<HTMLButtonElement>('[data-tag]');
  }

  /** Mueve la opción activa saltando las deshabilitadas; con `wrap` da la vuelta en los extremos. */
  private move(step: number, wrap = true) {
    if (this.loading()) return;
    const enabled = this.visible().flatMap((o, i) => (o.disabled ? [] : [i]));
    if (!enabled.length) return;

    const last = enabled.length - 1;
    const current = enabled.indexOf(this.activeIndex());
    let next = current + step;
    if (wrap && current < 0) next = step > 0 ? 0 : last;
    else if (wrap) next = (next + enabled.length) % enabled.length;
    this.activeIndex.set(enabled[Math.min(last, Math.max(0, next))]);
    this.scrollToActive();
  }

  private scrollToActive() {
    afterNextRender(
      () => {
        const panel = this.panelRef()?.nativeElement;
        const item = panel?.querySelector<HTMLElement>('[data-active]');
        if (!panel || !item) return;
        // scrollTop a mano y no scrollIntoView, que también movería la página.
        const top = item.offsetTop - PANEL_PADDING;
        const bottom = item.offsetTop + item.offsetHeight + PANEL_PADDING;
        if (top < panel.scrollTop) panel.scrollTop = top;
        else if (bottom > panel.scrollTop + panel.clientHeight) {
          panel.scrollTop = bottom - panel.clientHeight;
        }
      },
      { injector: this.injector },
    );
  }

  // --- ControlValueAccessor ---
  private onChange: (value: T) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: T | null): void {
    this.value.set(value ?? ((this.multiple() ? [] : '') as unknown as T));
  }
  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}
