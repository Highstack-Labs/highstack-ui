import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import { ToastService } from '../../../../components/atoms/toast/toast.service';
import { ToastPosition, ToastVariant } from '../../../../components/atoms/toast/toast.types';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';

@Component({
  selector: 'app-toast-page',
  imports: [
    ApiTableComponent,
    PageHeaderComponent,
    ButtonComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './toast.page.html',
})
export class ToastPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);
  protected readonly toast = inject(ToastService);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'tipos', label: 'Tipos' },
    { id: 'estilos', label: 'Estilos' },
    { id: 'title', label: 'Con título' },
    { id: 'action', label: 'Con acción' },
    { id: 'position', label: 'Posición' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Acciones de la demo ---
  showInfo() {
    this.toast.info('Hay una nueva actualización disponible.');
  }
  showSuccess() {
    this.toast.success('Tus cambios se guardaron correctamente.');
  }
  showWarning() {
    this.toast.warning('Tu sesión expirará pronto.');
  }
  showError() {
    this.toast.error('No se pudo conectar con el servidor.');
  }
  /** Muestra los cuatro tipos a la vez, para comparar un estilo con otro. */
  showSmall() {
    this.toast.success('Tus cambios se guardaron.', { size: 'sm' });
  }
  showVariant(variant: ToastVariant) {
    this.toast.error('Inténtalo de nuevo más tarde.', { variant, title: 'Algo salió mal' });
    this.toast.info('Versión 2.1.0 lista para instalar.', {
      variant,
      title: 'Actualización disponible',
    });
    this.toast.warning('Revisa tu conexión a internet.', { variant, title: 'Sin conexión' });
    this.toast.success('Transacción n.º 14402.', { variant, title: 'Pago procesado' });
  }
  showWithTitle() {
    this.toast.success('Tu perfil se actualizó correctamente.', { title: 'Guardado' });
  }
  showWithAction() {
    this.toast.info('Archivo movido a la papelera.', {
      title: 'Eliminado',
      action: { label: 'Deshacer', handler: () => this.toast.success('Restaurado.') },
    });
  }
  setPosition(p: ToastPosition) {
    this.toast.setPosition(p);
    this.toast.info(`Posición: ${p}`);
  }

  // --- Snippets ---
  readonly importExample = `import { ToastService } from '@highstacklabs2026/ui/toast';

// en cualquier componente
private toast = inject(ToastService);`;

  readonly typesCode = `this.toast.info('Mensaje informativo');
this.toast.success('Guardado correctamente');
this.toast.warning('Atención requerida');
this.toast.error('Algo salió mal');`;

  readonly variantCode = `// Con color (por defecto)
this.toast.success('Transacción n.º 14402.', { title: 'Pago procesado' });

// Claro: solo el ícono lleva color
this.toast.success('Transacción n.º 14402.', { title: 'Pago procesado', variant: 'plain' });

// Pequeño
this.toast.success('Tus cambios se guardaron.', { size: 'sm' });`;

  readonly titleCode = `this.toast.success('Tu perfil se actualizó.', { title: 'Guardado' });`;

  readonly actionCode = `this.toast.show({
  type: 'info',
  title: 'Eliminado',
  message: 'Archivo movido a la papelera.',
  action: { label: 'Deshacer', handler: () => restaurar() },
});`;

  readonly positionCode = `// Posición global (por defecto 'bottom-right')
this.toast.setPosition('top-right');`;

  protected readonly apiRows: ApiRow[] = [
    ['success / error / warning / info', '(message, opts?) => number', '—'],
    ['show', '(opts: ToastOptions) => number', '—'],
    ['dismiss', '(id: number) => void', '—'],
    ['opts.variant', "'soft' | 'plain'", "'soft'"],
    ['opts.size', "'sm' | 'md'", "'md'"],
    ['opts.duration', 'number (ms; 0 = no cierra)', '5000'],
    ['opts.action', '{ label, handler }', '—'],
    ['setPosition', 'top/bottom-left/center/right', "'bottom-right'"],
  ];
}
