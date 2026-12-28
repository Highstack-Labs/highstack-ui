import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { BadgeComponent } from '../../../../components/atoms/badge/badge.component';
import {
  CardComponent,
  CardContentComponent,
} from '../../../../components/atoms/card/card.component';
import {
  TimelineComponent,
  TimelineItemComponent,
} from '../../../../components/atoms/timeline/timeline.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-timeline-page',
  imports: [
    ApiTableComponent,
    BadgeComponent,
    CardComponent,
    CardContentComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    IconComponent,
    PageHeaderComponent,
    TimelineComponent,
    TimelineItemComponent,
  ],
  templateUrl: './timeline.page.html',
})
export class TimelinePage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly colors = [
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'destructive',
  ] as const;

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'icons', label: 'Íconos y pendientes' },
    { id: 'content', label: 'Contenido libre' },
    { id: 'colors', label: 'Colores' },
    { id: 'sizes', label: 'Tamaño pequeño' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { TimelineComponent, TimelineItemComponent } from '@highstacklabs2026/ui/timeline';`;

  readonly basicCode = `<ui-timeline>
  <ui-timeline-item title="Contrato firmado" time="3 dic" color="success">
    Café Nube aceptó el plan Pro.
  </ui-timeline-item>
  <ui-timeline-item title="Propuesta enviada" time="28 nov" color="info">
    La preparó Sara Gil.
  </ui-timeline-item>
  <ui-timeline-item title="Primera llamada" time="21 nov" />
</ui-timeline>`;

  readonly iconsCode = `<ui-timeline>
  <ui-timeline-item title="Pago recibido" time="10:24" color="success">
    <ui-icon slot="icon" [icon]="iconCheck" />
    $240 con tarjeta.
  </ui-timeline-item>
  <ui-timeline-item title="Entrega" time="Mañana" pending>
    <ui-icon slot="icon" [icon]="iconArrowRight" />
    Entre 9:00 y 14:00.
  </ui-timeline-item>
</ui-timeline>`;

  readonly contentCode = `<ui-timeline-item title="Iván Peña comentó" time="Hace 1 h" color="info">
  <ui-card class="mt-2">
    <ui-card-content>¿Podemos adelantar la entrega al jueves?</ui-card-content>
  </ui-card>
</ui-timeline-item>`;

  readonly colorsCode = `<ui-timeline-item title="Listo" color="success" />
<ui-timeline-item title="Revisar" color="warning" />
<ui-timeline-item title="Rechazado" color="destructive" />`;

  readonly sizesCode = `<ui-timeline size="sm">
  <ui-timeline-item title="Archivo aprobado" time="Hoy" color="success">Por Ana Ruiz.</ui-timeline-item>
  <ui-timeline-item title="Archivo subido" time="Ayer">Por Iván Peña.</ui-timeline-item>
</ui-timeline>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-timeline · size', "'sm' | 'md'", "'md'"],
    ['ui-timeline-item · title', 'string (requerido)', '—'],
    ['ui-timeline-item · time', 'string', "''"],
    [
      'ui-timeline-item · color',
      "'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'destructive'",
      "'secondary'",
    ],
    ['ui-timeline-item · pending', 'boolean', 'false'],
    ['ui-timeline-item · [slot=icon]', 'ícono (svg)', '—'],
    ['ui-timeline-item · contenido', 'el detalle del suceso', '—'],
  ];
}
