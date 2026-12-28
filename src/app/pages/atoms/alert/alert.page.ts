import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { AlertComponent } from '../../../../components/atoms/alert/alert.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';

@Component({
  selector: 'app-alert-page',
  imports: [
    ButtonComponent,
    ApiTableComponent,
    PageHeaderComponent,
    AlertComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './alert.page.html',
})
export class AlertPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  readonly visible = signal(true);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'types', label: 'Tipos' },
    { id: 'plain', label: 'Claro' },
    { id: 'solid', label: 'Sólido' },
    { id: 'title', label: 'Con título' },
    { id: 'closable', label: 'Cerrable' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { AlertComponent } from '@highstacklabs2026/ui/alert';`;

  readonly typesCode = `<ui-alert type="info">Mensaje informativo.</ui-alert>
<ui-alert type="success">Operación completada.</ui-alert>
<ui-alert type="warning">Revisa esta acción.</ui-alert>
<ui-alert type="error">Algo salió mal.</ui-alert>`;

  readonly plainCode = `<ui-alert type="success" variant="plain">Operación completada.</ui-alert>
<ui-alert type="error" variant="plain">Algo salió mal.</ui-alert>`;

  readonly solidCode = `<ui-alert type="success" variant="solid">Guardado.</ui-alert>
<ui-alert type="error" variant="solid">No se pudo guardar.</ui-alert>`;

  readonly titleCode = `<ui-alert type="success" title="Cambios guardados">
  Tu perfil se actualizó correctamente.
</ui-alert>
<ui-alert type="error" variant="plain" title="Error de pago">
  No pudimos procesar tu tarjeta.
</ui-alert>`;

  readonly closableCode = `<ui-alert type="info" title="Nueva versión" [closable]="true" (close)="dismiss()">
  Recarga para aplicar la actualización.
</ui-alert>`;

  readonly sizesCode = `<ui-alert size="sm" type="warning" closable>Tu prueba termina en 5 días.</ui-alert>
<ui-alert type="success" title="Cambios guardados">Tu perfil se actualizó.</ui-alert>`;

  protected readonly apiRows: ApiRow[] = [
    ['type', "'info' | 'success' | 'warning' | 'error'", "'info'"],
    ['variant', "'soft' | 'plain' | 'solid'", "'soft'"],
    ['size', "'sm' | 'md'", "'md'"],
    ['title', 'string', '—'],
    ['closable', 'boolean', 'false'],
    ['(close)', 'EventEmitter<void>', '—'],
  ];
}
