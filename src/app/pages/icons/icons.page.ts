import { AfterViewInit, Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../components/atoms/button/button.component';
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
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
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
    { id: 'instalacion', label: 'Instalación' },
    { id: 'set', label: 'El set' },
    { id: 'highstack', label: 'Highstack Labs' },
    { id: 'line', label: 'Línea' },
    { id: 'soft', label: 'Suave' },
    { id: 'inherit', label: 'Sobre color' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { IconComponent, iconPlus } from '@highstacklabs2026/ui';

@Component({
  imports: [IconComponent],
  template: \`<ui-icon [icon]="iconPlus" />\`,
})
export class Ejemplo {
  protected readonly iconPlus = iconPlus;
}`;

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
