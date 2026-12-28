import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import {
  BreadcrumbComponent,
  BreadcrumbItemComponent,
} from '../../../components/atoms/breadcrumb/breadcrumb.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { ButtonGroupComponent } from '../../../components/atoms/button-group/button-group.component';
import { CommandComponent, CommandItem } from '../../../components/atoms/command/command.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import { DialogService } from '../../../components/atoms/dialog/dialog.service';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import {
  IconData,
  iconAgent,
  iconBell,
  iconCalendar,
  iconChart,
  iconChevronDown,
  iconFolder,
  iconKanban,
  iconMaximize,
  iconMessage,
  iconMinimize,
  iconPalette,
  iconPlus,
  iconRefresh,
  iconSearch,
  iconSettings,
  iconShield,
  iconTeam,
  iconUser,
} from '../../../components/atoms/icon/icons';
import { ProgressComponent } from '../../../components/atoms/loading/loading.component';
import {
  NavbarComponent,
  NavbarItemComponent,
} from '../../../components/atoms/navbar/navbar.component';
import {
  NotificationCenterComponent,
  NotificationItem,
} from '../../../components/atoms/notification-center/notification-center.component';
import {
  SegmentedComponent,
  SegmentedOption,
} from '../../../components/atoms/segmented/segmented.component';
import {
  SidebarComponent,
  SidebarGroupComponent,
  SidebarItemComponent,
} from '../../../components/atoms/sidebar/sidebar.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { TooltipDirective } from '../../../components/atoms/tooltip/tooltip.directive';
import { TourComponent, TourStep } from '../../../components/atoms/tour/tour.component';
import { BrandComponent } from '../../shared/brand/brand.component';
import { ProductMarkComponent, Product } from '../../shared/brand/product-mark.component';
import { DemoAgendaComponent } from './demo-agenda.component';
import { DemoAssistantComponent } from './demo-assistant.component';
import { DemoCustomersComponent } from './demo-customers.component';
import { CUSTOMERS, DemoSize, PRODUCTS } from './demo-data';
import { DemoDocumentsComponent } from './demo-documents.component';
import { DemoFeedbackComponent } from './demo-feedback.component';
import { DemoMessagesComponent } from './demo-messages.component';
import { DemoOverviewComponent } from './demo-overview.component';
import { DemoSalesComponent } from './demo-sales.component';
import { DemoSettingsComponent } from './demo-settings.component';

interface Section {
  id: string;
  label: string;
  icon: IconData;
  /** Qué se hace ahí, en una línea. */
  about?: string;
}

/** Secciones de la app, por grupo del menú. */
const WORK: readonly Section[] = [
  { id: 'resumen', label: 'Resumen', icon: iconChart, about: 'Así va tu negocio.' },
  { id: 'clientes', label: 'Clientes', icon: iconTeam, about: 'Quién te compra y cuánto paga.' },
  {
    id: 'ventas',
    label: 'Ventas',
    icon: iconKanban,
    about: 'Lo que está por cerrarse, etapa por etapa.',
  },
  {
    id: 'mensajes',
    label: 'Mensajes',
    icon: iconMessage,
    about: 'Lo que te escriben tus clientes.',
  },
  {
    id: 'agenda',
    label: 'Agenda',
    icon: iconCalendar,
    about: 'Presiona un hueco libre para agendar.',
  },
];
const COMPANY: readonly Section[] = [
  {
    id: 'documentos',
    label: 'Documentos',
    icon: iconFolder,
    about: 'Contratos, notas y fotos del equipo.',
  },
];
/** Pestañas de Ajustes, que en el menú van dentro de su entrada. */
const SETTINGS: readonly Section[] = [
  { id: 'perfil', label: 'Perfil', icon: iconUser },
  { id: 'avisos', label: 'Avisos', icon: iconBell },
  { id: 'marca', label: 'Marca', icon: iconPalette },
  { id: 'seguridad', label: 'Seguridad', icon: iconShield },
];

/** Una app de ejemplo hecha solo con la librería: usa todos sus componentes, trabajando juntos. */
@Component({
  selector: 'app-demo-page',
  imports: [
    AvatarComponent,
    BrandComponent,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    ButtonComponent,
    ButtonGroupComponent,
    CommandComponent,
    DemoAgendaComponent,
    DemoAssistantComponent,
    DemoCustomersComponent,
    DemoDocumentsComponent,
    DemoMessagesComponent,
    DemoOverviewComponent,
    DemoSalesComponent,
    DemoSettingsComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownSeparatorComponent,
    DropdownTriggerDirective,
    IconComponent,
    NavbarComponent,
    NavbarItemComponent,
    NotificationCenterComponent,
    ProductMarkComponent,
    ProgressComponent,
    RouterLink,
    SegmentedComponent,
    SidebarComponent,
    SidebarGroupComponent,
    SidebarItemComponent,
    TooltipDirective,
    TourComponent,
  ],
  templateUrl: './demo.page.html',
})
export class DemoPage {
  private readonly dialog = inject(DialogService);
  private readonly toast = inject(ToastService);

  /** Los iconos que usa la plantilla: `ui-icon` recibe la constante, no su nombre. */
  protected readonly icons = {
    assistant: iconAgent,
    expand: iconChevronDown,
    maximize: iconMaximize,
    minimize: iconMinimize,
    plus: iconPlus,
    refresh: iconRefresh,
    search: iconSearch,
    settings: iconSettings,
  };
  protected readonly products = PRODUCTS;
  protected readonly product = signal<Product>('CRM');
  // --- Tamaño de los componentes ---
  protected readonly sizes: SegmentedOption[] = [
    { value: 'md', label: 'Normal' },
    { value: 'sm', label: 'Pequeño' },
  ];
  protected readonly size = signal<DemoSize>('md');
  /** Las piezas sin `size` (tarjetas, indicadores) se compactan desde aquí. */
  protected readonly compact =
    '[&_ui-card]:gap-3 [&_ui-card]:py-4 [&_ui-card-header]:px-4 [&_ui-card-content]:px-4 [&_ui-card-footer]:px-4 [&_ui-card-title]:text-sm [&_ui-card-description]:text-xs [&_ui-stat]:p-4';

  // --- Navegación ---
  protected readonly work = WORK;
  protected readonly company = COMPANY;
  protected readonly settings = SETTINGS;
  protected readonly section = signal('resumen');
  protected readonly settingsTab = signal('perfil');
  protected readonly sectionLabel = computed(
    () => [...WORK, ...COMPANY].find((s) => s.id === this.section())?.label ?? 'Ajustes',
  );
  /** El menú en el móvil, donde es un panel. */
  protected readonly menuOpen = signal(false);
  /** Dentro del sitio empieza contraído: al lado ya está el menú de la documentación. */
  protected readonly collapsed = signal(window.innerWidth < 1700);

  protected openSettings(tab = 'perfil') {
    this.settingsTab.set(tab);
    this.section.set('ajustes');
  }

  protected readonly about = computed(
    () =>
      [...WORK, ...COMPANY].find((s) => s.id === this.section())?.about ??
      'Tu cuenta, tu marca y tu equipo.',
  );
  protected readonly greeting = greet(new Date().getHours());
  /** La app ocupa toda la pantalla, sin el sitio alrededor. */
  protected readonly fullscreen = signal(false);
  protected toggleFullscreen() {
    this.fullscreen.update((on) => !on);
    // Sin el sitio alrededor hay ancho para el menú completo.
    this.collapsed.set(window.innerWidth < (this.fullscreen() ? 1200 : 1700));
  }

  /** Donde lo principal es sumar un cliente; en el resto, ese botón estorba. */
  protected readonly selling = computed(() =>
    ['resumen', 'clientes', 'ventas'].includes(this.section()),
  );

  protected readonly asking = signal(false);
  protected readonly creating = signal(false);
  protected readonly scheduling = signal(false);
  protected readonly refreshing = signal(false);

  protected readonly notifications = signal<readonly NotificationItem[]>([
    { id: '1', title: 'Café Nube aceptó la propuesta', time: 'Hace 5 min', color: 'success' },
    { id: '2', title: 'Resumen de llamadas listo', time: 'Hace 1 h', color: 'info' },
    { id: '3', title: 'Tu respaldo terminó', time: 'Ayer', read: true },
  ]);

  // --- Buscador ---
  protected readonly searching = signal(false);
  /** El icono de cada orden sale de sus datos; el resto son clientes. */
  private readonly commandIcons: Record<string, IconData> = {
    nuevo: iconPlus,
    actualizar: iconRefresh,
    ajustes: iconSettings,
    asistente: iconAgent,
    ...Object.fromEntries([...WORK, ...COMPANY].map(({ id, icon }) => [id, icon])),
  };
  protected iconFor(id: string): IconData {
    return this.commandIcons[id] ?? iconUser;
  }
  protected readonly commands: CommandItem[] = [
    { id: 'nuevo', label: 'Nuevo cliente', group: 'Acciones', keywords: 'crear agregar' },
    { id: 'asistente', label: 'Preguntar al asistente', group: 'Acciones', keywords: 'ia ayuda' },
    { id: 'actualizar', label: 'Actualizar los números', group: 'Acciones' },
    { id: 'resumen', label: 'Resumen', group: 'Ir a' },
    { id: 'clientes', label: 'Clientes', group: 'Ir a' },
    { id: 'ventas', label: 'Ventas', group: 'Ir a', keywords: 'tablero negocios' },
    { id: 'mensajes', label: 'Mensajes', group: 'Ir a', keywords: 'chat conversación' },
    { id: 'agenda', label: 'Agenda', group: 'Ir a', keywords: 'citas calendario' },
    { id: 'documentos', label: 'Documentos', group: 'Ir a', keywords: 'archivos fotos notas' },
    { id: 'ajustes', label: 'Ajustes', group: 'Ir a', keywords: 'perfil plan avisos' },
    ...CUSTOMERS.map((c) => ({
      id: `cliente:${c.name}`,
      label: c.name,
      description: c.company,
      group: 'Clientes',
    })),
  ];

  protected runCommand(id: string) {
    if (id === 'nuevo') this.newCustomer();
    else if (id === 'actualizar') this.refresh();
    else if (id === 'asistente') this.asking.set(true);
    else if (id.startsWith('cliente:')) this.say(`Abriendo la ficha de ${id.slice(8)}`);
    else this.section.set(id);
  }

  // --- Recorrido ---
  protected readonly touring = signal(false);
  protected readonly tour: readonly TourStep[] = [
    {
      title: 'Te damos la bienvenida',
      text: 'Un recorrido corto por la app. Puedes salir cuando quieras.',
      before: () => this.section.set('resumen'),
    },
    {
      // En el móvil el menú es un panel: ahí se resalta el botón que lo abre.
      target: '[data-tour="menu"], ui-navbar [aria-label="Abrir menú"]',
      side: 'right',
      title: 'Todo está en el menú',
      text: 'Clientes, ventas, mensajes, agenda y documentos.',
    },
    {
      target: '[data-tour="buscar"]',
      title: 'O búscalo',
      text: 'Encuentra un cliente o una acción por su nombre.',
    },
    {
      target: '[data-tour="crear"]',
      title: 'Empieza por un cliente',
      text: 'Desde aquí también creas citas y mensajes.',
    },
    {
      target: '[data-tour="etapas"]',
      title: 'Ordena tus ventas a tu manera',
      text: 'Cambia el orden de las etapas y el tablero te sigue.',
      before: () => this.section.set('ventas'),
    },
  ];

  protected newCustomer() {
    this.section.set('clientes');
    this.creating.set(true);
  }

  protected newAppointment() {
    this.section.set('agenda');
    this.scheduling.set(true);
  }

  protected refresh() {
    this.section.set('resumen');
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 1600);
  }

  protected showNews() {
    this.dialog.alert({
      title: 'Novedades',
      message: 'Ahora puedes guardar documentos y ver tu agenda por semana.',
      confirmText: 'Entendido',
    });
  }

  protected async askFeedback() {
    const stars = await this.dialog.open<number>(DemoFeedbackComponent, {
      title: 'Tu opinión',
      description: 'Nos ayuda a decidir qué mejorar.',
      size: 'sm',
      data: this.size(),
    }).closed;
    if (stars) this.toast.success('¡Gracias! La leemos hoy mismo.', { size: this.size() });
  }

  protected say(message: string) {
    this.toast.info(message, { variant: 'plain', size: this.size() });
  }
}

function greet(hour: number): string {
  if (hour < 12) return 'Buenos días, Sara';
  return hour < 19 ? 'Buenas tardes, Sara' : 'Buenas noches, Sara';
}
