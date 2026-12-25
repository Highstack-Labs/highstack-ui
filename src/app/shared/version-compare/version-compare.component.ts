import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';

/**
 * Selector temporal para comparar el rediseño con el sitio original.
 *
 * "Anterior" muestra encima, en un iframe, la compilación de `dev` que vive en
 * `public/anterior/` (ignorada por git). Solo existe en desarrollo: ver shell.html.
 * Al terminar la comparación se puede borrar esta carpeta y su uso en el shell.
 */
@Component({
  selector: 'app-version-compare',
  imports: [SegmentedComponent],
  template: `
    @if (previousUrl(); as url) {
      <iframe
        #frame
        title="Versión anterior del sitio"
        class="fixed inset-0 z-50 size-full border-0 bg-white"
        [src]="url"
      ></iframe>
    }
    <div
      role="group"
      aria-label="Versión del sitio"
      class="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-[10px] shadow-[0_4px_12px_-6px_rgb(16_16_20/0.18)]"
    >
      <ui-segmented
        size="sm"
        [options]="versions"
        [value]="previousUrl() ? 'previous' : 'new'"
        (valueChange)="$event === 'new' ? showNew() : showPrevious()"
      />
    </div>
  `,
})
export class VersionCompareComponent {
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');

  protected readonly versions = [
    { value: 'new', label: 'Nueva' },
    { value: 'previous', label: 'Anterior' },
  ];
  protected readonly previousUrl = signal<SafeResourceUrl | null>(null);

  /** Abre la versión anterior en la misma página que se está viendo. */
  protected showPrevious() {
    if (this.previousUrl()) return;
    const path = this.router.url.split(/[?#]/)[0];
    this.previousUrl.set(
      this.sanitizer.bypassSecurityTrustResourceUrl(`/anterior/index.html#${path}`),
    );
  }

  /** Vuelve al rediseño en la página donde quedó la versión anterior. */
  protected showNew() {
    const path = this.frame()?.nativeElement.contentWindow?.location.hash.slice(1);
    this.previousUrl.set(null);
    if (path) this.router.navigateByUrl(path);
  }
}
