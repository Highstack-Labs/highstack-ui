import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import { TabsComponent, TabComponent } from '../../../../components/atoms/tabs/tabs.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconSettings, iconUser } from '../../../../components/atoms/icon/icons';

@Component({
  selector: 'app-tabs-page',
  imports: [
    IconComponent,
    ApiTableComponent,
    PageHeaderComponent,
    TabsComponent,
    TabComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './tabs.page.html',
})
export class TabsPage implements AfterViewInit {
  protected readonly iconSettings = iconSettings;
  protected readonly iconUser = iconUser;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'underline', label: 'Subrayado' },
    { id: 'pills', label: 'Píldoras' },
    { id: 'solid', label: 'Sólido' },
    { id: 'badge', label: 'Con contador' },
    { id: 'full', label: 'Ancho completo' },
    { id: 'icons', label: 'Con íconos' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { TabsComponent, TabComponent } from '@highstacklabs2026/ui/tabs';`;

  readonly underlineCode = `<ui-tabs [(value)]="activa">
  <ui-tab value="cuenta" label="Cuenta">Contenido de cuenta…</ui-tab>
  <ui-tab value="seguridad" label="Seguridad">Contenido de seguridad…</ui-tab>
  <ui-tab value="notif" label="Notificaciones">Preferencias…</ui-tab>
</ui-tabs>`;

  readonly pillsCode = `<ui-tabs variant="pills" [(value)]="activa">
  <ui-tab value="general" label="General">…</ui-tab>
  <ui-tab value="equipo" label="Equipo">…</ui-tab>
</ui-tabs>`;

  readonly solidCode = `<ui-tabs variant="solid">
  <ui-tab value="mes" label="Mes">…</ui-tab>
  <ui-tab value="trimestre" label="Trimestre">…</ui-tab>
</ui-tabs>`;

  readonly badgeCode = `<ui-tabs>
  <ui-tab value="entrada" label="Entrada" [badge]="12">…</ui-tab>
  <ui-tab value="archivo" label="Archivo">…</ui-tab>
</ui-tabs>`;

  readonly fullCode = `<ui-tabs variant="pills" fullWidth> … </ui-tabs>`;

  readonly iconsCode = `<ui-tab value="cuenta" label="Cuenta">
  <ui-icon slot="icon" [icon]="iconUser" />
  Contenido…
</ui-tab>`;

  readonly sizesCode = `<ui-tabs size="sm"> … </ui-tabs>
<ui-tabs size="md"> … </ui-tabs>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-tabs · value', 'string (model)', 'primera pestaña'],
    ['ui-tabs · variant', "'underline' | 'pills' | 'solid'", "'underline'"],
    ['ui-tabs · size', "'sm' | 'md'", "'md'"],
    ['ui-tabs · fullWidth', 'boolean', 'false'],
    ['ui-tab · value', 'string (requerido)', '—'],
    ['ui-tab · label', 'string', '—'],
    ['ui-tab · badge', 'string | number | null', 'null'],
    ['ui-tab · disabled', 'boolean', 'false'],
    ['ui-tab · [slot=icon]', 'content projection', '—'],
  ];
}
