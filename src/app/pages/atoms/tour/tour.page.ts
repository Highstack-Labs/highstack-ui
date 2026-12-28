import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import { InputComponent } from '../../../../components/atoms/input/input.component';
import { SwitchComponent } from '../../../../components/atoms/switch/switch.component';
import { TabComponent, TabsComponent } from '../../../../components/atoms/tabs/tabs.component';
import { TourComponent, TourStep } from '../../../../components/atoms/tour/tour.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-tour-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    InputComponent,
    PageHeaderComponent,
    SwitchComponent,
    TabComponent,
    TabsComponent,
    TourComponent,
  ],
  templateUrl: './tour.page.html',
})
export class TourPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly basicOpen = signal(false);
  protected readonly basicSteps: readonly TourStep[] = [
    { title: 'Te damos la bienvenida', text: 'En tres pasos ves lo básico.' },
    {
      target: '[data-tour="buscar"]',
      title: 'Encuentra lo que sea',
      text: 'Busca por nombre, empresa o correo.',
    },
    {
      target: '[data-tour="crear"]',
      title: 'Crea tu primer cliente',
      text: 'Solo hace falta un nombre. Lo demás lo completas después.',
    },
  ];

  protected readonly tabsOpen = signal(false);
  protected readonly tab = signal('perfil');
  protected readonly tabsSteps: readonly TourStep[] = [
    {
      target: '[data-tour="nombre"]',
      title: 'Tu nombre',
      text: 'Así te ve tu equipo.',
      before: () => this.tab.set('perfil'),
    },
    {
      target: '[data-tour="avisos"]',
      title: 'Tus avisos',
      text: 'Esto está en otra pestaña, que se abre sola.',
      side: 'top',
      before: () => this.tab.set('avisos'),
    },
  ];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'preparar', label: 'Preparar la pantalla' },
    { id: 'una-vez', label: 'Solo la primera vez' },
    { id: 'teclado', label: 'Teclado' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { TourComponent, TourStep } from '@highstacklabs2026/ui/tour';`;

  readonly basicCode = `<ui-input data-tour="buscar" placeholder="Buscar clientes" />
<ui-button data-tour="crear">Nuevo cliente</ui-button>

<ui-tour [steps]="pasos" [(open)]="recorrido" />

recorrido = signal(false);
pasos: TourStep[] = [
  { title: 'Te damos la bienvenida', text: 'En tres pasos ves lo básico.' },
  { target: '[data-tour="buscar"]', title: 'Encuentra lo que sea' },
  { target: '[data-tour="crear"]', title: 'Crea tu primer cliente' },
];`;

  readonly beforeCode = `<ui-tour size="sm" [steps]="pasos" [(open)]="recorrido" />

pasos: TourStep[] = [
  {
    target: '[data-tour="avisos"]',
    title: 'Tus avisos',
    side: 'top',
    before: () => this.pestana.set('avisos'), // o () => this.router.navigateByUrl('/avisos')
  },
];`;

  readonly onceCode = `<ui-tour [steps]="pasos" [(open)]="recorrido" (finished)="visto()" (skipped)="visto()" />

recorrido = signal(!localStorage.getItem('recorrido-visto'));
visto() {
  localStorage.setItem('recorrido-visto', '1');
}`;

  protected readonly keyRows: ApiRow[] = [
    ['→ / ←', 'paso siguiente y anterior'],
    ['Tab', 'pasa por los botones de la tarjeta'],
    ['Escape', 'sale del recorrido'],
  ];

  protected readonly apiRows: ApiRow[] = [
    ['steps', 'TourStep[]', 'requerido'],
    ['open', 'boolean (model)', 'false'],
    ['step', 'number: paso actual, desde 0 (model)', '0'],
    ['size', `'sm' | 'md'`, `'md'`],
    ['nextLabel, backLabel, doneLabel', 'string', `'Siguiente', 'Atrás', 'Listo'`],
    ['closeLabel', 'string: nombre del botón de cerrar', `'Saltar el recorrido'`],
    ['(finished)', 'llegó al final', '—'],
    ['(skipped)', 'number: lo cerró en ese paso', '—'],
  ];

  protected readonly stepRows: ApiRow[] = [
    ['title', 'string', 'requerido'],
    ['text', 'string', '—'],
    ['target', 'string: selector CSS de lo que se resalta', 'en el centro'],
    ['side', `'bottom' | 'top' | 'right' | 'left'`, `'bottom'`],
    ['before', 'función, también asíncrona: prepara la pantalla', '—'],
  ];
}
