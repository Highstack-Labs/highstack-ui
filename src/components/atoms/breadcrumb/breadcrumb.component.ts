import { Component, computed, contentChildren, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { iconChevronRight } from '../icon/icons';

/** Ruta de navegación jerárquica. Inserta un separador entre ítems. */
@Component({
  selector: 'ui-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  host: { class: 'block', 'aria-label': 'Breadcrumb' },
})
export class BreadcrumbComponent {
  readonly items = contentChildren(BreadcrumbItemComponent);
}

/** Un ítem del breadcrumb. Con `link` es navegable; sin él, es el actual. */
@Component({
  selector: 'ui-breadcrumb-item',
  template: `
    <a class="ui-reset"
      [routerLink]="link() || null"
      [attr.aria-current]="link() ? null : 'page'"
      [class]="
        link()
          ? 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors cursor-pointer'
          : 'font-medium text-[var(--color-foreground)]'
      "
    >
      <ng-content />
    </a>
    @if (!isLast()) {
      <ui-icon [icon]="iconChevronRight" size="13" class="mx-2 text-[var(--color-muted-foreground)]/60" />
    }
  `,
  imports: [IconComponent, RouterLink],
  host: { class: 'inline-flex items-center' },
})
export class BreadcrumbItemComponent {
  protected readonly iconChevronRight = iconChevronRight;

  /** Destino de routerLink; si se omite, el ítem es el actual (no navegable). */
  readonly link = input<string | unknown[] | null>(null);

  private readonly parent = inject(BreadcrumbComponent);
  /** Es el último ítem (no muestra separador después). */
  readonly isLast = computed(() => {
    const list = this.parent.items();
    return list.length > 0 && list[list.length - 1] === this;
  });
}
