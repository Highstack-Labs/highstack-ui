import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import {
  SpinnerComponent,
  SkeletonComponent,
  ProgressComponent,
  ProgressRingComponent,
  LoadingOverlayComponent,
  SpinnerVariant,
} from '../../../../components/atoms/loading/loading.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import { InputComponent } from '../../../../components/atoms/input/input.component';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';

@Component({
  selector: 'app-loading-page',
  imports: [
    ApiTableComponent,
    PageHeaderComponent,
    SpinnerComponent,
    SkeletonComponent,
    ProgressComponent,
    ProgressRingComponent,
    LoadingOverlayComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    InputComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './loading.page.html',
})
export class LoadingPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  readonly progress = signal(60);
  protected readonly saving = signal(false);
  protected readonly spinners: SpinnerVariant[] = ['ring', 'dots', 'bars', 'pulse', 'blocks'];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'spinner', label: 'Spinner' },
    { id: 'spinner-variants', label: 'Tipos de spinner' },
    { id: 'skeleton', label: 'Skeleton' },
    { id: 'shimmer', label: 'Skeleton con brillo' },
    { id: 'progress', label: 'Barra de progreso' },
    { id: 'ring', label: 'Progreso circular' },
    { id: 'overlay', label: 'Velo de carga' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  /** Simula un guardado de dos segundos para ver el velo. */
  protected save() {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 2000);
  }

  step(d: number) {
    this.progress.update((v) => Math.max(0, Math.min(100, v + d)));
  }

  readonly importExample = `import {
  SpinnerComponent,
  SkeletonComponent,
  ProgressComponent,
  ProgressRingComponent,
  LoadingOverlayComponent,
} from '@highstacklabs2026/ui';`;

  readonly spinnerCode = `<ui-spinner size="sm" />
<ui-spinner size="md" />
<ui-spinner size="lg" />

<!-- Hereda el color del contexto -->
<ui-button>
  <ui-spinner size="sm" /> Cargando…
</ui-button>`;

  readonly skeletonCode = `<!-- Línea de texto -->
<ui-skeleton width="60%" />

<!-- Avatar circular -->
<ui-skeleton width="2.5rem" height="2.5rem" [circle]="true" />

<!-- Tarjeta -->
<ui-skeleton height="8rem" />`;

  readonly progressCode = `<ui-progress [value]="60" />
<ui-progress [value]="60" size="sm" />
<ui-progress [indeterminate]="true" />`;

  readonly variantsCode = `<ui-spinner variant="ring" />
<ui-spinner variant="dots" />
<ui-spinner variant="bars" />
<ui-spinner variant="pulse" />
<ui-spinner variant="blocks" />`;

  readonly shimmerCode = `<ui-skeleton effect="shimmer" height="7rem" />
<ui-skeleton effect="shimmer" width="70%" />`;

  readonly ringCode = `<ui-progress-ring [value]="60" />
<ui-progress-ring [value]="60" size="lg" />

<!-- Contenido propio en el centro -->
<ui-progress-ring [value]="60">3/5</ui-progress-ring>`;

  readonly overlayCode = `<ui-loading-overlay [active]="guardando()" label="Guardando…">
  <ui-card>…</ui-card>
</ui-loading-overlay>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-spinner · size', "'sm' | 'md' | 'lg'", "'md'"],
    ['ui-spinner · variant', "'ring' | 'dots' | 'bars' | 'pulse' | 'blocks'", "'ring'"],
    ['ui-skeleton · width / height', 'string (CSS)', '100% / 1rem'],
    ['ui-skeleton · circle', 'boolean', 'false'],
    ['ui-skeleton · effect', "'pulse' | 'shimmer'", "'pulse'"],
    ['ui-progress · value', 'number (0-100)', '0'],
    ['ui-progress · indeterminate', 'boolean', 'false'],
    ['ui-progress · size', "'sm' | 'md' | 'lg'", "'md'"],
    ['ui-progress-ring · value', 'number (0-100)', '0'],
    ['ui-progress-ring · size', "'sm' | 'md' | 'lg'", "'md'"],
    ['ui-progress-ring · showValue', 'boolean', 'true'],
    ['ui-loading-overlay · active', 'boolean', 'false'],
    ['ui-loading-overlay · label', 'string', '—'],
    ['ui-loading-overlay · variant', 'igual que ui-spinner', "'ring'"],
  ];
}
