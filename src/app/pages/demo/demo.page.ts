import { Component, inject, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import {
  BreadcrumbComponent,
  BreadcrumbItemComponent,
} from '../../../components/atoms/breadcrumb/breadcrumb.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { ButtonGroupComponent } from '../../../components/atoms/button-group/button-group.component';
import { CommandComponent, CommandItem } from '../../../components/atoms/command/command.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import { IconComponent as UiIconComponent } from '../../../components/atoms/icon/icon.component';
import { iconKanban } from '../../../components/atoms/icon/icons';
import {
  NotificationCenterComponent,
  NotificationItem,
} from '../../../components/atoms/notification-center/notification-center.component';
import {
  SegmentedComponent,
  SegmentedOption,
} from '../../../components/atoms/segmented/segmented.component';
import { TabComponent, TabsComponent } from '../../../components/atoms/tabs/tabs.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { TooltipDirective } from '../../../components/atoms/tooltip/tooltip.directive';
import { IconComponent, IconName } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { DemoAgendaComponent } from './demo-agenda.component';
import { DemoCustomersComponent } from './demo-customers.component';
import { CUSTOMERS, DemoSize, PRODUCTS } from './demo-data';
import { DemoMessagesComponent } from './demo-messages.component';
import { DemoOverviewComponent } from './demo-overview.component';
import { DemoSalesComponent } from './demo-sales.component';
import { DemoSettingsComponent } from './demo-settings.component';
import {
  BrandLockupComponent,
  Product,
  ProductMarkComponent,
} from '../../shared/brand/product-mark.component';

/** Una app de ejemplo hecha solo con la librería, para ver los componentes trabajando juntos. */
@Component({
  selector: 'app-demo-page',
  imports: [
    AvatarComponent,
    BrandLockupComponent,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    ButtonComponent,
    ButtonGroupComponent,
    CommandComponent,
    DemoAgendaComponent,
    DemoCustomersComponent,
    DemoMessagesComponent,
    DemoOverviewComponent,
    DemoSalesComponent,
    DemoSettingsComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownSeparatorComponent,
    DropdownTriggerDirective,
    IconComponent,
    PageHeaderComponent,
    NotificationCenterComponent,
    UiIconComponent,
    ProductMarkComponent,
    SegmentedComponent,
    TabComponent,
    TabsComponent,
    TooltipDirective,
  ],
  templateUrl: './demo.page.html',
})
export class DemoPage {
  private readonly toast = inject(ToastService);

  protected readonly iconKanban = iconKanban;
  protected readonly products = PRODUCTS;
  protected readonly product = signal<Product>('CRM');
  // --- Tamaño de los componentes ---
  protected readonly sizes: SegmentedOption[] = [
    { value: 'md', label: 'Normal' },
    { value: 'sm', label: 'Pequeño' },
  ];
  protected readonly size = signal<DemoSize>('md');
  /** Las piezas sin `size` (tarjetas, indicadores) se compactan desde aquí. */
  protected readonly compact =
    '[&_ui-card]:gap-3 [&_ui-card]:py-4 [&_ui-card-header]:px-4 [&_ui-card-content]:px-4 [&_ui-card-footer]:px-4 [&_ui-card-title]:text-sm [&_ui-card-description]:text-xs [&_ui-stat]:p-4';

  protected readonly tab = signal('resumen');
  protected readonly creating = signal(false);
  protected readonly refreshing = signal(false);

  protected readonly notifications = signal<readonly NotificationItem[]>([
    { id: '1', title: 'Café Nube aceptó la propuesta', time: 'Hace 5 min', color: 'success' },
    { id: '2', title: 'Resumen de llamadas listo', time: 'Hace 1 h', color: 'info' },
    { id: '3', title: 'Tu respaldo terminó', time: 'Ayer', read: true },
  ]);

  // --- Buscador ---
  protected readonly searching = signal(false);
  protected readonly icons: Record<string, IconName> = {
    nuevo: 'plus',
    actualizar: 'refresh',
    resumen: 'chart',
    clientes: 'team',
    ventas: 'layers',
    mensajes: 'message',
    agenda: 'calendar',
    ajustes: 'shield',
  };
  protected readonly commands: CommandItem[] = [
    { id: 'nuevo', label: 'Nuevo cliente', group: 'Acciones', keywords: 'crear agregar' },
    { id: 'actualizar', label: 'Actualizar los números', group: 'Acciones' },
    { id: 'resumen', label: 'Resumen', group: 'Ir a' },
    { id: 'clientes', label: 'Clientes', group: 'Ir a' },
    { id: 'ventas', label: 'Ventas', group: 'Ir a', keywords: 'tablero negocios' },
    { id: 'mensajes', label: 'Mensajes', group: 'Ir a', keywords: 'chat conversación' },
    { id: 'agenda', label: 'Agenda', group: 'Ir a', keywords: 'citas calendario' },
    { id: 'ajustes', label: 'Ajustes', group: 'Ir a', keywords: 'perfil plan avisos' },
    ...CUSTOMERS.map((c) => ({
      id: `cliente:${c.name}`,
      label: c.name,
      description: c.company,
      group: 'Clientes',
    })),
  ];

  protected runCommand(id: string) {
    if (id === 'nuevo') this.newCustomer();
    else if (id === 'actualizar') this.refresh();
    else if (id.startsWith('cliente:')) this.say(`Abriendo la ficha de ${id.slice(8)}`);
    else this.tab.set(id);
  }

  protected newCustomer() {
    this.tab.set('clientes');
    this.creating.set(true);
  }

  protected refresh() {
    this.tab.set('resumen');
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 1600);
  }

  protected say(message: string) {
    this.toast.info(message, { variant: 'plain', size: this.size() });
  }
}
