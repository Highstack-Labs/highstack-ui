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
import { LabelComponent } from '../label/label.component';
import { ProgressComponent } from '../loading/loading.component';
import { CONTROL_FOCUS, FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';
import { PANEL_SURFACE } from '../../shared/panel-styles';
import { describeAccept, formatBytes, matchesAccept } from './file-upload-utils';
import { IconComponent } from '../icon/icon.component';
import { iconAlert, iconCheck, iconClose, iconDocument, iconUpload } from '../icon/icons';

export type FileUploadSize = 'sm' | 'md' | 'lg';

/** Cómo va la subida de un archivo. La lleva la app; el componente solo la pinta. */
export interface FileUploadState {
  /** De 0 a 100. Con 100 el archivo se marca como listo. */
  progress?: number;
  /** Mensaje si la subida falló. */
  error?: string;
}

/** Archivo que no se agregó: por su tipo, por su tamaño o porque ya no caben más. */
export interface FileRejection {
  file: File;
  reason: 'type' | 'size' | 'count';
  message: string;
}

/** Forma laxa de un error de validación (Signal Forms entrega { kind, message? }). */
interface FileUploadValidationError {
  kind?: string;
  message?: string;
}

let nextId = 0;

/**
 * Zona para arrastrar o elegir archivos, con la lista de los elegidos.
 *
 * No sube nada: avisa con `filesAdded` y `fileRemoved`, y la app devuelve el avance de cada archivo
 * en `states`. El valor es siempre un `File[]`, también con un solo archivo.
 *
 * @example
 * ```html
 * <ui-file-upload
 *   label="Documentos"
 *   multiple
 *   accept=".pdf,image/*"
 *   [maxSize]="5 * 1024 * 1024"
 *   [(value)]="archivos"
 *   [states]="avance()"
 *   (filesAdded)="subir($event)"
 *   (fileRemoved)="cancelar($event)"
 * />
 * ```
 */
@Component({
  selector: 'ui-file-upload',
  templateUrl: './file-upload.component.html',
  imports: [IconComponent, LabelComponent, ProgressComponent],
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FileUploadComponent), multi: true },
  ],
})
export class FileUploadComponent implements ControlValueAccessor {
  protected readonly iconAlert = iconAlert;
  protected readonly iconCheck = iconCheck;
  protected readonly iconClose = iconClose;
  protected readonly iconDocument = iconDocument;
  protected readonly iconUpload = iconUpload;

  /** Archivos elegidos. */
  readonly value = model<File[]>([]);
  /** Avance o error de cada archivo, con el propio `File` como clave. */
  readonly states = input<ReadonlyMap<File, FileUploadState>>(new Map());

  readonly multiple = input(false, { transform: booleanAttribute });
  /** Tipos permitidos, como el atributo nativo: `'.pdf,image/*'`. */
  readonly accept = input<string>('');
  /** Tamaño máximo de cada archivo, en bytes. */
  readonly maxSize = input<number>();
  /** Cantidad máxima de archivos, con `multiple`. */
  readonly maxFiles = input<number>();

  /** Texto de la zona. Por defecto invita a arrastrar o elegir. */
  readonly placeholder = input<string>('');
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly size = input<FileUploadSize>('md');
  readonly id = input<string>(`ui-file-upload-${nextId++}`);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly FileUploadValidationError[]>([]);

  /** Archivos que pasaron los límites: es el momento de empezar a subirlos. */
  readonly filesAdded = output<File[]>();
  /** Archivo quitado de la lista: es el momento de cancelar su subida. */
  readonly fileRemoved = output<File>();
  readonly filesRejected = output<FileRejection[]>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('picker');

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  /** Hay archivos arrastrándose sobre la zona. */
  protected readonly dragging = signal(false);
  /** Rechazados del último intento; se muestran hasta el siguiente. */
  protected readonly rejections = signal<readonly FileRejection[]>([]);

  protected readonly rows = computed(() =>
    this.value().map((file) => {
      const { progress, error } = this.states().get(file) ?? {};
      return {
        file,
        error,
        size: formatBytes(file.size),
        progress: progress === undefined ? undefined : Math.round(progress),
        uploading: !error && progress !== undefined && progress < 100,
        done: !error && progress !== undefined && progress >= 100,
      };
    }),
  );

  // --- Textos ---

  protected readonly prompt = computed(() => {
    if (this.dragging()) return this.multiple() ? 'Suelta los archivos' : 'Suelta el archivo';
    return (
      this.placeholder() ||
      (this.multiple()
        ? 'Arrastra tus archivos o haz clic para elegirlos'
        : 'Arrastra un archivo o haz clic para elegirlo')
    );
  });

  /** Los límites en una línea: «PDF o imágenes · hasta 5 MB · máximo 3 archivos». */
  protected readonly limits = computed(() => {
    const maxSize = this.maxSize();
    const maxFiles = this.multiple() ? this.maxFiles() : undefined;
    const text = [
      describeAccept(this.accept()),
      maxSize ? `hasta ${formatBytes(maxSize)}` : '',
      maxFiles ? this.countMessage(maxFiles) : '',
    ]
      .filter(Boolean)
      .join(' · ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  });

  private countMessage(max: number) {
    return `máximo ${max} ${max === 1 ? 'archivo' : 'archivos'}`;
  }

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

  // --- Clases ---

  protected readonly zoneClasses = computed(() => {
    const sizeMap: Record<FileUploadSize, string> = {
      sm: 'gap-2.5 px-3 py-2.5 text-xs rounded-xl',
      md: 'flex-col gap-2 px-4 py-6 text-center text-sm rounded-2xl',
      lg: 'flex-col gap-2.5 px-6 py-10 text-center text-base rounded-[18px]',
    };
    // Con foco se eleva como los demás campos, y la línea se vuelve continua.
    const base = `flex w-full items-center border-dashed transition-[color,background-color,border-color,box-shadow,opacity] ${FIELD_WELL} peer-focus-visible:border-solid peer-focus-visible:shadow-[0_1px_2px_rgb(0_0_0/0.048),0_5px_12px_-4px_rgb(0_0_0/0.128)]`;
    const active =
      'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_45%)] bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)]!';
    const idle = `${FIELD_EDGE} peer-focus-visible:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)] ${this.editable() ? 'hover:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)]' : ''}`;
    const state = this.dragging()
      ? active
      : this.hasError()
        ? 'border-[var(--color-destructive)]'
        : idle;
    const cursor = this.isDisabled()
      ? 'cursor-not-allowed opacity-50'
      : this.readonly()
        ? 'cursor-default'
        : 'cursor-pointer';
    return [base, sizeMap[this.size()], state, cursor].join(' ');
  });

  protected readonly rowClasses = `flex items-center gap-2.5 rounded-xl py-2 pr-2 pl-3 text-sm ${PANEL_SURFACE}`;
  protected readonly removeClasses = `flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] disabled:cursor-not-allowed disabled:opacity-50 ${CONTROL_FOCUS}`;

  // --- Elegir y soltar ---

  protected onPick(event: Event) {
    const picker = event.target as HTMLInputElement;
    this.add([...(picker.files ?? [])]);
    // Vaciarlo permite volver a elegir el mismo archivo después de quitarlo.
    picker.value = '';
  }

  /** Sin esto el navegador abriría el archivo soltado, también con el campo deshabilitado. */
  protected onDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = this.editable() ? 'copy' : 'none';
    this.dragging.set(this.editable());
  }

  protected onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    if (this.editable()) this.add([...(event.dataTransfer?.files ?? [])]);
  }

  private add(files: File[]) {
    // Elegir otra vez un archivo que ya está en la lista no lo duplica.
    const incoming = files.filter((file) => !this.value().some((other) => isSame(file, other)));
    if (!incoming.length) return;

    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    const maxFiles = this.multiple() ? (this.maxFiles() ?? Infinity) : 1;
    // Con un solo archivo, el nuevo reemplaza al anterior.
    const room = this.multiple() ? maxFiles - this.value().length : 1;
    const maxSize = this.maxSize();
    const types = describeAccept(this.accept());

    for (const file of incoming) {
      if (!matchesAccept(file, this.accept())) {
        const message = types ? `Solo se acepta ${types}` : 'Tipo de archivo no permitido';
        rejected.push({ file, reason: 'type', message });
      } else if (maxSize && file.size > maxSize) {
        const message = `Pesa ${formatBytes(file.size)}; el máximo es ${formatBytes(maxSize)}`;
        rejected.push({ file, reason: 'size', message });
      } else if (accepted.length >= room) {
        const message = `No se agregó: ${this.countMessage(maxFiles)}`;
        rejected.push({ file, reason: 'count', message });
      } else {
        accepted.push(file);
      }
    }

    this.rejections.set(rejected);
    if (accepted.length) {
      const replaced = this.multiple() ? [] : this.value();
      this.commit(this.multiple() ? [...this.value(), ...accepted] : accepted);
      replaced.forEach((file) => this.fileRemoved.emit(file));
      this.filesAdded.emit(accepted);
    }
    if (rejected.length) this.filesRejected.emit(rejected);
  }

  protected remove(file: File, index: number) {
    if (!this.editable()) return;
    this.moveFocusFrom(index);
    this.commit(this.value().filter((other) => other !== file));
    this.fileRemoved.emit(file);
  }

  protected dismiss(rejection: FileRejection, index: number) {
    this.moveFocusFrom(this.value().length + index);
    this.rejections.update((list) => list.filter((other) => other !== rejection));
  }

  /** El botón pulsado va a desaparecer: antes se pasa el foco a la fila vecina o a la zona. */
  private moveFocusFrom(index: number) {
    const buttons = this.host.querySelectorAll<HTMLButtonElement>('[data-remove]');
    if (document.activeElement !== buttons[index]) return;
    (buttons[index + 1] ?? buttons[index - 1] ?? this.inputRef().nativeElement).focus();
  }

  private commit(files: File[]) {
    this.value.set(files);
    this.onChange(files);
    this.onTouched();
  }

  // --- ControlValueAccessor ---
  private onChange: (value: File[]) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: File[] | null): void {
    this.value.set(value ?? []);
    this.rejections.set([]);
  }
  registerOnChange(fn: (value: File[]) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}

/** El navegador crea un `File` distinto cada vez que se elige el mismo archivo. */
function isSame(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}
