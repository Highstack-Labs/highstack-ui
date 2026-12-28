import { Component, DestroyRef, inject, input, model, signal } from '@angular/core';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { ChatComponent, ChatMessage } from '../../../components/atoms/chat/chat.component';
import {
  DrawerComponent,
  DrawerContentComponent,
  DrawerDescriptionComponent,
  DrawerHeaderComponent,
  DrawerTitleComponent,
} from '../../../components/atoms/drawer/drawer.component';
import { CUSTOMERS, DemoSize } from './demo-data';

const NAME = 'Asistente';

/** Lo que sabe responder. Las respuestas salen de los datos de la demo, no de un modelo. */
const ANSWERS: readonly { question: string; match: RegExp; answer: () => string }[] = [
  {
    question: '¿Quién paga más?',
    match: /paga|mejor|más|mayor/i,
    answer: () => {
      const top = [...CUSTOMERS].sort((a, b) => b.amount - a.amount).slice(0, 3);
      return `${top[0].company} es tu cliente más grande, con $${top[0].amount} al mes. Le siguen ${top[1].company} ($${top[1].amount}) y ${top[2].company} ($${top[2].amount}).`;
    },
  },
  {
    question: '¿Quiénes están en prueba?',
    match: /prueba/i,
    answer: () => {
      const trials = CUSTOMERS.filter((c) => c.status === 'prueba');
      return `Hay ${trials.length} clientes en prueba: ${trials.map((c) => c.company).join(' y ')}. Ninguno paga todavía.`;
    },
  },
  {
    question: '¿Quién está en pausa?',
    match: /paus/i,
    answer: () => {
      const paused = CUSTOMERS.filter((c) => c.status === 'pausado');
      const total = paused.reduce((sum, c) => sum + c.amount, 0);
      return `${paused.map((c) => c.company).join(' y ')}. Si vuelven los dos, sumas $${total} al mes.`;
    },
  },
];

/** Asistente: un panel con preguntas sobre los datos de la app. */
@Component({
  selector: 'app-demo-assistant',
  imports: [
    ButtonComponent,
    ChatComponent,
    DrawerComponent,
    DrawerContentComponent,
    DrawerDescriptionComponent,
    DrawerHeaderComponent,
    DrawerTitleComponent,
  ],
  template: `
    <ui-drawer [(open)]="open">
      <ui-drawer-header>
        <ui-drawer-title>Asistente</ui-drawer-title>
        <ui-drawer-description>Pregunta por tus clientes. Es una simulación.</ui-drawer-description>
      </ui-drawer-header>
      <ui-drawer-content class="flex flex-col gap-3">
        <ui-chat
          class="flex-1"
          ariaLabel="Conversación con el asistente"
          placeholder="Pregunta algo"
          [size]="size()"
          [messages]="messages()"
          [typing]="typing() ? '${NAME}' : ''"
          [busy]="typing()"
          (send)="ask($event)"
          (stop)="stop()"
        />
        <div class="flex flex-wrap gap-2" role="group" aria-label="Preguntas sugeridas">
          @for (question of questions; track question) {
            <ui-button size="xs" variant="outline" [disabled]="typing()" (click)="ask(question)">{{
              question
            }}</ui-button>
          }
        </div>
      </ui-drawer-content>
    </ui-drawer>
  `,
})
export class DemoAssistantComponent {
  readonly size = input<DemoSize>('md');
  readonly open = model(false);

  protected readonly questions = ANSWERS.map((a) => a.question);
  protected readonly typing = signal(false);
  protected readonly messages = signal<readonly ChatMessage[]>([
    { id: 'hola', author: NAME, text: '¿Qué quieres saber de tus clientes?', at: now() },
  ]);
  private timer?: ReturnType<typeof setTimeout>;
  private next = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected ask(text: string) {
    this.push({ text, mine: true });
    this.typing.set(true);
    this.timer = setTimeout(() => {
      this.typing.set(false);
      const found = ANSWERS.find((a) => a.match.test(text));
      this.push({
        author: NAME,
        text:
          found?.answer() ??
          'En esta demo solo sé de quién paga más, quién está en prueba y quién está en pausa.',
      });
    }, 1100);
  }

  protected stop() {
    clearTimeout(this.timer);
    this.typing.set(false);
  }

  private push(message: Pick<ChatMessage, 'author' | 'text' | 'mine'>) {
    this.messages.update((list) => [...list, { ...message, id: `a${this.next++}`, at: now() }]);
  }
}

function now(): string {
  return new Date().toISOString();
}
