import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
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
  selector: 'app-notification-center-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    NotificationCenterComponent,
    PageHeaderComponent,
  ],
  templateUrl: './notification-center.page.html',
})
export class NotificationCenterPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly notices = signal<readonly NotificationItem[]>([
    {
      id: '1',
      title: 'Pago recibido',
      description: 'Café Nube pagó $240.',
      time: 'Hace 5 min',
      color: 'success',
    },
    {
      id: '2',
      title: 'La prueba termina pronto',
      description: 'Quedan 5 días.',
      time: 'Hace 1 h',
      color: 'warning',
    },
    { id: '3', title: 'Respaldo terminado', time: 'Ayer', read: true },
  ]);
  protected add() {
    this.notices.update((list) => [
      { id: String(Date.now()), title: 'Nuevo comentario', time: 'Ahora', color: 'info' },
      ...list,
    ]);
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'empty', label: 'Sin avisos' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import {
  NotificationCenterComponent,
  NotificationItem,
} from '@highstacklabs2026/ui/notification-center';`;

  readonly basicCode = `<ui-notification-center [(notifications)]="avisos" (select)="abrir($event)" />

avisos = signal<readonly NotificationItem[]>([
  { id: '1', title: 'Pago recibido', description: 'Café Nube pagó $240.', time: 'Hace 5 min', color: 'success' },
  { id: '2', title: 'Respaldo terminado', time: 'Ayer', read: true },
]);`;

  readonly emptyCode = `<ui-notification-center emptyTitle="Todo tranquilo" emptyDescription="Te avisaremos cuando pase algo." />`;

  protected readonly apiRows: ApiRow[] = [
    ['notifications', 'NotificationItem[] (model)', '[]'],
    ['NotificationItem', '{ id, title, description?, time?, read?, color? }', '—'],
    ['title', 'string', `'Notificaciones'`],
    ['emptyTitle / emptyDescription', 'string', `'Estás al día' / …`],
    ['(select)', 'output con el aviso, ya leído', '—'],
  ];
}
