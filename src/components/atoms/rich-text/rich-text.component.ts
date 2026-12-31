import {
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase } from '../../shared/field-base';
import { FieldMessageComponent } from '../../shared/field-message.component';
import { CONTROL_FOCUS, FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';
import { PANEL_DIVIDER } from '../../shared/panel-styles';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import {
  IconData,
  iconBold,
  iconItalic,
  iconLink,
  iconList,
  iconListOrdered,
  iconQuote,
  iconRedo,
  iconText,
  iconUnderline,
  iconUndo,
} from '../icon/icons';
import { InputComponent } from '../input/input.component';
import { safeUrl, sanitizeHtml } from './sanitize';

export type RichTextTool =
  | 'heading'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'bullets'
  | 'numbers'
  | 'quote'
  | 'link'
  | 'undo'
  | 'redo';

interface Tool {
  label: string;
  icon: IconData;
  /** Orden del navegador que aplica el formato. */
  command?: string;
  /** Con `formatBlock`: la etiqueta que se pone y se quita. */
  block?: string;
  keys?: string;
}

const TOOLS: Record<RichTextTool, Tool> = {
  heading: { label: 'Título', icon: iconText, command: 'formatBlock', block: 'h2' },
  bold: { label: 'Negrita', icon: iconBold, command: 'bold', keys: 'B' },
  italic: { label: 'Cursiva', icon: iconItalic, command: 'italic', keys: 'I' },
  underline: { label: 'Subrayado', icon: iconUnderline, command: 'underline', keys: 'U' },
  bullets: { label: 'Lista', icon: iconList, command: 'insertUnorderedList' },
  numbers: { label: 'Lista numerada', icon: iconListOrdered, command: 'insertOrderedList' },
  quote: { label: 'Cita', icon: iconQuote, command: 'formatBlock', block: 'blockquote' },
  link: { label: 'Enlace', icon: iconLink, keys: 'K' },
  undo: { label: 'Deshacer', icon: iconUndo, command: 'undo' },
  redo: { label: 'Rehacer', icon: iconRedo, command: 'redo' },
};
const ALL = Object.keys(TOOLS) as RichTextTool[];

/** Cómo se ve el texto con formato, al escribirlo y al mostrarlo. */
const PROSE =
  'text-sm leading-relaxed break-words text-[var(--color-foreground)] [&>*+*]:mt-2.5 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li+li]:mt-1 [&_blockquote]:border-l-2 [&_blockquote]:border-[color-mix(in_oklab,var(--color-foreground)_22%,transparent)] [&_blockquote]:pl-3 [&_blockquote]:text-[var(--color-muted-foreground)] [&_a]:text-[color-mix(in_oklab,var(--color-primary),var(--color-foreground)_var(--primary-ink,0%))] [&_a]:underline [&_a]:underline-offset-2';

/** Muestra el HTML de `ui-rich-text` con su mismo aspecto, y lo limpia antes. */
@Component({
  selector: 'ui-rich-text-view',
  template: '',
  host: { '[class]': 'classes', '[innerHTML]': 'clean()' },
})
export class RichTextViewComponent {
  readonly html = input.required<string>();
  protected readonly classes = `block ${PROSE}`;
  protected readonly clean = computed(() => sanitizeHtml(this.html()));
}

let nextId = 0;

/**
 * Editor de texto con formato: títulos, negrita, listas, citas y enlaces. El valor es HTML limpio, solo
 * con esas etiquetas; lo que se pega de otro sitio pierde sus estilos.
 *
 * Para mostrarlo después usa `ui-rich-text-view`. Si el HTML se guarda en un servidor, límpialo
 * también ahí: lo que llega de un navegador nunca es de fiar.
 *
 * @example
 * ```html
 * <ui-rich-text label="Notas" placeholder="Escribe aquí…" [(value)]="notas" />
 * <ui-rich-text-view [html]="notas()" />
 * ```
 */
@Component({
  selector: 'ui-rich-text',
  templateUrl: './rich-text.component.html',
  imports: [ButtonComponent, FieldMessageComponent, IconComponent, InputComponent],
  host: { class: 'block', '(document:selectionchange)': 'onSelection()' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RichTextComponent), multi: true },
  ],
})
export class RichTextComponent extends FieldBase<string> implements ControlValueAccessor {
  readonly value = model<string>('');
  readonly placeholder = input<string>('');
  /** Qué botones se muestran, y en qué orden. */
  readonly tools = input<readonly RichTextTool[]>(ALL);
  /** Alto mínimo de la zona de escribir, en CSS. */
  readonly minHeight = input<string>('8rem');
  readonly id = input<string>(`ui-rich-text-${nextId++}`);

  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly editorRef = viewChild.required<ElementRef<HTMLElement>>('editor');
  private readonly urlRef = viewChild('urlField', { read: ElementRef<HTMLElement> });

  /** El HTML que salió del propio editor: si el valor es este, no hay nada que volver a pintar. */
  private own = '';
  protected readonly empty = computed(() => !this.value());
  /** Herramientas encendidas donde está el cursor. */
  private readonly active = signal<ReadonlySet<RichTextTool>>(new Set());
  protected readonly buttons = computed(() =>
    this.tools().map((id) => ({ id, ...TOOLS[id], on: this.active().has(id) })),
  );

  protected readonly linking = signal(false);
  protected readonly url = signal('');
  protected readonly urlError = signal('');
  /** Dónde estaba el cursor antes de ir a escribir el enlace. */
  private range: Range | null = null;

  constructor() {
    super();
    effect(() => {
      const value = this.value() ?? '';
      const editor = this.editorRef().nativeElement;
      // Repintar lo que se acaba de escribir movería el cursor al principio.
      if (value !== this.own) {
        this.own = value;
        editor.innerHTML = sanitizeHtml(value);
      }
    });
    // Enter abre un párrafo, como en cualquier editor; por defecto algunos navegadores ponen un <div>.
    afterNextRender(() => this.doc.execCommand?.('defaultParagraphSeparator', false, 'p'));
  }

  protected onInput() {
    const html = sanitizeHtml(this.editorRef().nativeElement.innerHTML);
    this.own = html;
    this.value.set(html);
    this.onChange(html);
  }

  protected onPaste(event: ClipboardEvent) {
    const data = event.clipboardData;
    if (!data) return;
    event.preventDefault();
    const html = data.getData('text/html');
    if (html) this.exec('insertHTML', sanitizeHtml(html));
    else this.exec('insertText', data.getData('text/plain'));
  }

  protected onKeydown(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
    const tool = this.buttons().find((t) => t.keys?.toLowerCase() === event.key.toLowerCase());
    if (!tool) return;
    event.preventDefault();
    this.run(tool.id);
  }

  /** Aplica una herramienta sobre lo seleccionado. */
  protected run(id: RichTextTool) {
    if (!this.editable()) return;
    if (id === 'link') return this.startLink();
    const { command, block } = TOOLS[id];
    this.editorRef().nativeElement.focus();
    this.exec(command!, block && (this.active().has(id) ? '<p>' : `<${block}>`));
  }

  /**
   * `execCommand` está marcado como obsoleto, pero sigue siendo lo único que todos los navegadores
   * entienden para dar formato conservando el historial de deshacer.
   */
  private exec(command: string, value?: string) {
    this.doc.execCommand?.(command, false, value);
    this.onInput();
    this.onSelection();
  }

  /** Enciende los botones según dónde quede el cursor. */
  protected onSelection() {
    const editor = this.editorRef().nativeElement;
    const node = this.doc.getSelection()?.anchorNode;
    if (!node || !editor.contains(node)) return;
    const element = node instanceof Element ? node : node.parentElement;
    const on = this.tools().filter((id) => {
      const { command, block } = TOOLS[id];
      if (id === 'link') return !!element?.closest('a');
      if (block) return !!element?.closest(block);
      if (id === 'undo' || id === 'redo') return false;
      return !!this.doc.queryCommandState?.(command!);
    });
    this.active.set(new Set(on));
  }

  // --- Enlaces ---

  private startLink() {
    const selection = this.doc.getSelection();
    this.range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    const node = this.range?.startContainer;
    const element = node instanceof Element ? node : node?.parentElement;
    this.url.set(element?.closest('a')?.getAttribute('href') ?? '');
    this.urlError.set('');
    this.linking.set(true);
    afterNextRender(() => this.urlRef()?.nativeElement.querySelector('input')?.focus(), {
      injector: this.injector,
    });
  }

  protected applyLink() {
    const url = safeUrl(this.url());
    if (this.url().trim() && !url) {
      this.urlError.set('Escribe una dirección completa, como ejemplo.com');
      return;
    }
    this.restore();
    if (!url) return this.exec('unlink');
    // Sin nada seleccionado, el enlace es su propia dirección.
    if (this.range?.collapsed) {
      const link = this.doc.createElement('a');
      link.href = url;
      link.textContent = this.url().trim();
      this.exec('insertHTML', link.outerHTML);
    } else this.exec('createLink', url);
  }

  protected cancelLink() {
    this.restore();
  }

  private restore() {
    this.linking.set(false);
    this.editorRef().nativeElement.focus();
    const selection = this.doc.getSelection();
    if (!this.range || !selection) return;
    selection.removeAllRanges();
    selection.addRange(this.range);
  }

  /** Vacío, se empieza ya dentro de un párrafo: si no, la primera línea quedaría suelta. */
  protected onEnter() {
    const editor = this.editorRef().nativeElement;
    if (!this.editable() || editor.textContent || editor.children.length) return;
    editor.innerHTML = '<p><br></p>';
    this.doc.getSelection()?.setPosition(editor.firstChild, 0);
  }

  protected onLeave() {
    this.active.set(new Set());
    this.onTouched();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  // --- Clases ---

  protected readonly boxClasses = computed(() => {
    const edge = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : `${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_45%)]`;
    return `overflow-hidden rounded-[10px] transition-[border-color] ${FIELD_WELL} ${edge} ${this.isDisabled() ? 'opacity-50' : ''}`;
  });
  protected readonly barClasses = `flex flex-wrap items-center gap-0.5 border-b-[length:var(--hairline,1px)] p-1 ${PANEL_DIVIDER}`;
  protected readonly linkClasses = `flex items-start gap-2 border-b-[length:var(--hairline,1px)] p-2 ${PANEL_DIVIDER}`;
  protected readonly editorClasses = computed(
    () =>
      `ui-scroll relative max-h-96 overflow-y-auto px-3 py-2.5 outline-none ${PROSE} ${this.empty() ? 'before:pointer-events-none before:absolute before:text-[var(--color-muted-foreground)] before:content-[attr(data-placeholder)]' : ''}`,
  );
  protected toolClasses(on: boolean): string {
    return `flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-40 ${on ? 'bg-[color-mix(in_oklab,var(--color-foreground)_10%,transparent)] text-[var(--color-foreground)]' : 'text-[var(--color-muted-foreground)] hover:bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)] hover:text-[var(--color-foreground)]'} ${CONTROL_FOCUS}`;
  }
}
