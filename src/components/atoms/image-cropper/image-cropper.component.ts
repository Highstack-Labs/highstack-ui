import {
  Component,
  ElementRef,
  computed,
  effect,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { SliderComponent } from '../slider/slider.component';
import { Point, Size, cropArea, visibleSize, zoomAround } from './crop';

export type ImageCropperShape = 'rect' | 'round';

export interface CropOptions {
  /** Ancho del resultado (px); el alto sale de `aspect`. Por defecto, el de la zona elegida. */
  width?: number;
  /** `image/png`, `image/jpeg` o `image/webp`. Por defecto, el de la imagen original. */
  type?: string;
  /** Calidad de JPEG y WebP, de 0 a 1. */
  quality?: number;
}

/** Lado máximo del resultado: más allá, algunos teléfonos devuelven una imagen vacía. */
const MAX_SIDE = 4096;
/** Alto máximo del marco (rem). */
const MAX_HEIGHT = 18;
const OUTPUT_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/**
 * Encuadra una imagen antes de subirla: se arrastra detrás del marco y se acerca con el control, la
 * rueda o dos dedos. `crop()` entrega el recorte.
 *
 * @example
 * ```html
 * <ui-image-cropper #recorte shape="round" [src]="archivo()" />
 * <ui-button (click)="guardar(recorte)">Guardar</ui-button>
 * ```
 * ```ts
 * async guardar(recorte: ImageCropperComponent) {
 *   const foto = await recorte.crop({ width: 400 });
 * }
 * ```
 */
@Component({
  selector: 'ui-image-cropper',
  templateUrl: './image-cropper.component.html',
  imports: [SliderComponent],
  host: { class: 'block' },
})
export class ImageCropperComponent {
  /** El archivo elegido, o la dirección de una imagen. */
  readonly src = input.required<Blob | string>();
  /** Ancho entre alto: `1` cuadrado, `16 / 9` portada. */
  readonly aspect = input(1);
  /** `round` solo cambia el marco: el resultado sigue siendo un cuadrado. */
  readonly shape = input<ImageCropperShape>('rect');
  readonly zoom = model(1);
  readonly maxZoom = input(4);
  /** Qué se recorta, para el lector de pantalla. */
  readonly ariaLabel = input<string>('Encuadre de la imagen');

  /** La imagen no se pudo leer. */
  readonly loadError = output<void>();

  private readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly frameRef = viewChild<ElementRef<HTMLElement>>('frame');
  private readonly imageRef = viewChild<ElementRef<HTMLImageElement>>('image');

  protected readonly url = signal('');
  /** `null` hasta que la imagen carga; vuelve a `null` al cambiarla. */
  private readonly natural = linkedSignal<string, Size | null>({
    source: this.url,
    computation: () => null,
  });
  protected readonly failed = linkedSignal({ source: this.url, computation: () => false });
  /** Ya se puede recortar. */
  readonly ready = computed(() => !!this.natural());

  private readonly center = signal<Point>({ x: 0, y: 0 });
  private readonly level = computed(() => Math.min(this.maxZoom(), Math.max(1, this.zoom())));
  /** La parte de la imagen que quedó dentro del marco, en sus propios píxeles. */
  readonly area = computed(() => {
    const image = this.natural();
    return image && cropArea(image, this.aspect(), this.level(), this.center());
  });

  /** La imagen, medida contra el marco: así no depende de cuánto mida en pantalla. */
  protected readonly place = computed(() => {
    const [image, area] = [this.natural(), this.area()];
    if (!image || !area) return null;
    return {
      width: `${(image.width / area.width) * 100}%`,
      left: `${(-area.x / area.width) * 100}%`,
      top: `${(-area.y / area.height) * 100}%`,
    };
  });
  protected readonly frameWidth = computed(() => `min(100%, ${MAX_HEIGHT * this.aspect()}rem)`);
  protected readonly percent = (zoom: number) => `${Math.round(zoom * 100)} %`;

  constructor() {
    effect((onCleanup) => {
      const src = this.src();
      if (typeof src === 'string') return this.url.set(src);
      const url = URL.createObjectURL(src);
      this.url.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  protected onLoad(image: HTMLImageElement) {
    const size = { width: image.naturalWidth, height: image.naturalHeight };
    // Un SVG sin medidas llega como 0 × 0, y no hay nada que recortar.
    if (!size.width || !size.height) return this.onError();
    this.zoom.set(1);
    this.center.set({ x: size.width / 2, y: size.height / 2 });
    this.natural.set(size);
  }

  protected onError() {
    this.failed.set(true);
    this.loadError.emit();
  }

  /** El recorte como archivo. Falla si la imagen aún no carga o es de otro sitio sin permiso. */
  async crop({ width, type, quality = 0.92 }: CropOptions = {}): Promise<Blob> {
    const area = this.area();
    const image = this.imageRef()?.nativeElement;
    if (!area || !image) throw new Error('La imagen todavía no está lista.');

    const aspect = this.aspect();
    const limit = Math.min(MAX_SIDE, MAX_SIDE * aspect);
    const canvas = image.ownerDocument.createElement('canvas');
    canvas.width = Math.max(1, Math.round(Math.min(width ?? area.width, limit)));
    canvas.height = Math.max(1, Math.round(canvas.width / aspect));

    const context = canvas.getContext('2d')!;
    const output = this.outputType(type);
    // JPEG no tiene transparencia, y sin fondo la pintaría de negro.
    if (output === 'image/jpeg') {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      image,
      area.x,
      area.y,
      area.width,
      area.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear el recorte.'))),
        output,
        quality,
      ),
    );
  }

  private outputType(type?: string): string {
    const src = this.src();
    const wanted = type ?? (typeof src === 'string' ? '' : src.type);
    return OUTPUT_TYPES.includes(wanted) ? wanted : 'image/png';
  }

  // --- Mover y acercar ---

  /** Mueve la imagen esos píxeles de pantalla. */
  private moveBy(dx: number, dy: number) {
    const area = this.area();
    const width = this.frameRef()?.nativeElement.clientWidth;
    if (!area || !width) return;
    const scale = area.width / width;
    // Se parte de la zona ya ajustada: si no, al llegar al borde habría que «desandar» lo que sobró.
    this.center.set({
      x: area.x + area.width / 2 - dx * scale,
      y: area.y + area.height / 2 - dy * scale,
    });
  }

  /** Acerca sin que se mueva el punto señalado (coordenadas de pantalla); sin él, el centro. */
  protected zoomTo(zoom: number, point?: Point) {
    const [image, area] = [this.natural(), this.area()];
    const box = this.frameRef()?.nativeElement.getBoundingClientRect();
    if (!image || !area || !box) return;
    const level = Math.min(this.maxZoom(), Math.max(1, zoom));
    const at = point
      ? { x: (point.x - box.left) / box.width, y: (point.y - box.top) / box.height }
      : { x: 0.5, y: 0.5 };
    this.center.set(zoomAround(area, visibleSize(image, this.aspect(), level), at));
    this.zoom.set(level);
  }

  private readonly pointers = new Map<number, Point>();

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || !this.ready()) return;
    this.stageRef().nativeElement.setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  protected onPointerMove(event: PointerEvent) {
    const from = this.pointers.get(event.pointerId);
    if (!from) return;
    const to = { x: event.clientX, y: event.clientY };
    const other = [...this.pointers].find(([id]) => id !== event.pointerId)?.[1];
    this.pointers.set(event.pointerId, to);
    if (!other) return this.moveBy(to.x - from.x, to.y - from.y);

    // Con dos dedos, el punto medio arrastra y la separación acerca.
    const gap = (p: Point) => Math.hypot(p.x - other.x, p.y - other.y) || 1;
    this.moveBy((to.x - from.x) / 2, (to.y - from.y) / 2);
    this.zoomTo(this.level() * (gap(to) / gap(from)), {
      x: (to.x + other.x) / 2,
      y: (to.y + other.y) / 2,
    });
  }

  protected onPointerUp(event: PointerEvent) {
    this.pointers.delete(event.pointerId);
  }

  protected onWheel(event: WheelEvent) {
    // Pasar por encima al bajar la página no debe acercar: hace falta estar en el recorte, o el gesto
    // de acercar del trackpad, que llega con Ctrl.
    const active = this.stageRef().nativeElement === document.activeElement;
    if (!event.ctrlKey && !active) return;
    event.preventDefault();
    const speed = event.ctrlKey ? 0.01 : 0.002;
    this.zoomTo(this.level() * Math.exp(-event.deltaY * speed), {
      x: event.clientX,
      y: event.clientY,
    });
  }

  protected onKeydown(event: KeyboardEvent) {
    const step = event.shiftKey ? 40 : 10;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => this.moveBy(step, 0),
      ArrowRight: () => this.moveBy(-step, 0),
      ArrowUp: () => this.moveBy(0, step),
      ArrowDown: () => this.moveBy(0, -step),
      '+': () => this.zoomTo(this.level() + 0.1),
      '=': () => this.zoomTo(this.level() + 0.1),
      '-': () => this.zoomTo(this.level() - 0.1),
    };
    // Ctrl y ⌘ con + o − son el acercamiento del navegador.
    if (!moves[event.key] || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    moves[event.key]();
  }

  // --- Clases ---

  protected readonly stageClasses = computed(
    () =>
      `relative flex items-center justify-center overflow-hidden rounded-2xl bg-[#1c1c24] p-5 select-none ${CONTROL_FOCUS} ${this.ready() ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`,
  );
  /** El marco oscurece lo que queda fuera con su propia sombra. */
  protected readonly maskClasses = computed(
    () =>
      `pointer-events-none absolute inset-0 shadow-[0_0_0_100vmax_rgb(28_28_36/0.62)] outline-1 outline-white/70 ${this.shape() === 'round' ? 'rounded-full' : 'rounded-lg'}`,
  );
}
