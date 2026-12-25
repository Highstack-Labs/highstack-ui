import {
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase, FieldSize } from '../../shared/field-base';
import { FieldMessageComponent } from '../../shared/field-message.component';
import { FIELD_EDGE, FIELD_NO_ZOOM, FIELD_WELL } from '../../shared/field-styles';
import { normalizeText } from '../../shared/text-search';
import { BadgeComponent } from '../badge/badge.component';
import { LabelComponent } from '../label/label.component';

let nextId = 0;

/**
 * Lista de etiquetas que se escriben a mano: palabras clave, correos, habilidades. Cada una se
 * agrega con Enter o coma, y pegar varias las separa. Para elegir de una lista usa `ui-combobox`
 * con `multiple`.
 *
 * @example
 * ```html
 * <ui-tag-input label="Etiquetas" placeholder="Escribe y presiona Enter" [(value)]="etiquetas" />
 * ```
 * ```ts
 * etiquetas = signal<string[]>([]);
 * ```
 */
@Component({
  selector: 'ui-tag-input',
  templateUrl: './tag-input.component.html',
  imports: [BadgeComponent, FieldMessageComponent, LabelComponent],
  // `relative`: ancla el texto oculto, que si no alargaría la página entera.
  host: { class: 'relative block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TagInputComponent), multi: true },
  ],
})
export class TagInputComponent extends FieldBase<string[]> implements ControlValueAccessor {
  protected readonly noZoom = FIELD_NO_ZOOM;
  readonly value = model<string[]>([]);
  readonly placeholder = input<string>('Agrega una etiqueta');
  /** Cuántas caben como mucho; 0 es sin límite. */
  readonly maxTags = input(0);
  /** Revisa cada etiqueta antes de agregarla: devuelve el motivo del rechazo, o '' si vale. */
  readonly validateTag = input<(tag: string) => string>();
  readonly id = input<string>(`ui-tag-input-${nextId++}`);

  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');
  protected readonly draft = signal('');
  /** Por qué no entró la última etiqueta. */
  private readonly rejected = signal('');
  /** Lo que acaba de pasar, para el lector de pantalla. */
  protected readonly status = signal('');

  protected readonly tags = computed(() => this.value() ?? []);
  protected readonly full = computed(
    () => this.maxTags() > 0 && this.tags().length >= this.maxTags(),
  );
  protected readonly message = computed(() => this.errorMessage() || this.rejected());

  protected onType(text: string) {
    this.rejected.set('');
    // La coma también separa; en un teléfono es más cómoda que Enter.
    if (/[,;\n]/.test(text)) this.add(text);
    else this.draft.set(text);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.draft().trim()) {
      // Sin esto, Enter enviaría el formulario con la etiqueta a medio agregar.
      event.preventDefault();
      this.add(this.draft());
    } else if (event.key === 'Backspace' && !this.draft() && this.tags().length) {
      this.remove(this.tags().length - 1);
    }
  }

  protected onPaste(event: ClipboardEvent) {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!/[,;\n\t]/.test(text)) return;
    event.preventDefault();
    this.add(this.draft() + text);
  }

  protected onBlur() {
    if (this.draft().trim()) this.add(this.draft());
    this.onTouched();
  }

  private add(text: string) {
    const next = [...this.tags()];
    const waiting: string[] = [];
    for (const tag of text.split(/[,;\n\t]+/).map((t) => t.trim())) {
      if (!tag || next.some((t) => normalizeText(t) === normalizeText(tag))) continue;
      const reason =
        this.maxTags() > 0 && next.length >= this.maxTags()
          ? `Caben ${this.maxTags()} como máximo`
          : this.validateTag()?.(tag);
      if (reason) {
        this.rejected.set(reason);
        waiting.push(tag);
      } else next.push(tag);
    }
    // Lo rechazado se queda escrito para poder corregirlo.
    this.write(waiting.join(', '));
    if (next.length > this.tags().length) {
      this.status.set(`${next.slice(this.tags().length).join(', ')}: agregado`);
      this.save(next);
    }
  }

  protected remove(index: number) {
    if (!this.editable()) return;
    this.status.set(`${this.tags()[index]}: quitado`);
    this.rejected.set('');
    this.save(this.tags().filter((_, i) => i !== index));
    this.focus();
  }

  private write(text: string) {
    this.draft.set(text);
    this.inputRef().nativeElement.value = text;
  }

  private save(tags: string[]) {
    this.value.set(tags);
    this.onChange(tags);
  }

  protected focus() {
    this.inputRef().nativeElement.focus();
  }

  protected readonly boxClasses = computed(() => {
    const sizes: Record<FieldSize, string> = {
      sm: 'min-h-8 px-1.5 py-1 text-xs rounded-[10px]',
      md: 'min-h-9 px-1.5 py-1 text-sm rounded-xl',
      lg: 'min-h-10 px-2 py-1.5 text-base rounded-[14px]',
    };
    const edge = this.message()
      ? 'border-[var(--color-destructive)]'
      : `${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)]`;
    const state = this.isDisabled()
      ? 'cursor-not-allowed opacity-50 bg-[var(--color-muted)]/40'
      : 'cursor-text';
    return `flex flex-wrap items-center gap-1.5 transition-[border-color,box-shadow] focus-within:shadow-[0_1px_2px_rgb(0_0_0/0.035),0_3px_8px_-3px_rgb(0_0_0/0.07)] ${FIELD_WELL} ${sizes[this.size()]} ${edge} ${state}`;
  });

  writeValue(value: string[] | null): void {
    this.value.set(value ?? []);
  }
}
