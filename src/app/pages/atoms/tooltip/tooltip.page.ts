import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import { TooltipDirective } from '../../../../components/atoms/tooltip/tooltip.directive';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconInfo, iconSettings, iconTrash } from '../../../../components/atoms/icon/icons';

@Component({
  selector: 'app-tooltip-page',
  imports: [
    IconComponent,
    ApiTableComponent,
    PageHeaderComponent,
    TooltipDirective,
    ButtonComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './tooltip.page.html',
})
export class TooltipPage implements AfterViewInit {
  protected readonly iconInfo = iconInfo;
  protected readonly iconSettings = iconSettings;
  protected readonly iconTrash = iconTrash;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'styles', label: 'Estilos' },
    { id: 'placement', label: 'Posiciones' },
    { id: 'delay', label: 'Retraso' },
    { id: 'icons', label: 'En íconos' },
    { id: 'disabled', label: 'Deshabilitado' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { TooltipDirective } from '@highstacklabs2026/ui/tooltip';`;

  readonly basicCode = `<ui-button uiTooltip="Guardar cambios">Guardar</ui-button>`;

  readonly variantCode = `<ui-button uiTooltip="Contrasta con la página">Oscuro</ui-button>
<ui-button uiTooltip="Del color de las tarjetas" tooltipVariant="light">Claro</ui-button>`;

  readonly placementCode = `<ui-button uiTooltip="Arriba" tooltipPlacement="top">Top</ui-button>
<ui-button uiTooltip="Abajo" tooltipPlacement="bottom">Bottom</ui-button>
<ui-button uiTooltip="Izquierda" tooltipPlacement="left">Left</ui-button>
<ui-button uiTooltip="Derecha" tooltipPlacement="right">Right</ui-button>`;

  readonly delayCode = `<ui-button uiTooltip="Sin delay" [tooltipDelay]="0">Inmediato</ui-button>
<ui-button uiTooltip="Medio segundo" [tooltipDelay]="500">500ms</ui-button>`;

  readonly iconsCode = `<ui-button size="icon" variant="outline" uiTooltip="Más información" tooltipPlacement="right">
  <ui-icon [icon]="iconInfo" />
</ui-button>`;

  readonly disabledCode = `<ui-button uiTooltip="No se muestra" [tooltipDisabled]="true">Sin tooltip</ui-button>`;

  protected readonly apiRows: ApiRow[] = [
    ['uiTooltip', 'string (texto; vacío = no muestra)', '—'],
    ['tooltipPlacement', "'top' | 'bottom' | 'left' | 'right'", "'top'"],
    ['tooltipVariant', "'dark' | 'light'", "'dark'"],
    ['tooltipDelay', 'number (ms)', '300'],
    ['tooltipDisabled', 'boolean', 'false'],
  ];
}
