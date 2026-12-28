import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { ThemeService } from '../theme.service';

export type Product = 'CRM' | 'AI' | 'Cloud' | 'Studio' | 'UI Kit';

/**
 * Acento de cada producto. Los cuatro primeros son de la guía de marca 4.3
 * (13-Productos/Nombres.md); UI Kit es esta librería y sigue la misma regla.
 */
const COLORS: Record<Product, string> = {
  CRM: '#80beff',
  AI: '#57dfef',
  Cloud: '#78e8bf',
  Studio: '#ffab71',
  'UI Kit': '#ff94c2',
};
/** Rosa de UI Kit para fondos claros: el #ff94c2 no se lee sobre blanco. */
const UI_KIT_ON_LIGHT = '#db3f87';
/** Alto de la "h" en Geist Bold, en em. */
const H_HEIGHT = 0.71;
/** Lavanda, reservado para la empresa. */
const COMPANY = '#a59bff';

/** Ícono de app de un producto: el símbolo en su acento, sobre grafito. */
@Component({
  selector: 'app-product-mark',
  template: `
    <svg viewBox="0 0 256 256" class="size-full" aria-hidden="true">
      <rect width="256" height="256" rx="64" fill="#1c1c24" />
      <g transform="translate(76.8 62.4) scale(0.73)" [attr.fill]="color()">
        <rect width="40" height="180" rx="4" />
        <rect x="50" y="45" width="40" height="90" rx="4" />
        <rect x="100" y="90" width="40" height="90" rx="4" />
      </g>
    </svg>
  `,
  host: { class: 'inline-block size-8 shrink-0' },
})
export class ProductMarkComponent {
  readonly product = input.required<Product>();
  protected readonly color = computed(() => COLORS[this.product()]);
}

/**
 * Logo horizontal, con las letras del logo de la empresa: "highstack" en minúsculas, Geist Bold y con
 * el mismo espaciado y proporción del símbolo (medidos sobre 18-Editables/SVG/Horizontal).
 *
 * En los productos, el símbolo mide lo mismo que la "h": empieza y termina con ella. En el de la
 * empresa va como en el archivo original.
 *
 * Sin `product` es el de Highstack Labs. Va en línea y no como `<img>` porque una imagen no puede
 * cargar la tipografía. El texto es blanco, para ir sobre grafito; con `adaptive` sigue al modo
 * claro u oscuro del sitio. El tamaño sale de `font-size`.
 */
@Component({
  selector: 'app-brand-lockup',
  template: `
    @if (symbol()) {
      <svg
        viewBox="0 0 140 180"
        class="w-auto shrink-0"
        aria-hidden="true"
        [attr.fill]="color()"
        [style.height.em]="product() ? hHeight : 0.882"
      >
        <rect width="40" height="180" [attr.rx]="radius()" />
        <rect x="50" y="45" width="40" height="90" [attr.rx]="radius()" />
        <rect x="100" y="90" width="40" height="90" [attr.rx]="radius()" />
      </svg>
    }
    <span class="whitespace-nowrap"
      >highstack <span [style.color]="color()">{{ name() }}</span></span
    >
  `,
  host: {
    class: 'inline-flex gap-[0.234em] font-bold leading-none tracking-[-0.03em]',
    '[class]': "product() ? 'items-baseline' : 'items-center'",
    '[style.color]': "adaptive() && !theme.isDark() ? '#1c1c24' : '#f8f9fc'",
  },
})
export class BrandLockupComponent {
  protected readonly hHeight = H_HEIGHT;
  /** El original usa 4; en los productos sube un poco porque a este tamaño no se notaría. */
  protected readonly radius = computed(() => (this.product() ? 8 : 4));

  readonly product = input<Product>();
  /** `false` deja solo el nombre. */
  readonly symbol = input(true, { transform: booleanAttribute });
  readonly adaptive = input(false, { transform: booleanAttribute });

  protected readonly theme = inject(ThemeService);

  protected readonly name = computed(() => this.product() ?? 'labs');
  protected readonly color = computed(() => {
    const product = this.product();
    if (product === 'UI Kit' && this.adaptive() && !this.theme.isDark()) return UI_KIT_ON_LIGHT;
    return product ? COLORS[product] : COMPANY;
  });
}
