import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { ImageCropperComponent } from '../../../../components/atoms/image-cropper/image-cropper.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-image-cropper-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    ImageCropperComponent,
    PageHeaderComponent,
  ],
  templateUrl: './image-cropper.page.html',
})
export class ImageCropperPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  /** Un paisaje de ejemplo dibujado aquí mismo, para no depender de fotos externas. */
  protected readonly landscape = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800"><rect width="1200" height="800" fill="#ffd9a0"/><circle cx="780" cy="270" r="110" fill="#fff" opacity=".75"/><path d="M0 520 300 290 560 520 820 340 1200 560V800H0Z" fill="#f08a5d"/><path d="M0 640Q300 540 620 640T1200 620V800H0Z" fill="#6a2c70"/></svg>',
  )}`;
  protected readonly source = signal<File | string>(this.landscape);
  protected readonly result = signal('');

  constructor() {
    this.destroyRef.onDestroy(() => URL.revokeObjectURL(this.result()));
  }

  protected choose(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (file) this.source.set(file);
    input.value = '';
  }

  protected async save(cropper: ImageCropperComponent) {
    const photo = await cropper.crop({ width: 400 });
    URL.revokeObjectURL(this.result());
    this.result.set(URL.createObjectURL(photo));
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Foto de perfil' },
    { id: 'aspect', label: 'Otras proporciones' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { ImageCropperComponent } from '@highstacklabs2026/ui/image-cropper';`;

  readonly basicCode = `<ui-image-cropper #recorte shape="round" [src]="archivo()" />
<ui-button [disabled]="!recorte.ready()" (click)="guardar(recorte)">Guardar</ui-button>

async guardar(recorte: ImageCropperComponent) {
  const foto = await recorte.crop({ width: 400 }); // Blob de 400 × 400
  await this.api.subirFoto(new File([foto], 'perfil.png', { type: foto.type }));
}`;

  readonly aspectCode = `<!-- Una portada panorámica -->
<ui-image-cropper [aspect]="16 / 9" [src]="archivo()" />`;

  protected readonly apiRows: ApiRow[] = [
    ['src', 'Blob | File | string (requerido)', '—'],
    ['aspect', 'number: ancho entre alto', '1'],
    ['shape', "'rect' | 'round'", "'rect'"],
    ['zoom', 'number (model)', '1'],
    ['maxZoom', 'number', '4'],
    ['ariaLabel', 'string', "'Encuadre de la imagen'"],
    ['ready()', 'signal: ya se puede recortar', '—'],
    ['area()', 'signal: { x, y, width, height } en la imagen original', '—'],
    ['crop({ width?, type?, quality? })', 'Promise<Blob>', '—'],
    ['(loadError)', 'output: la imagen no se pudo leer', '—'],
  ];
}
