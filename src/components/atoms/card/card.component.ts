import { Component, computed, input } from '@angular/core';
import { PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';

export type CardVariant = 'elevated' | 'outline' | 'soft' | 'interactive';

/** Contenedor principal. Proyecta header/content/footer (u contenido libre). */
@Component({
  selector: 'ui-card',
  template: `<ng-content />`,
  host: { '[class]': 'hostClasses()' },
})
export class CardComponent {
  readonly variant = input<CardVariant>('elevated');

  protected readonly hostClasses = computed(() => {
    const base =
      'flex flex-col gap-4 rounded-[18px] py-5';

    const variantMap: Record<CardVariant, string> = {
      elevated: `${PANEL_SURFACE} ${PANEL_REST}`,
      outline: PANEL_SURFACE,
      soft:
        'border-[length:var(--hairline,1px)] border-transparent bg-[color-mix(in_oklab,var(--color-background),oklch(0.55_0.07_286)_5%)] text-[var(--color-foreground)]',
      interactive: `${PANEL_SURFACE} ${PANEL_REST} cursor-pointer transition-[background-color,box-shadow] hover:[--panel-lift:10%] hover:shadow-[0_1px_2px_rgb(16_16_30/0.035),0_10px_20px_-12px_rgb(16_16_30/0.16)] active:shadow-none`,
    };

    return `${base} ${variantMap[this.variant()]}`;
  });
}

/** Cabecera: padding + columna con separación. */
@Component({
  selector: 'ui-card-header',
  template: `<ng-content />`,
  host: { class: 'flex flex-col gap-1 px-6' },
})
export class CardHeaderComponent {}

/** Título de la tarjeta. */
@Component({
  selector: 'ui-card-title',
  template: `<ng-content />`,
  host: { class: 'block text-base font-semibold tracking-tight text-[var(--color-foreground)]' },
})
export class CardTitleComponent {}

/** Descripción / subtítulo. */
@Component({
  selector: 'ui-card-description',
  template: `<ng-content />`,
  host: { class: 'block text-sm text-[var(--color-muted-foreground)]' },
})
export class CardDescriptionComponent {}

/** Cuerpo de la tarjeta. */
@Component({
  selector: 'ui-card-content',
  template: `<ng-content />`,
  host: { class: 'block px-6' },
})
export class CardContentComponent {}

/** Pie: fila para acciones (botones). */
@Component({
  selector: 'ui-card-footer',
  template: `<ng-content />`,
  host: { class: 'flex items-center gap-2.5 px-6' },
})
export class CardFooterComponent {}
