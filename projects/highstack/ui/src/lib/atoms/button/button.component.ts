import { Component, ElementRef, booleanAttribute, computed, inject, input } from '@angular/core';

export type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'outline-destructive'
  | 'ghost'
  | 'link'
  | 'secondary'
  /** @deprecated El kit ya no usa degradados: se ve igual que `default`. */
  | 'gradient'
  | 'glass'
  | 'success'
  | 'warning';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

/**
 * Botón con variantes de estilo, tamaños, estado de carga y modos pill/full.
 *
 * Proyecta el texto (y opcionalmente íconos) por contenido. Mientras `loading`
 * está activo, el botón se deshabilita y muestra un spinner.
 *
 * @example
 * ```html
 * <ui-button (click)="guardar()">Guardar</ui-button>
 * <ui-button variant="destructive" size="sm">Eliminar</ui-button>
 * <ui-button variant="outline" [loading]="enviando()">Enviar</ui-button>
 * <ui-button variant="ghost" size="icon" aria-label="Cerrar">✕</ui-button>
 * ```
 */
@Component({
  selector: 'ui-button',
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
  // Sin esto, dentro de un flex el botón `full` se quedaba del ancho de su texto.
  // El nombre va en el <button> de dentro: en el host, el lector de pantalla no lo leería.
  host: { '[class.block]': 'full()', '[class.w-full]': 'full()', '[attr.aria-label]': 'null' },
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('default');
  readonly size = input<ButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly pill = input(false, { transform: booleanAttribute });
  readonly full = input(false, { transform: booleanAttribute });
  /** Nombre para el lector de pantalla; hace falta en los de solo ícono. */
  readonly ariaLabel = input<string>('', { alias: 'aria-label' });

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());

  constructor() {
    // El navegador deja pasar el clic del <button> deshabilitado a <ui-button>, donde escucha el
    // `(click)` de quien lo usa. En captura, se detiene antes de llegar a él.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'click',
      (event) => {
        if (!this.isDisabled()) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { capture: true },
    );
  }

  protected readonly hostClasses = computed(() => {
    // Layout y tipografía en Tailwind; relleno, borde y estados en button.component.css.
    const base = [
      'ui-btn inline-flex items-center justify-center gap-2 whitespace-nowrap',
      this.pill() ? 'rounded-full' : '',
      this.full() ? 'w-full' : '',
      'font-medium',
    ]
      .filter(Boolean)
      .join(' ');

    const variantMap: Record<ButtonVariant, string> = {
      default: 'ui-btn-edge ui-btn-solid ui-btn-default',
      destructive: 'ui-btn-edge ui-btn-solid ui-btn-destructive',
      success: 'ui-btn-edge ui-btn-solid ui-btn-success',
      warning: 'ui-btn-edge ui-btn-solid ui-btn-warning',
      gradient: 'ui-btn-edge ui-btn-solid ui-btn-default',
      secondary: 'ui-btn-edge ui-btn-key ui-btn-secondary',
      outline: 'ui-btn-edge ui-btn-key ui-btn-outline',
      'outline-destructive': 'ui-btn-edge ui-btn-outline-destructive',
      glass: 'ui-btn-edge ui-btn-glass',
      ghost: 'ui-btn-ghost',
      link: 'ui-btn-link',
    };

    // Radio ligado al tamaño: menos alto → menos redondez (estilo shadcn).
    const pill = this.pill();
    const sizeMap: Record<ButtonSize, string> = {
      xs: `h-6 px-2 gap-1 text-xs ${pill ? '' : 'rounded-lg'}`,
      sm: `h-8 px-3.5 gap-1.5 text-xs ${pill ? '' : 'rounded-[10px]'}`,
      md: `h-9 px-4.5 gap-2 text-sm ${pill ? '' : 'rounded-xl'}`,
      lg: `h-10 px-5.5 gap-2 text-sm ${pill ? '' : 'rounded-[14px]'}`,
      icon: `size-9 ${pill ? '' : 'rounded-xl'}`,
      'icon-sm': `size-8 ${pill ? '' : 'rounded-[10px]'}`,
    };

    return [base, variantMap[this.variant()], sizeMap[this.size()]].join(' ');
  });
}
