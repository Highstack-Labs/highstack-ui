import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { SeparatorComponent } from '../../../components/atoms/separator/separator.component';
import { FLOAT_SHADOW, PANEL_SURFACE } from '../../../components/shared/panel-styles';
import { IconComponent } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../shared/page-nav.service';
import { CHECKLIST, HEIGHTS, MOTION, RADII, SPACES, TYPE } from './design-rules';

/** Las reglas que mantienen coherente una pantalla hecha con el kit. */
@Component({
  selector: 'app-design-rules-page',
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    IconComponent,
    InputComponent,
    NgTemplateOutlet,
    PageHeaderComponent,
    RouterLink,
    SeparatorComponent,
  ],
  templateUrl: './design-rules.page.html',
})
export class DesignRulesPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly spaces = SPACES;
  protected readonly type = TYPE;
  protected readonly radii = RADII;
  protected readonly heights = HEIGHTS;
  protected readonly motion = MOTION;
  /** Cambia con cada pulsación: al volver a crearse, las muestras se animan otra vez. */
  protected readonly takes = signal([0]);
  protected readonly checklist = CHECKLIST;

  protected readonly resting = `rounded-[14px] ${PANEL_SURFACE}`;
  protected readonly floating = `rounded-xl ${PANEL_SURFACE} ${FLOAT_SHADOW}`;

  protected readonly principles = [
    {
      title: 'Quita antes de agregar',
      text: 'Si algo no ayuda a leer o a decidir, sobra: líneas, cajas, iconos y colores incluidos.',
    },
    {
      title: 'El espacio ordena',
      text: 'Lo que va junto está cerca, y lo que no, lejos. Una línea o una caja son el segundo recurso.',
    },
    {
      title: 'Una sola cosa manda',
      text: 'Cada pantalla tiene un título, un botón principal y un dato que se ve primero.',
    },
  ];

  protected readonly colors = [
    {
      name: 'Fondo y texto',
      swatches: [
        'bg-[var(--color-background)]',
        'bg-[var(--color-muted)]',
        'bg-[var(--color-muted-foreground)]',
        'bg-[var(--color-foreground)]',
      ],
      text: 'Casi toda la pantalla. Dos tonos de texto bastan: el normal y el atenuado.',
    },
    {
      name: 'Color del tema',
      swatches: ['bg-[var(--color-primary)]'],
      text: 'Solo la acción principal, lo elegido y el avance.',
    },
    {
      name: 'Estados',
      swatches: [
        'bg-[oklch(0.55_0.13_158)]',
        'bg-[oklch(0.8_0.16_78)]',
        'bg-[oklch(0.55_0.2_27)]',
        'bg-[oklch(0.55_0.19_264)]',
      ],
      text: 'Verde, ámbar, rojo y azul dicen cómo va algo, siempre con una palabra al lado.',
    },
  ];

  // --- Secciones para el scroll-spy (mismo orden que en la plantilla) ---
  private readonly sections: PageSection[] = [
    { id: 'principios', label: 'Principios' },
    { id: 'espacios', label: 'Espacios' },
    { id: 'margenes', label: 'Márgenes' },
    { id: 'letra', label: 'Letra' },
    { id: 'bordes', label: 'Bordes y tamaños' },
    { id: 'color', label: 'Color' },
    { id: 'sombras', label: 'Sombras' },
    { id: 'movimiento', label: 'Movimiento' },
    { id: 'composicion', label: 'Composición' },
    { id: 'revision', label: 'Antes de terminar' },
  ];

  protected replay() {
    this.takes.update(([take]) => [take + 1]);
  }

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
}
