import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { ChatComponent, ChatMessage } from '../../../../components/atoms/chat/chat.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconAttach } from '../../../../components/atoms/icon/icons';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-chat-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    ChatComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    IconComponent,
    PageHeaderComponent,
  ],
  templateUrl: './chat.page.html',
})
export class ChatPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly iconAttach = iconAttach;

  /** Una hora de hoy, para que la conversación siempre parezca reciente. */
  private at(minutesAgo: number) {
    return new Date(Date.now() - minutesAgo * 60_000).toISOString();
  }
  private seq = 0;
  private mine(text: string, status?: ChatMessage['status']): ChatMessage {
    return { id: `m${++this.seq}`, text, at: this.at(0), mine: true, status };
  }

  protected readonly typing = signal('');
  protected readonly messages = signal<readonly ChatMessage[]>([
    { id: 'a', author: 'Ana Ruiz', text: '¡Hola! Ya vi la propuesta.', at: this.at(1450) },
    { id: 'b', author: 'Ana Ruiz', text: '¿Podemos empezar el lunes?', at: this.at(1449) },
    {
      id: 'c',
      text: 'Claro, te mando el contrato hoy.',
      at: this.at(9),
      mine: true,
      status: 'read',
    },
    {
      id: 'd',
      text: 'Va con los dos cambios que pediste.',
      at: this.at(8),
      mine: true,
      status: 'error',
    },
  ]);

  protected send(text: string) {
    const message = this.mine(text, 'sending');
    this.messages.update((list) => [...list, message]);
    this.deliver(message.id);
  }
  protected resend(message: ChatMessage) {
    this.mark(message.id, 'sending');
    this.deliver(message.id);
  }
  private mark(id: string, status: ChatMessage['status']) {
    this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, status } : m)));
  }
  /** Simula el envío y una respuesta. */
  private deliver(id: string) {
    setTimeout(() => {
      this.mark(id, 'read');
      this.typing.set('Ana Ruiz');
    }, 700);
    setTimeout(() => {
      this.typing.set('');
      this.messages.update((list) => [
        ...list,
        { id: `r${id}`, author: 'Ana Ruiz', text: 'Perfecto, gracias.', at: this.at(0) },
      ]);
    }, 2400);
  }

  // --- IA ---
  protected readonly answers = signal<readonly ChatMessage[]>([]);
  protected readonly answering = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  /** Escribe la respuesta palabra por palabra. */
  protected ask(text: string) {
    const answer: ChatMessage = {
      id: `ia${++this.seq}`,
      author: 'Highstack AI',
      text: '',
      at: this.at(0),
    };
    this.answers.update((list) => [...list, this.mine(text), answer]);
    this.answering.set(true);
    const words =
      'Es una respuesta de ejemplo: este sitio no tiene una IA conectada. Aparece poco a poco para que veas cómo la conversación baja sola, y puedes detenerla cuando quieras.'.split(
        ' ',
      );
    this.timer = setInterval(() => {
      answer.text = `${answer.text} ${words.shift()}`.trim();
      this.answers.update((list) => [...list.slice(0, -1), { ...answer }]);
      if (!words.length) this.stopAnswer();
    }, 90);
    this.destroyRef.onDestroy(() => clearInterval(this.timer));
  }
  protected stopAnswer() {
    clearInterval(this.timer);
    this.answering.set(false);
  }

  protected readonly history: ChatMessage[] = [
    { id: '1', author: 'Luis Mora', text: '¿A qué hora abren mañana?', at: '2026-08-14T09:30' },
    {
      id: '2',
      text: 'A las 9. ¿Te aparto un lugar?',
      at: '2026-08-14T09:32',
      mine: true,
      status: 'read',
    },
    { id: '3', author: 'Luis Mora', text: 'Sí, por favor.', at: '2026-08-14T09:33' },
  ];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'ai', label: 'Con una IA' },
    { id: 'small', label: 'Pequeño y solo lectura' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { ChatComponent, ChatMessage } from '@highstacklabs2026/ui/chat';`;

  readonly basicCode = `<!-- El chat ocupa el alto que le des -->
<ui-chat class="h-96" [messages]="mensajes()" [typing]="escribe()" (send)="enviar($event)" (retry)="reintentar($event)" />

mensajes = signal<ChatMessage[]>([
  { id: '1', author: 'Ana Ruiz', text: '¡Hola!', at: '2026-08-14T09:30' },
]);

enviar(text: string) {
  this.mensajes.update((lista) => [
    ...lista,
    { id: crypto.randomUUID(), text, at: new Date().toISOString(), mine: true, status: 'sending' },
  ]);
}`;

  readonly aiCode = `<!-- Con busy, el botón de enviar pasa a detener la respuesta -->
<ui-chat class="h-80" [messages]="mensajes()" [busy]="respondiendo()" (send)="preguntar($event)" (stop)="detener()">
  <ui-button slot="actions" variant="ghost" size="icon" aria-label="Adjuntar un archivo">
    <ui-icon [icon]="iconAttach" />
  </ui-button>

  <!-- Opcional: pinta tú el texto, por ejemplo con formato -->
  <ng-template let-message>{{ message.text }}</ng-template>
</ui-chat>`;

  readonly smallCode = `<ui-chat class="h-60" size="sm" readonly [messages]="historial" />`;

  protected readonly apiRows: ApiRow[] = [
    ['messages', 'ChatMessage[]: { id, text, at, mine?, author?, avatar?, status? }', '[]'],
    ['typing', 'string: quién está escribiendo', "''"],
    ['draft', 'string (model): lo que se está escribiendo', "''"],
    ['busy', 'boolean: la IA está respondiendo', 'false'],
    ['size', "'sm' | 'md'", "'md'"],
    ['disabled / readonly', 'boolean', 'false'],
    ['placeholder', 'string', "'Escribe un mensaje'"],
    ['emptyMessage', 'string', "'Aún no hay mensajes.'"],
    ['ariaLabel', 'string', "'Conversación'"],
    ['locale', 'string', "'es-MX'"],
    ['[slot=top]', 'lo que va antes del primer mensaje', '—'],
    ['[slot=actions]', 'botones junto a la caja', '—'],
    ['<ng-template let-message>', 'contenido de cada mensaje', 'su texto'],
    ['(send)', 'output con el texto', '—'],
    ['(retry)', "output con el mensaje en 'error'", '—'],
    ['(stop)', 'output, con busy', '—'],
  ];
}
