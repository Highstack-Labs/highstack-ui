import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { IconComponent } from '../../../shared/icon/icon.component';

import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import {
  SidebarComponent,
  SidebarGroupComponent,
  SidebarItemComponent,
} from '../../../../components/atoms/sidebar/sidebar.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-sidebar-page',
  imports: [
    ApiTableComponent,
    AvatarComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    IconComponent,
    PageHeaderComponent,
    SidebarComponent,
    SidebarGroupComponent,
    SidebarItemComponent,
  ],
  templateUrl: './sidebar.page.html',
})
export class SidebarPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'collapsed', label: 'Contraído' },
    { id: 'floating', label: 'Flotante' },
    { id: 'api', label: 'API' },
  ];

  protected readonly open = signal(false);
  protected readonly collapsed = signal(false);
  protected readonly openCompact = signal(false);
  protected readonly compact = signal(true);
  protected readonly openFloating = signal(false);
  protected readonly page = signal('Resumen');

  // --- Snippets ---
  readonly importExample = `import {
  SidebarComponent,
  SidebarGroupComponent,
  SidebarItemComponent,
} from '@highstacklabs2026/ui/sidebar';`;

  readonly basicCode = `<div class="flex h-dvh">
  <ui-sidebar [(open)]="menu" [(collapsed)]="collapsed">
    <strong slot="header">Café Nube</strong>

    <ui-sidebar-group>
      <ui-sidebar-item label="Resumen" link="/" exact><ui-icon slot="icon" [icon]="iconHome" /></ui-sidebar-item>
      <ui-sidebar-item label="Clientes" link="/clientes" badge="12"><ui-icon slot="icon" [icon]="iconTeam" /></ui-sidebar-item>
    </ui-sidebar-group>

    <ui-sidebar-group label="Administración">
      <ui-sidebar-item label="Reportes">
        <ui-icon slot="icon" [icon]="iconChart" />
        <ui-sidebar-item label="Por mes" link="/reportes/mes" />
        <ui-sidebar-item label="Por equipo" link="/reportes/equipo" />
      </ui-sidebar-item>
    </ui-sidebar-group>

    <div slot="footer">…</div>
  </ui-sidebar>

  <main class="min-w-0 flex-1 overflow-y-auto">
    <!-- Solo hace falta en el móvil -->
    <ui-button class="md:hidden" (click)="menu.set(true)">Menú</ui-button>
    <router-outlet />
  </main>
</div>`;

  readonly collapsedCode = `<!-- Guarda el valor si quieres recordarlo entre visitas -->
<ui-sidebar [(collapsed)]="collapsed"> … </ui-sidebar>

collapsed = signal(true);`;

  readonly floatingCode = `<ui-sidebar variant="floating" [collapsible]="false"> … </ui-sidebar>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-sidebar · open', 'boolean (model): abierto en el móvil', 'false'],
    ['ui-sidebar · collapsed', 'boolean (model): solo iconos', 'false'],
    ['ui-sidebar · collapsible', 'boolean: muestra el botón de contraer', 'true'],
    ['ui-sidebar · variant', "'flat' | 'floating'", "'flat'"],
    ['ui-sidebar · ariaLabel', 'string', "'Principal'"],
    ['ui-sidebar · [slot=header] / [slot=footer]', 'contenido fijo arriba y abajo', '—'],
    ['ui-sidebar-group · label', 'string', "''"],
    ['ui-sidebar-item · label', 'string (requerido)', '—'],
    ['ui-sidebar-item · link', 'string (routerLink)', "''"],
    ['ui-sidebar-item · exact', 'boolean: activa solo con la ruta exacta', 'false'],
    ['ui-sidebar-item · active', 'boolean: activa a mano', 'false'],
    ['ui-sidebar-item · badge', 'string | number', "''"],
    ['ui-sidebar-item · disabled', 'boolean', 'false'],
    ['ui-sidebar-item · (select)', 'output al pulsarla', '—'],
    ['ui-sidebar-item · [slot=icon]', 'ícono (svg)', '—'],
    ['ui-sidebar-item · contenido', 'otras ui-sidebar-item: la vuelve desplegable', '—'],
  ];
}
