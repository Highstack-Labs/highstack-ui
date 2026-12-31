import {
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase, FieldSize } from '../../shared/field-base';
import { FieldMessageComponent } from '../../shared/field-message.component';
import { CONTROL_FOCUS, FIELD_EDGE, FIELD_WELL } from '../../shared/field-styles';
import { IconComponent } from '../icon/icon.component';
import { iconTrash, iconUndo } from '../icon/icons';
import { Area, Box, InkPoint, Stroke, inkBounds, strokePath, toPaper } from './ink';

export interface SignatureImageOptions {
  /** Ancho de la imagen (px). Por defecto, el triple de lo que mide en pantalla. */
  width?: number;
  /** `image/png`, `image/jpeg` o `image/webp`. */
  type?: string;
  /** Color de fondo. Por defecto es transparente, o blanco en JPEG. */
  background?: string;
}

/** Tinta de la imagen si no se elige otra: oscura también cuando se firma en modo oscuro. */
const INK = '#1c1c24';
/** Píxeles de la imagen por cada uno de la pantalla, para que se imprima nítida. */
const SCALE = 3;
/** Lado máximo: más allá, algunos teléfonos devuelven una imagen vacía. */
const MAX_SIDE = 4096;
/** Distancia mínima entre dos puntos (px): más juntos solo añaden temblor. */
const MIN_STEP = 1.5;

let nextId = 0;

/**
 * Campo para firmar con el dedo, el lápiz o el ratón. Su valor es la firma como imagen PNG, recortada
 * a la tinta y con fondo transparente, lista para un `<img>` o para enviarla.
 *
 * @example
 * ```html
 * <ui-signature label="Firma del cliente" required [(value)]="firma" />
 * ```
 * ```ts
 * firma = signal(''); // 'data:image/png;base64,…', o '' sin firmar
 * ```
 */
@Component({
  selector: 'ui-signature',
  imports: [FieldMessageComponent, IconComponent],
  templateUrl: './signature.component.html',
  // `relative`: ancla el texto oculto, que si no alargaría la página entera.
  host: { class: 'relative block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SignatureComponent), multi: true },
  ],
})
export class SignatureComponent extends FieldBase<string> implements ControlValueAccessor {
  /** La firma como `data:image/png`. También acepta la dirección de una ya guardada. */
  readonly value = model<string>('');
  /** Color de la tinta. Sin él, sigue al texto en pantalla y sale oscura en la imagen. */
  readonly ink = input<string>('');
  readonly placeholder = input<string>('Firma aquí');
  readonly id = input<string>(`ui-signature-${nextId++}`);

  protected readonly iconTrash = iconTrash;
  protected readonly iconUndo = iconUndo;

  private readonly document = inject(DOCUMENT);
  private readonly areaRef = viewChild.required<ElementRef<HTMLElement>>('area');
  private readonly sheetRef = viewChild.required<ElementRef<SVGSVGElement>>('sheet');

  private readonly drawn = signal<readonly Stroke[]>([]);
  /** La imagen que salió de `drawn`. Si el valor ya no es ese, lo cambiaron desde fuera. */
  private readonly image = signal('');
  private readonly strokes = computed(() => (this.value() === this.image() ? this.drawn() : []));
  /** Firma que llegó hecha: se muestra, y hay que borrarla para volver a firmar. */
  protected readonly saved = computed(() =>
    this.value() && this.value() !== this.image() ? this.value() : '',
  );

  /** El trazo en curso. */
  private readonly current = signal<Stroke>([]);
  private pointer: number | null = null;
  protected readonly drawing = computed(() => this.current().length > 0);

  /** Lo que medía el campo al empezar. Si luego cambia de ancho, la firma se escala entera. */
  private readonly paper = signal<Box>({ width: 1, height: 1 });
  /** La parte del papel que se veía al firmar: con otro ancho sobra espacio a los lados. */
  private sheet: Area = { x: 0, y: 0, width: 1, height: 1 };
  protected readonly viewBox = computed(() => `0 0 ${this.paper().width} ${this.paper().height}`);

  private readonly paths = computed(() => this.strokes().map(strokePath));
  protected readonly lines = computed(() =>
    this.drawing() ? [...this.paths(), strokePath(this.current())] : this.paths(),
  );

  protected readonly signed = computed(() => !!this.saved() || this.strokes().length > 0);
  protected readonly blank = computed(() => !this.signed() && !this.drawing());
  protected readonly canDraw = computed(() => this.editable() && !this.saved());
  protected readonly canUndo = computed(() => this.strokes().length > 0);

  // --- Firmar ---

  protected onPointerDown(event: PointerEvent) {
    // Con un trazo en curso, otro dedo o la palma no cuentan.
    if (!this.canDraw() || event.button !== 0 || this.pointer !== null) return;
    if (!this.strokes().length) {
      const { width, height } = this.sheetRef().nativeElement.getBoundingClientRect();
      this.paper.set({ width: width || 1, height: height || 1 });
    }
    this.pointer = event.pointerId;
    this.areaRef().nativeElement.setPointerCapture?.(event.pointerId);
    this.current.set([this.pointAt(event)]);
  }

  protected onPointerMove(event: PointerEvent) {
    if (event.pointerId !== this.pointer) return;
    // El navegador junta varios movimientos en uno; con todos, la curva sale más fiel.
    const events = event.getCoalescedEvents?.() ?? [];
    const next = [...this.current()];
    for (const e of events.length ? events : [event]) {
      const point = this.pointAt(e);
      const last = next[next.length - 1];
      if (Math.hypot(point.x - last.x, point.y - last.y) >= MIN_STEP) next.push(point);
    }
    if (next.length > this.current().length) this.current.set(next);
  }

  protected onPointerUp(event: PointerEvent) {
    if (event.pointerId !== this.pointer) return;
    const strokes = [...this.strokes(), this.current()];
    const view = this.sheetRef().nativeElement.getBoundingClientRect();
    const from = toPaper({ x: view.left, y: view.top }, view, this.paper());
    const to = toPaper({ x: view.right, y: view.bottom }, view, this.paper());
    this.sheet = { ...from, width: to.x - from.x, height: to.y - from.y };
    this.pointer = null;
    this.current.set([]);
    this.save(strokes);
  }

  private pointAt(event: PointerEvent): InkPoint {
    const view = this.sheetRef().nativeElement.getBoundingClientRect();
    const point = toPaper({ x: event.clientX, y: event.clientY }, view, this.paper());
    return { ...point, t: event.timeStamp };
  }

  /** Quita el último trazo. */
  undo() {
    if (!this.editable() || !this.canUndo()) return;
    this.keepFocus(this.strokes().length === 1);
    this.save(this.strokes().slice(0, -1));
  }

  /** Deja el campo sin firma. */
  clear() {
    if (!this.editable() || !this.signed()) return;
    this.keepFocus(true);
    this.save([]);
  }

  /** Si los botones van a desaparecer con el foco dentro, lo recibe el campo. */
  private keepFocus(leaving: boolean) {
    const area = this.areaRef().nativeElement;
    const box = area.parentElement;
    if (leaving && box?.contains(this.document.activeElement)) box.focus();
  }

  private save(strokes: readonly Stroke[]) {
    const image = strokes.length ? this.render(strokes).toDataURL('image/png') : '';
    this.drawn.set(strokes);
    this.image.set(image);
    this.value.set(image);
    this.onChange(image);
    this.onTouched();
  }

  // --- Imagen ---

  /** La firma dibujada como archivo, o `null` si no hay ninguna. */
  async toBlob({
    width,
    type = 'image/png',
    background,
  }: SignatureImageOptions = {}): Promise<Blob | null> {
    const strokes = this.strokes();
    if (!strokes.length) return null;
    // JPEG no tiene transparencia, y sin fondo la pintaría de negro.
    const fill = background ?? (type === 'image/jpeg' ? '#fff' : undefined);
    const canvas = this.render(strokes, width, fill);
    return new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen.'))),
        type,
        0.92,
      ),
    );
  }

  private render(strokes: readonly Stroke[], width?: number, background?: string) {
    const area = inkBounds(strokes, this.sheet);
    const scale = Math.min(
      width ? width / area.width : SCALE,
      MAX_SIDE / Math.max(area.width, area.height),
    );
    const canvas = this.document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(area.width * scale));
    canvas.height = Math.max(1, Math.round(area.height * scale));

    const context = canvas.getContext('2d')!;
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.scale(scale, scale);
    context.translate(-area.x, -area.y);
    context.fillStyle = this.ink() || INK;
    for (const stroke of strokes) context.fill(new Path2D(strokePath(stroke)));
    return canvas;
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  // --- Clases ---

  protected readonly boxClasses = computed(() => {
    const sizes: Record<FieldSize, string> = {
      sm: 'h-28 rounded-[10px]',
      md: 'h-40 rounded-xl',
      lg: 'h-52 rounded-[14px]',
    };
    const edge = this.hasError()
      ? 'border-[var(--color-destructive)]'
      : this.drawing()
        ? 'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_32%)]'
        : FIELD_EDGE;
    return `relative overflow-hidden transition-[border-color,opacity] ${FIELD_WELL} ${CONTROL_FOCUS} ${sizes[this.size()]} ${edge} ${this.isDisabled() ? 'opacity-50' : ''}`;
  });
  protected readonly areaClasses = computed(
    () =>
      `absolute inset-0 select-none ${this.canDraw() ? 'cursor-crosshair touch-none' : this.isDisabled() ? 'cursor-not-allowed' : ''}`,
  );
  protected readonly buttonClasses = `flex size-8 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-foreground)] pointer-coarse:size-10 ${CONTROL_FOCUS}`;
}
