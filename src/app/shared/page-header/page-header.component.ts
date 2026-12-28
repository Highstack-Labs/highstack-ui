import { Component, computed, input } from '@angular/core';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { NAV } from '../../shell/nav';

/** Título y descripción de cada página de la documentación. */
@Component({
  selector: 'app-page-header',
  imports: [BadgeComponent],
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  readonly section = input.required<string>();
  readonly subtitle = input<string>('');

  protected readonly isNew = computed(() =>
    NAV.some((group) => group.items.some((item) => item.isNew && item.label === this.section())),
  );
}
