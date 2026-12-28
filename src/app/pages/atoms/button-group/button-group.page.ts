import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { ButtonGroupComponent } from '../../../../components/atoms/button-group/button-group.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../../components/atoms/dropdown/dropdown.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconChevronDown, iconMinus, iconPlus } from '../../../../components/atoms/icon/icons';
import { TooltipDirective } from '../../../../components/atoms/tooltip/tooltip.directive';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-button-group-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    ButtonGroupComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownSeparatorComponent,
    DropdownTriggerDirective,
    IconComponent,
    PageHeaderComponent,
    TooltipDirective,
  ],
  templateUrl: './button-group.page.html',
})
export class ButtonGroupPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly iconChevronDown = iconChevronDown;
  protected readonly iconMinus = iconMinus;
  protected readonly iconPlus = iconPlus;
  protected readonly last = signal('Elige una acción.');

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'menu', label: 'Botón con menú' },
    { id: 'basic', label: 'Acciones juntas' },
    { id: 'vertical', label: 'Vertical y pequeño' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { ButtonComponent } from '@highstacklabs2026/ui/button';
import { ButtonGroupComponent } from '@highstacklabs2026/ui/button-group';
import { DropdownComponent } from '@highstacklabs2026/ui/dropdown';`;

  readonly menuCode = `<ui-button-group ariaLabel="Guardar">
  <ui-button (click)="guardar()">Guardar</ui-button>
  <ui-dropdown align="end">
    <ui-button uiDropdownTrigger size="icon" aria-label="Más opciones">
      <ui-icon [icon]="iconChevronDown" size="14" />
    </ui-button>
    <ui-dropdown-item (select)="guardarYOtro()">Guardar y crear otro</ui-dropdown-item>
  </ui-dropdown>
</ui-button-group>`;

  readonly basicCode = `<ui-button-group ariaLabel="Mensaje">
  <ui-button variant="secondary">Responder</ui-button>
  <ui-button variant="secondary">Reenviar</ui-button>
  <ui-button variant="secondary">Archivar</ui-button>
</ui-button-group>`;

  readonly verticalCode = `<ui-button-group ariaLabel="Mapa" orientation="vertical">…</ui-button-group>

<!-- En pequeño, el botón de solo ícono es icon-sm -->
<ui-button-group ariaLabel="Publicar">
  <ui-button size="sm" variant="outline">Publicar</ui-button>
  <ui-dropdown align="end">
    <ui-button uiDropdownTrigger size="icon-sm" variant="outline" aria-label="Más opciones">…</ui-button>
  </ui-dropdown>
</ui-button-group>`;

  protected readonly apiRows: ApiRow[] = [
    ['ariaLabel', 'string: qué reúne el grupo', "''"],
    ['orientation', "'horizontal' | 'vertical'", "'horizontal'"],
  ];
}
