import { Component, computed, input } from '@angular/core';
import { IconComponent as UiIconComponent } from '../../../components/atoms/icon/icon.component';
import {
  IconData,
  iconAgent,
  iconArrowLeft,
  iconArrowRight,
  iconCalendar,
  iconChart,
  iconCheck,
  iconChevronRight,
  iconClose,
  iconCopy,
  iconDownload,
  iconGrid,
  iconLayers,
  iconMenu,
  iconMessage,
  iconMoon,
  iconMore,
  iconPlus,
  iconRefresh,
  iconSearch,
  iconSettings,
  iconShield,
  iconSun,
  iconTeam,
} from '../../../components/atoms/icon/icons';

/** Iconos que usa el sitio, por nombre. Los tres últimos son solo suyos. */
const ICONS = {
  agent: iconAgent,
  arrow: iconArrowRight,
  back: iconArrowLeft,
  calendar: iconCalendar,
  chart: iconChart,
  check: iconCheck,
  chevron: iconChevronRight,
  close: iconClose,
  copy: iconCopy,
  download: iconDownload,
  grid: iconGrid,
  layers: iconLayers,
  menu: iconMenu,
  message: iconMessage,
  more: iconMore,
  moon: iconMoon,
  plus: iconPlus,
  refresh: iconRefresh,
  search: iconSearch,
  settings: iconSettings,
  shield: iconShield,
  sun: iconSun,
  team: iconTeam,
  /** Regla: las medidas del diseño. */
  ruler: {
    detail: 'M3 8.5h18v7H3zM7 8.5v3M11 8.5v3.5M15 8.5v3M19 8.5v.01',
  },
  /** Flechas hacia adentro: contenido centrado. */
  contract: {
    detail: 'M2.5 12H9M6 8.5 9.5 12 6 15.5M21.5 12H15M18 8.5 14.5 12l3.5 3.5M12 3.5v17',
  },
  /** Flechas hacia afuera: contenido a todo el ancho. */
  expand: {
    detail: 'M10 12H2.5M6 8.5 2.5 12 6 15.5M14 12h7.5M18 8.5l3.5 3.5-3.5 3.5',
  },
} satisfies Record<string, IconData>;

export type IconName = keyof typeof ICONS;

/** `ui-icon` por nombre, para el menú y las listas del sitio. */
@Component({
  selector: 'app-icon',
  imports: [UiIconComponent],
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `<ui-icon [icon]="icon()" [size]="size()" />`,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(18);

  protected readonly icon = computed<IconData>(() => ICONS[this.name()]);
}
