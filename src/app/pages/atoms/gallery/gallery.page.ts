import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import {
  GalleryComponent,
  GalleryImage,
} from '../../../../components/atoms/gallery/gallery.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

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
  /** Paisajes de ejemplo dibujados aquí mismo, para no depender de fotos externas. */
  protected readonly photos: GalleryImage[] = [
    ['Amanecer en la costa', '#ffd9a0', '#f08a5d', '#6a2c70'],
    ['Montañas con niebla', '#dfe9f3', '#8fb0c9', '#2b4c66'],
    ['Bosque al mediodía', '#e6f4d7', '#7fb069', '#1f4d36'],
    ['Desierto al atardecer', '#ffe3c2', '#e39a5c', '#8a3f2b'],
    ['Noche junto al lago', '#3c3f73', '#22264f', '#0d1026'],
    ['Campo de lavanda', '#efe3ff', '#a78bdb', '#4b3a7c'],
  ].map(([caption, sky, hill, front]) => ({
    alt: caption,
    caption,
    src: `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900"><rect width="1200" height="900" fill="${sky}"/><circle cx="820" cy="300" r="90" fill="#fff" opacity=".65"/><path d="M0 560 300 330 560 560 820 380 1200 600V900H0Z" fill="${hill}"/><path d="M0 700Q300 600 620 700T1200 680V900H0Z" fill="${front}"/></svg>`,
    )}`,
  }));

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'max', label: 'Resumida' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { GalleryComponent, GalleryImage } from '@highstacklabs2026/ui';`;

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
