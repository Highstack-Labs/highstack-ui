import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import {
  CardComponent,
  CardContentComponent,
} from '../../../../components/atoms/card/card.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-scroll-page',
  imports: [
    ApiTableComponent,
    AvatarComponent,
    CardComponent,
    CardContentComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
  ],
  templateUrl: './scroll.page.html',
})
export class ScrollPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  private readonly sections: PageSection[] = [
    { id: 'uso', label: 'En toda tu app' },
    { id: 'vertical', label: 'En un recuadro' },
    { id: 'horizontal', label: 'Horizontal' },
    { id: 'color', label: 'Otro color y grosor' },
    { id: 'api', label: 'Variables' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly names = [
    'Ana Ruiz',
    'Luis Mora',
    'Sara Gil',
    'Iván Peña',
    'Marta León',
    'Pablo Soto',
    'Elena Vidal',
    'Diego Rey',
    'Nora Campos',
    'Hugo Prado',
    'Lucía Bravo',
    'Tomás Vega',
  ];
  protected readonly months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

  protected readonly appCode = `<body class="ui-scroll">
  <app-root></app-root>
</body>`;

  protected readonly verticalCode = `<div class="ui-scroll h-56 overflow-y-auto" tabindex="0" role="region" aria-label="Clientes">
  ...
</div>`;

  protected readonly horizontalCode = `<div class="ui-scroll flex gap-3 overflow-x-auto pb-3" tabindex="0" role="region" aria-label="Meses">
  ...
</div>`;

  protected readonly colorCode = `<div
  class="ui-scroll h-40 overflow-y-auto"
  style="--scroll-ink: #ff94c2; --scroll-size: 14px"
>
  ...
</div>`;

  protected readonly apiRows: ApiRow[] = [
    ['--scroll-ink', 'Color del que sale la barra', '--color-foreground'],
    ['--scroll-size', 'Ancho del carril; la barra es más fina', '11px'],
  ];
}
