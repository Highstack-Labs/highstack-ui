import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconBolt, iconChevronRight, iconCopy, iconDownload, iconExternal, iconPlus, iconSave, iconSend, iconSettings, iconTrash, iconUpload } from '../../../../components/atoms/icon/icons';

@Component({
  selector: 'app-button-page',
  imports: [
    IconComponent,
    ApiTableComponent,
    PageHeaderComponent,
    ButtonComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './button.page.html',
})
export class ButtonPage implements AfterViewInit {
  protected readonly iconBolt = iconBolt;
  protected readonly iconChevronRight = iconChevronRight;
  protected readonly iconCopy = iconCopy;
  protected readonly iconDownload = iconDownload;
  protected readonly iconExternal = iconExternal;
  protected readonly iconPlus = iconPlus;
  protected readonly iconSave = iconSave;
  protected readonly iconSend = iconSend;
  protected readonly iconSettings = iconSettings;
  protected readonly iconTrash = iconTrash;
  protected readonly iconUpload = iconUpload;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  // --- Secciones para el scroll-spy (mismo orden que en la plantilla) ---
  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'variants', label: 'Variantes' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'pill', label: 'Forma de píldora' },
    { id: 'full-width', label: 'Ancho completo' },
    { id: 'with-icon', label: 'Con ícono' },
    { id: 'icon-only', label: 'Solo ícono' },
    { id: 'trailing-icon', label: 'Ícono al final' },
    { id: 'loading', label: 'Cargando' },
    { id: 'disabled', label: 'Deshabilitado' },
    { id: 'gradient', label: 'Degradado' },
    { id: 'glass', label: 'Cristal' },
    { id: 'social', label: 'Redes y OAuth' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Cómo importar ---
  readonly importExample = `import { ButtonComponent } from '@highstacklabs2026/ui';`;

  // --- Código de cada grupo de ejemplos ---
  readonly onWhiteCode = `<ui-button>Default</ui-button>
<ui-button variant="secondary">Secondary</ui-button>
<ui-button variant="outline">Outline</ui-button>
<ui-button variant="ghost">Ghost</ui-button>
<ui-button variant="destructive">Destructive</ui-button>
<ui-button variant="outline" size="icon" aria-label="Agregar"><ui-icon [icon]="iconPlus" /></ui-button>`;

  readonly variantsCode = `<ui-button variant="default">Default</ui-button>
<ui-button variant="secondary">Secondary</ui-button>
<ui-button variant="destructive">Destructive</ui-button>
<ui-button variant="outline">Outline</ui-button>
<ui-button variant="outline-destructive">Outline destructive</ui-button>
<ui-button variant="ghost">Ghost</ui-button>
<ui-button variant="link">Link</ui-button>
<ui-button variant="gradient">Gradient</ui-button>
<ui-button variant="success">Success</ui-button>
<ui-button variant="warning">Warning</ui-button>`;

  readonly sizesCode = `<ui-button size="xs">Extra Small</ui-button>
<ui-button size="sm">Small</ui-button>
<ui-button size="md">Default</ui-button>
<ui-button size="lg">Large</ui-button>
<ui-button size="icon" variant="outline">
  <ui-icon [icon]="iconPlus" />
</ui-button>`;

  readonly pillCode = `<ui-button [pill]="true">Pill Button</ui-button>
<ui-button variant="secondary" [pill]="true">Secondary Pill</ui-button>
<ui-button variant="outline" [pill]="true">Outline Pill</ui-button>
<ui-button variant="gradient" [pill]="true">Gradient Pill</ui-button>
<ui-button size="icon" [pill]="true">
  <ui-icon [icon]="iconPlus" />
</ui-button>`;

  readonly fullWidthCode = `<ui-button [full]="true">Full Width Button</ui-button>
<ui-button variant="secondary" [full]="true">Secondary Full Width</ui-button>`;

  readonly withIconCode = `<ui-button>
  <svg><!-- logo --></svg>
  Login with GitHub
</ui-button>
<ui-button variant="secondary">
  <ui-icon [icon]="iconDownload" />
  Download
</ui-button>`;

  readonly iconOnlyCode = `<ui-button size="icon" variant="default">
  <ui-icon [icon]="iconCopy" />
</ui-button>
<ui-button size="icon" variant="outline">
  <ui-icon [icon]="iconSettings" />
</ui-button>
<ui-button size="icon" variant="destructive">
  <ui-icon [icon]="iconTrash" />
</ui-button>`;

  readonly trailingIconCode = `<ui-button>
  Next
  <ui-icon [icon]="iconChevronRight" />
</ui-button>
<ui-button variant="outline">
  Open
  <ui-icon [icon]="iconExternal" />
</ui-button>`;

  readonly loadingCode = `<ui-button [loading]="true">Please wait</ui-button>
<ui-button variant="secondary" [loading]="true">Processing</ui-button>
<ui-button variant="destructive" [loading]="true">Deleting...</ui-button>
<ui-button variant="outline" [loading]="true">Saving</ui-button>
<ui-button variant="ghost" [loading]="true">Loading</ui-button>`;

  readonly disabledCode = `<ui-button [disabled]="true">Default</ui-button>
<ui-button variant="secondary" [disabled]="true">Secondary</ui-button>
<ui-button variant="destructive" [disabled]="true">Destructive</ui-button>
<ui-button variant="outline" [disabled]="true">Outline</ui-button>
<ui-button variant="ghost" [disabled]="true">Ghost</ui-button>
<ui-button variant="link" [disabled]="true">Link</ui-button>`;

  readonly gradientCode = `<ui-button variant="gradient">Gradient</ui-button>
<ui-button variant="gradient" size="sm">Small</ui-button>
<ui-button variant="gradient" size="lg">Large</ui-button>
<ui-button variant="gradient" size="icon">
  <ui-icon [icon]="iconBolt" />
</ui-button>`;

  readonly glassCode = `<!-- Colocar sobre una imagen o fondo oscuro -->
<ui-button variant="glass">Glass</ui-button>
<ui-button variant="glass" size="sm">Small</ui-button>
<ui-button variant="glass" size="lg">Large</ui-button>
<ui-button variant="glass" size="icon">
  <ui-icon [icon]="iconPlus" />
</ui-button>`;

  readonly socialCode = `<ui-button variant="outline">
  <svg><!-- logo --></svg>
  Continue with Google
</ui-button>
<ui-button variant="outline">
  <svg><!-- logo --></svg>
  Continue with GitHub
</ui-button>
<ui-button variant="outline">
  <svg><!-- logo --></svg>
  Continue with Apple
</ui-button>`;

  protected readonly apiRows: ApiRow[] = [
    [
      'variant',
      "'default' | 'secondary' | 'destructive' | 'outline' | 'outline-destructive' | 'ghost' | 'link' | 'gradient' | 'glass' | 'success' | 'warning'",
      "'default'",
    ],
    ['size', "'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'", "'md'"],
    ['disabled', 'boolean', 'false'],
    ['loading', 'boolean', 'false'],
    ['type', "'button' | 'submit' | 'reset'", "'button'"],
    ['pill', 'boolean', 'false'],
    ['full', 'boolean', 'false'],
  ];
}
