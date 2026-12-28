import { AfterViewInit, Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import { EmptyStateComponent } from '../../../components/atoms/empty-state/empty-state.component';
import { IconComponent, IconLook } from '../../../components/atoms/icon/icon.component';
import * as highstack from '../../../components/atoms/icon/highstack-icons';
import * as set from '../../../components/atoms/icon/icons';
import { InputComponent } from '../../../components/atoms/input/input.component';
import {
  SegmentedComponent,
  SegmentedOption,
} from '../../../components/atoms/segmented/segmented.component';
import { StatComponent } from '../../../components/atoms/stat/stat.component';
import { ApiRow, ApiTableComponent } from '../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../shared/page-nav.service';
import { ICON_GROUPS } from './icon-groups';

const all: Record<string, set.IconData> = { ...set, ...highstack };

/** Minúsculas y sin acentos, para que «grafica» encuentre «gráfica». */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

@Component({
  selector: 'app-icons-page',
  imports: [
    ApiTableComponent,
    BadgeComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownTriggerDirective,
    EmptyStateComponent,
    IconComponent,
    InputComponent,
    PageHeaderComponent,
    SegmentedComponent,
    StatComponent,
  ],
  templateUrl: './icons.page.html',
})
export class IconsPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly set = set;
  protected readonly highstack = highstack;
  protected readonly sizes = [14, 16, 20, 24, 32];
  protected readonly looks: SegmentedOption[] = [
    { value: 'line', label: 'Línea' },
    { value: 'soft', label: 'Suave' },
  ];

  // --- Galería ---

  protected readonly look = signal<string>('line');
  protected readonly galleryLook = computed(() => this.look() as IconLook);
  protected readonly query = signal('');
  private readonly groups = ICON_GROUPS.map(({ label, icons }) => ({
    label,
    icons: Object.entries(icons).map(([name, words]) => ({
      name,
      icon: all[name],
      text: normalize(`${name} ${words} ${label}`),
    })),
  }));
  protected readonly total = Object.keys(all).length;
  protected readonly found = computed(() => {
    const words = normalize(this.query()).split(/\s+/);
    return this.groups
      .map((group) => ({
        ...group,
        icons: group.icons.filter((icon) => words.every((word) => icon.text.includes(word))),
      }))
      .filter((group) => group.icons.length);
  });

  protected readonly copied = signal('');
  protected copy(name: string) {
    navigator.clipboard.writeText(name).then(() => {
      this.copied.set(name);
      setTimeout(() => this.copied.update((now) => (now === name ? '' : now)), 1500);
    });
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Cómo usarlos' },
    { id: 'set', label: 'El set' },
    { id: 'highstack', label: 'Highstack Labs' },
    { id: 'line', label: 'Línea' },
    { id: 'soft', label: 'Suave' },
    { id: 'components', label: 'En los componentes' },
    { id: 'color', label: 'Color' },
    { id: 'inherit', label: 'Sobre color' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'data', label: 'Según un dato' },
    { id: 'a11y', label: 'Lectores de pantalla' },
    { id: 'own', label: 'Un icono tuyo' },
    { id: 'errors', label: 'Si algo no sale' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { IconComponent, iconPlus } from '@highstacklabs2026/ui/icon';

@Component({
  imports: [IconComponent],
  template: \`<ui-icon [icon]="iconPlus" />\`,
})
export class Ejemplo {
  protected readonly iconPlus = iconPlus;
}`;

  readonly groupExample = `import { IconComponent, iconPlus, iconSearch, iconTrash } from '@highstacklabs2026/ui/icon';

@Component({
  imports: [IconComponent],
  template: \`
    <ui-icon [icon]="icons.add" />
    <ui-icon [icon]="icons.search" />
  \`,
})
export class Ejemplo {
  protected readonly icons = { add: iconPlus, search: iconSearch, remove: iconTrash };
}`;

  // --- En los demás componentes ---
  protected readonly view = signal('lista');
  protected readonly views: SegmentedOption[] = [
    { value: 'lista', label: 'Lista', icon: set.iconList },
    { value: 'tablero', label: 'Tablero', icon: set.iconKanban },
  ];
  protected readonly places: ApiRow[] = [
    ['ui-button', 'Dentro, antes o después del texto'],
    ['ui-input, ui-mask-input', 'Con slot="prefix" o slot="suffix"'],
    ['ui-dropdown-item, ui-dropdown-sub', 'Con slot="icon"'],
    ['ui-tab, ui-sidebar-item, ui-navbar-item', 'Con slot="icon"'],
    ['ui-badge, ui-stat, ui-timeline-item, ui-empty-state', 'Con slot="icon"'],
    ['ui-segmented, ui-tree', 'En sus datos: { label: "Lista", icon: iconList }'],
    ['ui-command', 'En una plantilla: <ng-template let-item>'],
  ];
  readonly componentsCode = `<!-- Con slot="icon" -->
<ui-dropdown-item><ui-icon slot="icon" [icon]="iconEdit" />Editar</ui-dropdown-item>
<ui-badge color="success"><ui-icon slot="icon" [icon]="iconCheck" size="12" />Pagado</ui-badge>

<!-- En los datos -->
<ui-segmented [options]="vistas" [(value)]="vista" />

vistas: SegmentedOption[] = [
  { value: 'lista', label: 'Lista', icon: iconList },
  { value: 'tablero', label: 'Tablero', icon: iconKanban },
];`;

  readonly colorCode = `<!-- En línea toma el color del texto que lo rodea -->
<span><ui-icon [icon]="iconInfo" size="20" /> El del texto</span>

<!-- O el que le des con tus clases -->
<ui-icon [icon]="iconWarning" size="20" class="text-red-600" />

<!-- El suave usa el color del tema -->
<ui-icon [icon]="iconTeam" look="soft" size="22" />`;

  readonly dataExample = `import { IconData, iconCreditCard, iconFile, iconTruck } from '@highstacklabs2026/ui/icon';

const ICONOS: Record<string, IconData> = { pago: iconCreditCard, envio: iconTruck };

// Con uno de reserva, por si llega un valor que no esperabas
protected iconoDe(tipo: string): IconData {
  return ICONOS[tipo] ?? iconFile;
}

// <ui-icon [icon]="iconoDe(movimiento.tipo)" />`;

  readonly a11yExample = `<!-- Con texto: no hay que hacer nada -->
<ui-button><ui-icon [icon]="iconPlus" /> Nuevo cliente</ui-button>

<!-- Botón de solo icono: el nombre va en el botón -->
<ui-button size="icon" variant="ghost" aria-label="Eliminar"><ui-icon [icon]="iconTrash" /></ui-button>

<!-- Suelto y con significado -->
<ui-icon [icon]="iconVerified" label="Cuenta verificada" />`;

  // --- Uno propio ---
  protected readonly ownIcon: set.IconData = {
    body: 'M12 3.25 19.5 7.6v8.8L12 20.75 4.5 16.4V7.6Z',
    detail: 'M12 9v6M9 12h6',
  };
  readonly ownCode = `import { IconData } from '@highstacklabs2026/ui/icon';

export const iconModulo: IconData = {
  body: 'M12 3.25 19.5 7.6v8.8L12 20.75 4.5 16.4V7.6Z',
  detail: 'M12 9v6M9 12h6',
};

<ui-icon [icon]="iconModulo" />
<ui-icon [icon]="iconModulo" look="soft" size="28" />`;

  protected readonly problems: ApiRow[] = [
    [
      '«Property iconPlus does not exist»',
      'Falta en la clase: protected readonly iconPlus = iconPlus;',
    ],
    [
      '«Type string is not assignable to type IconData»',
      'Escribe [icon]="iconPlus", con corchetes. Sin ellos se envía el nombre, no el icono.',
    ],
    ['«ui-icon is not a known element»', 'Agrega IconComponent a los imports del componente.'],
    [
      'No cambia de tamaño',
      'Algunos componentes ponen el suyo, como el menú lateral, para que todos queden iguales.',
    ],
    [
      'La app pesa más de lo esperado',
      'No uses import * as: carga los 261. Importa cada icono por su nombre.',
    ],
  ];

  /** Acentos de la guía de marca 4.3 (13-Productos/Nombres.md). */
  protected readonly products = [
    { name: 'Highstack Labs', icon: highstack.iconHighstack, color: '#a59bff' },
    { name: 'CRM', icon: highstack.iconHsCrm, color: '#80beff' },
    { name: 'AI', icon: highstack.iconHsAi, color: '#57dfef' },
    { name: 'Cloud', icon: highstack.iconHsCloud, color: '#78e8bf' },
    { name: 'Studio', icon: highstack.iconHsStudio, color: '#ffab71' },
    { name: 'UI Kit', icon: highstack.iconHsUiKit, color: '#ff94c2' },
  ];

  readonly highstackCode = `<!-- El color sale del texto: usa el acento de cada producto -->
<ui-icon [icon]="iconHighstack" size="28" style="color: #a59bff" />
<ui-icon [icon]="iconHsCrm" size="28" style="color: #80beff" />
<ui-icon [icon]="iconHsAi" size="28" style="color: #57dfef" />`;

  readonly lineCode = `<ui-button><ui-icon [icon]="iconPlus" /> Nuevo cliente</ui-button>
<ui-button variant="outline"><ui-icon [icon]="iconDownload" /> Exportar</ui-button>
<ui-button variant="outline" size="icon" aria-label="Avisos">
  <ui-icon [icon]="iconBell" />
</ui-button>
<ui-input placeholder="Buscar clientes">
  <ui-icon slot="prefix" [icon]="iconSearch" />
</ui-input>`;

  readonly softCode = `<ui-stat label="Clientes" [value]="248" [change]="12">
  <ui-icon slot="icon" [icon]="iconTeam" look="soft" size="20" />
</ui-stat>
<ui-stat label="Ventas" value="$1,930" [change]="4">
  <ui-icon slot="icon" [icon]="iconChart" look="soft" size="20" />
</ui-stat>`;

  readonly inheritCode = `<ui-empty-state title="Sin documentos" description="Sube el primero para compartirlo.">
  <ui-icon slot="icon" [icon]="iconDocument" look="soft" inherit />
</ui-empty-state>`;

  readonly sizesCode = `<ui-icon [icon]="iconCalendar" size="16" />
<ui-icon [icon]="iconCalendar" look="soft" size="32" />`;

  protected readonly apiRows: ApiRow[] = [
    ['icon', 'IconData (requerido)', '—'],
    ['look', "'line' | 'soft'", "'line'"],
    ['size', 'number (px)', '16'],
    ['inherit', 'boolean (suave con el color del texto)', 'false'],
    ['label', 'string (para lectores de pantalla)', "''"],
  ];
}
