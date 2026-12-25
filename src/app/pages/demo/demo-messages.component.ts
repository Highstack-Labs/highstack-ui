import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CardComponent, CardContentComponent } from '../../../components/atoms/card/card.component';
import { ChatComponent, ChatMessage } from '../../../components/atoms/chat/chat.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import { iconAttach } from '../../../components/atoms/icon/icons';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { CUSTOMERS, DemoSize } from './demo-data';

/** Mensajes: una conversación por cliente. Las respuestas son simuladas. */
@Component({
  selector: 'app-demo-messages',
  imports: [
    AvatarComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    ChatComponent,
    IconComponent,
  ],
  template: `
    <ui-card>
      <ui-card-content
        class="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[13rem_minmax(0,1fr)]"
      >
        <div
          role="group"
          aria-label="Conversaciones"
          class="flex gap-1 max-md:flex-wrap md:flex-col"
        >
          @for (person of people; track person.name) {
            <button
              type="button"
              class="hs-focus flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--color-accent)]"
              [class.bg-[var(--color-accent)]]="current() === person.name"
              [attr.aria-pressed]="current() === person.name"
              (click)="current.set(person.name)"
            >
              <ui-avatar [size]="size() === 'sm' ? 'xs' : 'sm'" [name]="person.name" />
              <span class="min-w-0">
                <span class="block truncate text-sm font-medium">{{ person.name }}</span>
                <span class="block truncate text-xs text-[var(--color-muted-foreground)]">{{
                  person.company
                }}</span>
              </span>
            </button>
          }
        </div>
        <!-- Una conversación nueva para cada cliente: así no hereda el borrador ni la posición. -->
        @for (name of [current()]; track name) {
          <ui-chat
            class="h-96"
            [size]="size()"
            [ariaLabel]="'Conversación con ' + name"
            [messages]="messages()"
            [typing]="typing() === name ? name : ''"
            (send)="send($event)"
          >
            <ui-button
              slot="actions"
              variant="ghost"
              aria-label="Adjuntar un archivo"
              [size]="size() === 'sm' ? 'icon-sm' : 'icon'"
              (click)="attach()"
            >
              <ui-icon [icon]="iconAttach" />
            </ui-button>
          </ui-chat>
        }
      </ui-card-content>
    </ui-card>
  `,
})
export class DemoMessagesComponent {
  readonly size = input<DemoSize>('md');

  private readonly toast = inject(ToastService);
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  protected readonly iconAttach = iconAttach;

  protected readonly people = CUSTOMERS.slice(0, 4);
  protected readonly current = signal(this.people[0].name);
  protected readonly typing = signal('');

  private readonly all = signal<Readonly<Record<string, readonly ChatMessage[]>>>(
    Object.fromEntries(
      this.people.map(({ name }, i) => [
        name,
        [
          message(name, `Hola, soy ${name.split(' ')[0]}. ¿Me ayudas con mi plan?`, 1500 + i),
          { ...message(name, 'Claro, dime qué necesitas.', 1490 + i), mine: true, status: 'read' },
          message(name, 'Quiero sumar a dos personas de mi equipo.', 12 + i),
        ],
      ]),
    ),
  );
  protected readonly messages = computed(() => this.all()[this.current()]);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected send(text: string) {
    const name = this.current();
    this.push(name, { ...message(name, text), mine: true, status: 'sent' });
    this.after(800, () => this.typing.set(name));
    this.after(2400, () => {
      this.typing.set('');
      this.push(name, message(name, '¡Gracias! Lo reviso y te digo.'));
    });
  }

  protected attach() {
    this.toast.info('Aquí elegirías un archivo.', { variant: 'plain', size: this.size() });
  }

  private push(name: string, added: ChatMessage) {
    this.all.update((all) => ({ ...all, [name]: [...all[name], added] }));
  }

  private after(ms: number, run: () => void) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }
}

let seq = 0;
function message(author: string, text: string, minutesAgo = 0): ChatMessage {
  return {
    id: String(++seq),
    author,
    text,
    at: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
  };
}
