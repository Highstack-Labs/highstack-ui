import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import {
  DropdownComponent,
  DropdownTriggerDirective,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
  DropdownContextTriggerDirective,
} from '../../../../components/atoms/dropdown/dropdown.component';
import {
  DropdownCheckboxItemComponent,
  DropdownRadioGroupComponent,
  DropdownRadioItemComponent,
} from '../../../../components/atoms/dropdown/dropdown-choice.component';
import { DropdownSubComponent } from '../../../../components/atoms/dropdown/dropdown-sub.component';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import {
  iconCopy,
  iconCreditCard,
  iconEdit,
  iconLogOut,
  iconTrash,
  iconUser,
} from '../../../../components/atoms/icon/icons';

@Component({
  selector: 'app-dropdown-page',
  imports: [
    IconComponent,
    DropdownCheckboxItemComponent,
    DropdownContextTriggerDirective,
    DropdownRadioGroupComponent,
    DropdownRadioItemComponent,
    DropdownSubComponent,
    ApiTableComponent,
    PageHeaderComponent,
    DropdownComponent,
    DropdownTriggerDirective,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownSeparatorComponent,
    ButtonComponent,
    AvatarComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './dropdown.page.html',
})
export class DropdownPage implements AfterViewInit {
  protected readonly iconCopy = iconCopy;
  protected readonly iconCreditCard = iconCreditCard;
  protected readonly iconEdit = iconEdit;
  protected readonly iconLogOut = iconLogOut;
  protected readonly iconTrash = iconTrash;
  protected readonly iconUser = iconUser;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  readonly lastAction = signal('');

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'icons', label: 'Íconos y atajos' },
    { id: 'sections', label: 'Secciones' },
    { id: 'choices', label: 'Opciones marcables' },
    { id: 'submenus', label: 'Submenús' },
    { id: 'context', label: 'Clic derecho' },
    { id: 'placement', label: 'Posición' },
    { id: 'example', label: 'Ejemplo real' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import {
  DropdownComponent,
  DropdownTriggerDirective,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
} from '@highstacklabs2026/ui/dropdown';`;

  readonly basicCode = `<ui-dropdown>
  <ui-button uiDropdownTrigger variant="outline">Opciones</ui-button>
  <ui-dropdown-item (select)="editar()">Editar</ui-dropdown-item>
  <ui-dropdown-item (select)="duplicar()">Duplicar</ui-dropdown-item>
  <ui-dropdown-item destructive (select)="borrar()">Eliminar</ui-dropdown-item>
</ui-dropdown>`;

  readonly iconsCode = `<ui-dropdown-item (select)="...">
  <ui-icon slot="icon" [icon]="iconEdit" size="15" />
  Editar
  <span slot="shortcut">⌘E</span>
</ui-dropdown-item>`;

  readonly sectionsCode = `<ui-dropdown>
  <ui-button uiDropdownTrigger variant="outline">Mi cuenta</ui-button>
  <ui-dropdown-label>Sesión</ui-dropdown-label>
  <ui-dropdown-item>Perfil</ui-dropdown-item>
  <ui-dropdown-item>Ajustes</ui-dropdown-item>
  <ui-dropdown-separator />
  <ui-dropdown-item destructive>Cerrar sesión</ui-dropdown-item>
</ui-dropdown>`;

  protected readonly showEmail = signal(true);
  protected readonly showPhone = signal(false);
  protected readonly density = signal('normal');

  readonly choicesCode = `<ui-dropdown>
  <ui-button uiDropdownTrigger variant="outline">Vista</ui-button>
  <ui-dropdown-label>Columnas</ui-dropdown-label>
  <ui-dropdown-checkbox-item [(checked)]="correo">Correo</ui-dropdown-checkbox-item>
  <ui-dropdown-checkbox-item [(checked)]="telefono">Teléfono</ui-dropdown-checkbox-item>
  <ui-dropdown-separator />
  <ui-dropdown-label>Densidad</ui-dropdown-label>
  <ui-dropdown-radio-group ariaLabel="Densidad" [(value)]="densidad">
    <ui-dropdown-radio-item value="normal">Normal</ui-dropdown-radio-item>
    <ui-dropdown-radio-item value="compacta">Compacta</ui-dropdown-radio-item>
  </ui-dropdown-radio-group>
</ui-dropdown>`;

  readonly submenusCode = `<ui-dropdown>
  <ui-button uiDropdownTrigger variant="outline">Archivo</ui-button>
  <ui-dropdown-item>Abrir</ui-dropdown-item>
  <ui-dropdown-sub label="Mover a">
    <ui-dropdown-item>Ventas</ui-dropdown-item>
    <ui-dropdown-sub label="Más carpetas">
      <ui-dropdown-item>Archivo 2025</ui-dropdown-item>
    </ui-dropdown-sub>
  </ui-dropdown-sub>
</ui-dropdown>`;

  readonly contextCode = `<ui-dropdown>
  <div uiDropdownContextTrigger>Haz clic derecho aquí</div>
  <ui-dropdown-item>Abrir</ui-dropdown-item>
  <ui-dropdown-item destructive>Eliminar</ui-dropdown-item>
</ui-dropdown>`;

  readonly placementCode = `<ui-dropdown side="bottom" align="end"> ... </ui-dropdown>
<ui-dropdown side="top" align="start"> ... </ui-dropdown>`;

  readonly exampleCode = `<ui-dropdown align="end">
  <button uiDropdownTrigger>
    <ui-avatar size="sm" name="Juan Díaz" />
  </button>
  <ui-dropdown-label>Juan Díaz</ui-dropdown-label>
  <ui-dropdown-item>Perfil</ui-dropdown-item>
  <ui-dropdown-item>Facturación</ui-dropdown-item>
  <ui-dropdown-separator />
  <ui-dropdown-item destructive>Cerrar sesión</ui-dropdown-item>
</ui-dropdown>`;

  act(label: string) {
    this.lastAction.set(label);
  }

  protected readonly apiRows: ApiRow[] = [
    ['ui-dropdown · side', "'bottom' | 'top' (preferido; auto-flip)", "'bottom'"],
    ['ui-dropdown · align', "'start' | 'end' (preferido; auto-flip)", "'start'"],
    ['[uiDropdownTrigger]', 'directiva en el disparador', '—'],
    ['ui-dropdown-item · (select)', 'output al elegir', '—'],
    ['ui-dropdown-item · destructive / disabled', 'boolean', 'false'],
    ['ui-dropdown-item · [slot=icon] / [slot=shortcut]', 'content projection', '—'],
    ['ui-dropdown-checkbox-item · checked / disabled', 'boolean (checked es model)', 'false'],
    ['ui-dropdown-radio-group · value', 'string (model)', "''"],
    ['ui-dropdown-radio-group · ariaLabel', 'string', "''"],
    ['ui-dropdown-radio-item · value', 'string (requerido)', '—'],
    ['ui-dropdown-sub · label', 'string (requerido)', '—'],
    ['ui-dropdown-sub · disabled / [slot=icon]', 'boolean / ícono', 'false / —'],
    ['[uiDropdownContextTrigger]', 'zona que lo abre con el clic derecho', '—'],
    ['ui-dropdown-label / ui-dropdown-separator', 'encabezado / divisor', '—'],
  ];
}
