import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, minLength } from '@angular/forms/signals';

import {
  FileUploadComponent,
  FileUploadState,
} from '../../../../components/atoms/file-upload/file-upload.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { FakeUploads } from '../../../shared/fake-uploads';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

const sampleFile = (name: string, kilobytes: number) =>
  new File([new Uint8Array(kilobytes * 1024)], name);

@Component({
  selector: 'app-file-upload-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FileUploadComponent,
    FormField,
    PageHeaderComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './file-upload.page.html',
})
export class FileUploadPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly uploads = new FakeUploads();

  protected readonly sample = signal([
    sampleFile('Propuesta comercial.pdf', 840),
    sampleFile('Portada.png', 312),
    sampleFile('Presupuesto.xlsx', 96),
  ]);
  protected readonly sampleStates = new Map<File, FileUploadState>([
    [this.sample()[0], { progress: 64 }],
    [this.sample()[1], { progress: 100 }],
    [this.sample()[2], { error: 'Se cortó la conexión' }],
  ]);

  // Signal Forms
  protected readonly signalModel = signal({ files: [] as File[] });
  protected readonly signalForm = form(this.signalModel, (path) => {
    minLength(path.files, 1, { message: 'Sube la factura' });
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl<File[]>([], { nonNullable: true });

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'multiple', label: 'Varios con progreso' },
    { id: 'list', label: 'Estados de la lista' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'states', label: 'Estados' },
    { id: 'signal-forms', label: 'Signal Forms' },
    { id: 'reactive-forms', label: 'Reactive Forms' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => {
      this.pageNav.stopSpy();
      this.uploads.destroy();
    });
  }

  // --- Snippets ---
  readonly importExample = `import { FileUploadComponent, FileUploadState } from '@highstacklabs2026/ui/file-upload';`;

  readonly basicCode = `<ui-file-upload
  label="Contrato"
  hint="La versión firmada."
  accept=".pdf"
  [(value)]="archivos"
/>`;

  readonly multipleCode = `<ui-file-upload
  multiple
  label="Documentos"
  accept=".pdf,image/*"
  [maxSize]="5 * 1024 * 1024"
  [maxFiles]="3"
  [(value)]="archivos"
  [states]="avance()"
  (filesAdded)="subir($event)"
  (fileRemoved)="cancelar($event)"
/>`;

  readonly uploadCode = `avance = signal<ReadonlyMap<File, FileUploadState>>(new Map());

subir(archivos: File[]) {
  for (const archivo of archivos) {
    this.api.subir(archivo).subscribe({
      next: (progress) => this.marcar(archivo, { progress }), // de 0 a 100
      error: () => this.marcar(archivo, { error: 'No se pudo subir' }),
    });
  }
}

private marcar(archivo: File, estado: FileUploadState) {
  this.avance.update((mapa) => new Map(mapa).set(archivo, estado));
}`;

  readonly listCode = `<!-- avance = new Map([
  [propuesta, { progress: 64 }],
  [portada, { progress: 100 }],
  [presupuesto, { error: 'Se cortó la conexión' }],
]) -->
<ui-file-upload multiple [(value)]="archivos" [states]="avance" />`;

  readonly sizesCode = `<ui-file-upload size="sm" accept="image/*" [maxSize]="2 * 1024 * 1024" />
<ui-file-upload size="md" accept="image/*" [maxSize]="2 * 1024 * 1024" />
<ui-file-upload size="lg" accept="image/*" [maxSize]="2 * 1024 * 1024" />`;

  readonly statesCode = `<ui-file-upload label="Con error" required error="Sube tu identificación" />
<ui-file-upload label="Deshabilitado" disabled />`;

  readonly signalFormsCode = `model = signal({ files: [] as File[] });
form = form(this.model, (path) => {
  minLength(path.files, 1, { message: 'Sube la factura' });
});`;

  readonly signalFormsTemplate = `<ui-file-upload label="Factura" [formField]="form.files" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl<File[]>([], { nonNullable: true });`;

  readonly reactiveFormsTemplate = `<ui-file-upload multiple size="sm" label="Fotos" [formControl]="ctrl" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'File[] (model)', '[]'],
    ['states', 'ReadonlyMap<File, FileUploadState>', '—'],
    ['multiple', 'boolean', 'false'],
    ['accept', 'string', "''"],
    ['maxSize', 'number (bytes)', '—'],
    ['maxFiles', 'number', '—'],
    ['placeholder', 'string', '—'],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
    ['(filesAdded)', 'File[]', '—'],
    ['(fileRemoved)', 'File', '—'],
    ['(filesRejected)', 'FileRejection[]', '—'],
  ];
}
