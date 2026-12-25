import { Component, input } from '@angular/core';

/** Título y descripción de cada página de la documentación. */
@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  readonly section = input.required<string>();
  readonly subtitle = input<string>('');
}
