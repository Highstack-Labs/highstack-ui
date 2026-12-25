import { Component, inject, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import {
  BreadcrumbComponent,
  BreadcrumbItemComponent,
} from '../../../components/atoms/breadcrumb/breadcrumb.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import {
  PopoverComponent,
  PopoverTriggerDirective,
} from '../../../components/atoms/popover/popover.component';
import { TabComponent, TabsComponent } from '../../../components/atoms/tabs/tabs.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { TooltipDirective } from '../../../components/atoms/tooltip/tooltip.directive';
import { IconComponent } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { DemoAgendaComponent } from './demo-agenda.component';
import { DemoCustomersComponent } from './demo-customers.component';
import { PRODUCTS } from './demo-data';
import { DemoOverviewComponent } from './demo-overview.component';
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
    BadgeComponent,
    BrandLockupComponent,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    ButtonComponent,
    DemoAgendaComponent,
    DemoCustomersComponent,
    DemoOverviewComponent,
    DemoSettingsComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownSeparatorComponent,
    DropdownTriggerDirective,
    IconComponent,
    PageHeaderComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    ProductMarkComponent,
    TabComponent,
    TabsComponent,
    TooltipDirective,
  ],
  templateUrl: './demo.page.html',
})
export class DemoPage {
  private readonly toast = inject(ToastService);

  protected readonly products = PRODUCTS;
  protected readonly product = signal<Product>('CRM');
  protected readonly tab = signal('resumen');
  protected readonly creating = signal(false);
  protected readonly refreshing = signal(false);

  protected readonly unread = signal(true);
  protected readonly notifications = [
    { product: 'CRM' as Product, title: 'Café Nube aceptó la propuesta', when: 'Hace 5 min' },
    { product: 'AI' as Product, title: 'Resumen de llamadas listo', when: 'Hace 1 h' },
    { product: 'Cloud' as Product, title: 'Tu respaldo terminó', when: 'Ayer' },
  ];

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
    this.toast.info(message, { variant: 'plain' });
  }
}
