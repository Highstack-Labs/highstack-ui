import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { PickerBase } from '../../shared/picker-base';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconCheck, iconClose, iconPalette } from '../icon/icons';
import { InputComponent } from '../input/input.component';
import { Hsv, hexToHsv, hsvToHex, parseHex } from './color';

let nextId = 0;

/**
 * Selector de color: el de una etiqueta, una marca o una categoría. El valor es `'#rrggbb'`.
 *
 * @example
 * ```html
 * <ui-color-picker label="Color" [presets]="['#6d5ef5', '#0f8f6f']" [(value)]="color" />
 * ```
 */
@Component({
  selector: 'ui-color-picker',
  templateUrl: './color-picker.component.html',
  imports: [ButtonComponent, IconComponent, InputComponent, OverlayPortalDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorPickerComponent),
      multi: true,
    },
  ],
})
export class ColorPickerComponent extends PickerBase {
  readonly placeholder = input<string>('Elige un color');
  readonly id = input<string>(`ui-color-picker-${nextId++}`);
  /** Colores sugeridos, en `'#rrggbb'`. */
  readonly presets = input<readonly string[]>([]);

  protected readonly iconCheck = iconCheck;
  protected readonly iconClose = iconClose;
  protected readonly iconPalette = iconPalette;

  protected readonly text = computed(() => parseHex(this.value()).toUpperCase());
  /**
   * El color que se está moviendo. Se guarda aparte del valor porque en un gris o en el negro el tono
   * no se puede deducir del hexadecimal, y el control saltaría al rojo.
   */
  protected readonly color = signal<Hsv>({ h: 250, s: 0.6, v: 0.9 });

  protected readonly hue = computed(() => `hsl(${this.color().h} 100% 50%)`);
  protected readonly solid = computed(() => hsvToHex(this.color()));
  protected readonly swatches = computed(() =>
    this.presets()
      .map(parseHex)
      .filter(Boolean)
      .map((hex) => ({ hex, active: hex === parseHex(this.value()) })),
  );
  protected readonly areaText = computed(() => {
    const { s, v } = this.color();
    return `Saturación ${Math.round(s * 100)} %, brillo ${Math.round(v * 100)} %`;
  });

  protected override normalize(value: unknown): string {
    return parseHex(value);
  }
  protected override onOpen() {
    const hex = parseHex(this.value());
    if (hex) this.color.set(hexToHsv(hex));
  }
  protected override focusTarget(panel: HTMLElement) {
    return panel.querySelector<HTMLElement>('[data-area]');
  }

  private set(change: Partial<Hsv>) {
    this.color.update((color) => ({ ...color, ...change }));
    this.save(this.solid());
  }

  /** Arrastrar por el cuadro: a la derecha más saturado, arriba más claro. */
  protected onArea(event: PointerEvent) {
    const area = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') {
      area.setPointerCapture?.(event.pointerId);
    } else if (!event.buttons) return;
    const box = area.getBoundingClientRect();
    this.set({
      s: clamp((event.clientX - box.left) / (box.width || 1)),
      v: 1 - clamp((event.clientY - box.top) / (box.height || 1)),
    });
  }
  protected onAreaKeydown(event: KeyboardEvent) {
    const step = event.shiftKey ? 0.1 : 0.01;
    const { s, v } = this.color();
    const moves: Record<string, Partial<Hsv>> = {
      ArrowRight: { s: clamp(s + step) },
      ArrowLeft: { s: clamp(s - step) },
      ArrowUp: { v: clamp(v + step) },
      ArrowDown: { v: clamp(v - step) },
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    this.set(moves[event.key]);
  }

  protected onHue(value: string) {
    this.set({ h: Number(value) });
  }
  /** Se escribe a mano: solo cuenta cuando ya es un color. */
  protected onHex(text: string) {
    const hex = parseHex(text);
    if (hex) this.pick(hex);
  }
  protected pick(hex: string) {
    this.color.set(hexToHsv(hex));
    this.save(hex);
  }

  protected readonly areaClasses = `relative h-36 w-full cursor-crosshair touch-none rounded-[10px] ${CONTROL_FOCUS}`;
  protected readonly swatchClasses = `flex size-7 cursor-pointer items-center justify-center rounded-md border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_18%,transparent)] text-white [&_svg]:drop-shadow-[0_0_2px_rgb(0_0_0/0.7)] ${CONTROL_FOCUS}`;
  protected readonly hueClasses = `h-3 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] ${CONTROL_FOCUS} [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[var(--hue)] [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_1px_2px_rgb(0_0_0/0.22)] [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[var(--hue)]`;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
