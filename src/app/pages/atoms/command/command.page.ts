import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import {
  CommandComponent,
  CommandItem,
} from '../../../../components/atoms/command/command.component';
import { ToastService } from '../../../../components/atoms/toast/toast.service';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { IconComponent, IconName } from '../../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-command-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    CommandComponent,
    DemoBlockComponent,
    IconComponent,
    PageHeaderComponent,
  ],
  templateUrl: './command.page.html',
})
export class CommandPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);
  private readonly toast = inject(ToastService);

  protected readonly basicOpen = signal(false);
  protected readonly iconsOpen = signal(false);
  protected readonly items: CommandItem[] = [
    { id: 'new', label: 'Nuevo cliente', group: 'Acciones', shortcut: '⌘ N' },
    { id: 'invite', label: 'Invitar al equipo', group: 'Acciones', keywords: 'agregar persona' },
    {
      id: 'export',
      label: 'Exportar datos',
      description: 'Solo para administradores',
      group: 'Acciones',
      disabled: true,
    },
    { id: 'home', label: 'Panel', group: 'Ir a' },
    { id: 'agenda', label: 'Agenda', group: 'Ir a', keywords: 'citas calendario' },
    { id: 'messages', label: 'Mensajes', group: 'Ir a' },
  ];
  protected readonly icons: Record<string, IconName> = {
    new: 'plus',
    invite: 'team',
    export: 'download',
    home: 'chart',
    agenda: 'calendar',
    messages: 'message',
  };

  protected show(item: CommandItem) {
    this.toast.info(item.label, { variant: 'plain' });
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Con íconos' },
    { id: 'keyboard', label: 'Teclado' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { CommandComponent, CommandItem } from '@highstacklabs2026/ui/command';

comandos: CommandItem[] = [
  { id: 'nuevo', label: 'Nuevo cliente', group: 'Acciones', shortcut: '⌘ N' },
  { id: 'agenda', label: 'Agenda', group: 'Ir a', keywords: 'citas calendario' },
];

ejecutar(comando: CommandItem) {
  if (comando.id === 'nuevo') this.crearCliente();
  else this.router.navigateByUrl('/' + comando.id);
}`;

  readonly basicCode = `<ui-command [items]="comandos" (run)="ejecutar($event)" />

<!-- También se puede abrir desde un botón -->
<ui-button variant="outline" (click)="abierto.set(true)">Abrir comandos</ui-button>
<ui-command [items]="comandos" [(open)]="abierto" (run)="ejecutar($event)" />`;

  readonly iconsCode = `<ui-command [items]="comandos" (run)="ejecutar($event)">
  <ng-template let-item><mi-icono [name]="item.id" /></ng-template>
</ui-command>`;

  protected readonly keyRows: ApiRow[] = [
    ['⌘K / Ctrl+K', 'Abre y cierra el buscador desde cualquier parte'],
    ['↓ / ↑', 'Pasa al comando siguiente o anterior'],
    ['Enter', 'Ejecuta el resaltado; al escribir, es la primera coincidencia'],
    ['Inicio / Fin', 'Primer y último comando'],
    ['Escape', 'Cierra y devuelve el foco a donde estaba'],
  ];

  protected readonly apiRows: ApiRow[] = [
    ['items', 'CommandItem[]', '[]'],
    ['open', 'boolean (model)', 'false'],
    ['hotkey', 'boolean', 'true'],
    ['placeholder', 'string', "'Busca o escribe un comando…'"],
    ['emptyMessage', 'string', '—'],
    ['(run)', 'CommandItem', '—'],
    ['CommandItem', 'id, label, group?, description?, shortcut?, keywords?, disabled?', '—'],
    ['<ng-template let-item>', 'ícono de cada comando', '—'],
  ];
}
