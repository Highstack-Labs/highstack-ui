import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { ChatComponent, ChatMessage } from '../../../components/atoms/chat/chat.component';
import {
  DataItemComponent,
  DataListComponent,
} from '../../../components/atoms/data-list/data-list.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import { iconAttach } from '../../../components/atoms/icon/icons';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { CUSTOMERS, DemoSize, emailOf } from './demo-data';

/** Mensajes: una conversación por cliente. Las respuestas son simuladas. */
@Component({
  selector: 'app-demo-messages',
  imports: [
    AvatarComponent,
    ButtonComponent,
    ChatComponent,
    DataItemComponent,
    DataListComponent,
    IconComponent,
  ],
  template: `
    <!-- Bandeja de tres paneles: conversaciones, la abierta y quién es. -->
    <div class="@container">
      <div
        class="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[14px] border-[length:var(--hairline,1px)] border-[var(--color-border)] divide-[var(--color-border)] max-md:divide-y-[length:var(--hairline,1px)] md:h-[34rem] md:grid-cols-[15rem_minmax(0,1fr)] md:divide-x-[length:var(--hairline,1px)] @4xl:grid-cols-[15rem_minmax(0,1fr)_16rem]"
      >
        <div
          role="group"
          aria-label="Conversaciones"
          class="ui-scroll space-y-0.5 overflow-y-auto p-2"
        >
          @for (person of people; track person.name) {
            <button
              type="button"
              class="hs-focus flex w-full cursor-pointer items-center gap-2 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--color-accent)]"
              [class.bg-[var(--color-accent)]]="current() === person.name"
              [attr.aria-pressed]="current() === person.name"
              (click)="open(person.name)"
            >
              <ui-avatar [size]="size() === 'sm' ? 'xs' : 'sm'" [name]="person.name" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium">{{ person.name }}</span>
                <span class="block truncate text-xs text-[var(--color-muted-foreground)]">{{
                  lastOf(person.name)
                }}</span>
              </span>
              @if (unread().includes(person.name)) {
                <span class="size-1.5 shrink-0 rounded-full bg-[var(--color-primary)]"
                  ><span class="sr-only">Sin leer</span></span
                >
              }
            </button>
          }
        </div>

        <!-- Una conversación nueva para cada cliente: así no hereda el borrador ni la posición. -->
        @for (name of [current()]; track name) {
          <ui-chat
            class="p-3 max-md:h-96"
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

        @if (customer(); as c) {
          <div class="ui-scroll overflow-y-auto p-4 max-md:hidden @max-4xl:hidden">
            <ui-avatar [name]="c.name" />
            <p class="mt-3 text-sm font-medium">{{ c.name }}</p>
            <p class="text-xs text-[var(--color-muted-foreground)]">{{ c.company }}</p>
            <ui-data-list class="mt-4 block" size="sm" layout="stacked" divided>
              <ui-data-item label="Producto" [value]="'Highstack ' + c.product" />
              <ui-data-item label="Estado" [value]="c.status" />
              <ui-data-item label="Al mes" [value]="'$' + c.amount" />
              <ui-data-item label="Correo" [value]="emailOf(c)" copyable />
            </ui-data-list>
          </div>
        }
      </div>
    </div>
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
  protected readonly customer = computed(() => this.people.find((p) => p.name === this.current()));
  protected readonly emailOf = emailOf;

  /** Conversaciones con algo nuevo; abrirlas las marca como leídas. */
  protected readonly unread = signal<readonly string[]>(this.people.slice(1, 3).map((p) => p.name));
  protected open(name: string) {
    this.current.set(name);
    this.unread.update((names) => names.filter((n) => n !== name));
  }
  protected lastOf(name: string): string {
    return this.all()[name].at(-1)?.text ?? '';
  }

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
