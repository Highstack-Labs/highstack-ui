import { Component, inject } from '@angular/core';
import { ThemeService } from '../theme.service';

/** Logo horizontal de Highstack Labs, en su versión para fondo claro u oscuro. */
@Component({
  selector: 'app-brand',
  template: `
    <img
      [src]="theme.isDark() ? '/hs-logo-dark.svg' : '/hs-logo-light.svg'"
      alt="Highstack Labs"
      width="782"
      height="108"
      class="h-3.5 w-auto select-none"
      draggable="false"
    />
  `,
})
export class BrandComponent {
  protected readonly theme = inject(ThemeService);
}
