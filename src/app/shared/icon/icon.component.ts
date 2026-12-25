import { Component, computed, input } from '@angular/core';

/** Trazos del set de interfaz de Highstack Labs 4.3 (más sol, luna, copiar y chevron). */
const PATHS = {
  agent: 'M3 7H21V20H3ZM12 3V7M8 12V14M16 12V14',
  arrow: 'M4 12H20M13 5L20 12 13 19',
  back: 'M20 12H4M11 5L4 12 11 19',
  calendar: 'M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7M7 14H9M13 14H15',
  chart: 'M3 3V21H22M8 16V11M13 16V4M18 16V8',
  check: 'M3 12L9 18 21 5',
  chevron: 'M9 5L16 12 9 19',
  close: 'M5 5L19 19M5 19L19 5',
  /** Flechas hacia adentro: contenido centrado. */
  contract: 'M2 12H9M6 8.5L9.5 12 6 15.5M22 12H15M18 8.5L14.5 12 18 15.5M12 3V21',
  copy: 'M9 9H21V21H9ZM15 9V3H3V15H9',
  download: 'M12 2V16M6 10L12 16 18 10M3 16V21H21V16',
  /** Flechas hacia afuera: contenido a todo el ancho. */
  expand: 'M10 12H2M5.5 8.5L2 12 5.5 15.5M14 12H22M18.5 8.5L22 12 18.5 15.5',
  layers: 'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
  menu: 'M3 5H21M3 12H17M3 19H13',
  message: 'M2 4H22V17H10L4 22V17H2ZM7 9H17M7 13H13',
  more: 'M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0M13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  plus: 'M12 3V21M3 12H21',
  refresh: 'M20 12A8 8 0 1 1 17.7 6.3L20 8.5M20 3.5V8.5H15',
  search: 'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22',
  shield: 'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 11L11 14 16 9',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
  team: 'M12 8A4 4 0 1 1 4 8A4 4 0 1 1 12 8M2 21V19Q2 15 8 15T14 19V21M16 4A4 4 0 0 1 16 12M17 15Q22 15 22 20V21',
} as const;

export type IconName = keyof typeof PATHS;

@Component({
  selector: 'app-icon',
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(18);

  protected readonly path = computed(() => PATHS[this.name()]);
}
