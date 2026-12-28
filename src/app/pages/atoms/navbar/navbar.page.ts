import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import {
  NavbarComponent,
  NavbarItemComponent,
} from '../../../../components/atoms/navbar/navbar.component';
import {
  NotificationCenterComponent,
  NotificationItem,
} from '../../../../components/atoms/notification-center/notification-center.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-navbar-page',
  imports: [
    ApiTableComponent,
    AvatarComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    NavbarComponent,
    NavbarItemComponent,
    NotificationCenterComponent,
    PageHeaderComponent,
  ],
  templateUrl: './navbar.page.html',
})
export class NavbarPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly page = signal('Inicio');
  protected readonly notices = signal<readonly NotificationItem[]>([
    { id: '1', title: 'Pago recibido', description: 'Café Nube pagó $240.', time: 'Hace 5 min' },
    { id: '2', title: 'Respaldo terminado', time: 'Ayer', read: true },
  ]);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'floating', label: 'Flotante' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { NavbarComponent, NavbarItemComponent } from '@highstacklabs2026/ui/navbar';`;

  readonly basicCode = `<ui-navbar sticky (menu)="menu.set(true)">
  <strong slot="brand">Café Nube</strong>
  <ui-navbar-item label="Inicio" link="/" exact />
  <ui-navbar-item label="Clientes" link="/clientes" />
  <ui-notification-center slot="actions" [(notifications)]="avisos" />
  <ui-avatar slot="actions" size="sm" name="Sara Gil" />
</ui-navbar>

<!-- El botón de menú sale solo en el móvil: úsalo para abrir la navegación -->
<ui-sidebar [(open)]="menu">…</ui-sidebar>`;

  readonly floatingCode = `<ui-navbar sticky variant="floating"> … </ui-navbar>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-navbar · variant', `'flat' | 'floating'`, `'flat'`],
    ['ui-navbar · sticky', 'boolean', 'false'],
    ['ui-navbar · menuButton', 'boolean: botón de menú en el móvil', 'true'],
    ['ui-navbar · ariaLabel', 'string', `'Principal'`],
    ['ui-navbar · (menu)', 'output al pulsar el botón de menú', '—'],
    ['ui-navbar · [slot=brand] / [slot=actions]', 'contenido a los lados', '—'],
    ['ui-navbar-item · label', 'string (requerido)', '—'],
    ['ui-navbar-item · link / exact', 'string (routerLink) / boolean', `'' / false`],
    ['ui-navbar-item · active / disabled', 'boolean', 'false'],
    ['ui-navbar-item · (select)', 'output', '—'],
    ['ui-navbar-item · [slot=icon]', 'ícono', '—'],
  ];
}
