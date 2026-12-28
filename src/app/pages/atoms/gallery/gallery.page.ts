import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { GalleryComponent } from '../../../../components/atoms/gallery/gallery.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { SAMPLE_PHOTOS } from '../../../shared/sample-photos';

@Component({
  selector: 'app-gallery-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    GalleryComponent,
    PageHeaderComponent,
  ],
  templateUrl: './gallery.page.html',
})
export class GalleryPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly photos = SAMPLE_PHOTOS;

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'max', label: 'Resumida' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { GalleryComponent, GalleryImage } from '@highstacklabs2026/ui/gallery';`;

  readonly basicCode = `<ui-gallery [images]="fotos" />

fotos: GalleryImage[] = [
  { src: '/fachada.jpg', thumb: '/fachada-400.jpg', alt: 'Fachada del local', caption: 'Sucursal Centro' },
];`;

  readonly maxCode = `<ui-gallery [images]="fotos" [columns]="4" [max]="4" ratio="4 / 3" />`;

  protected readonly apiRows: ApiRow[] = [
    ['images', 'GalleryImage[]: { src, alt, thumb?, caption? } (requerido)', '—'],
    ['columns', '2 | 3 | 4 | 5, según el ancho disponible', '3'],
    ['ratio', 'string (proporción CSS)', `'1'`],
    ['max', 'number: cuántas se ven; 0 es todas', '0'],
    ['ariaLabel', 'string', `'Galería'`],
  ];
}
