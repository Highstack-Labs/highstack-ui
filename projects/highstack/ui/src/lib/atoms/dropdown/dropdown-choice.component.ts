import { Component, booleanAttribute, computed, inject, input, model } from '@angular/core';
import { MenuLevel, menuItemClasses } from './menu-level';

/** Opción que se marca y se desmarca. El menú sigue abierto, para poder marcar varias. */
@Component({
  selector: 'ui-dropdown-checkbox-item',
  template: `
    <span class="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
      <!-- Se oculta en vez de quitarse: si fuera justo lo que se pulsó, el menú creería que el clic fue afuera. -->
      <svg
        [class.invisible]="!checked()"
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
    <span class="flex-1 text-left"><ng-content /></span>
    <span class="shrink-0 text-xs text-[var(--color-muted-foreground)] [&:empty]:hidden"
      ><ng-content select="[slot=shortcut]"
    /></span>
  `,
  host: {
    role: 'menuitemcheckbox',
    tabindex: '-1',
    '[attr.aria-checked]': 'checked()',
    '[attr.aria-disabled]': 'disabled() || null',
    '(click)': 'toggle()',
    '[class]': 'hostClasses()',
  },
})
export class DropdownCheckboxItemComponent {
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly hostClasses = computed(() => menuItemClasses(this.disabled()));

  protected toggle() {
    if (!this.disabled()) this.checked.update((checked) => !checked);
  }
}

/** Grupo del que se elige una sola opción: el orden de una lista, la densidad de una tabla. */
@Component({
  selector: 'ui-dropdown-radio-group',
  template: `<ng-content />`,
  host: { role: 'group', class: 'block', '[attr.aria-label]': 'ariaLabel() || null' },
})
export class DropdownRadioGroupComponent {
  readonly value = model<string>('');
  /** Qué se elige, para el lector de pantalla. */
  readonly ariaLabel = input<string>('');
}

/** Una opción del grupo. Al elegirla se cierra el menú. */
@Component({
  selector: 'ui-dropdown-radio-item',
  template: `
    <span class="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
      @if (checked()) {
        <span class="size-2 rounded-full bg-current"></span>
      }
    </span>
    <span class="flex-1 text-left"><ng-content /></span>
  `,
  host: {
    role: 'menuitemradio',
    tabindex: '-1',
    '[attr.aria-checked]': 'checked()',
    '[attr.aria-disabled]': 'disabled() || null',
    '(click)': 'choose()',
    '[class]': 'hostClasses()',
  },
})
export class DropdownRadioItemComponent {
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly group = inject(DropdownRadioGroupComponent);
  private readonly menu = inject(MenuLevel);

  protected readonly checked = computed(() => this.group.value() === this.value());
  protected readonly hostClasses = computed(() => menuItemClasses(this.disabled()));

  protected choose() {
    if (this.disabled()) return;
    this.menu.closeAll();
    this.group.value.set(this.value());
  }
}
