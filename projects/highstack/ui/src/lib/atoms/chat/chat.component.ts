import {
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CONTROL_FOCUS, FIELD_EDGE, FIELD_NO_ZOOM, FIELD_WELL } from '../../shared/field-styles';
import { PANEL_ROUND_KEY, PANEL_SURFACE } from '../../shared/panel-styles';
import { TONE, TONE_SOLID } from '../../shared/tone-styles';
import { AvatarComponent } from '../avatar/avatar.component';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconArrowDown, iconSend, iconStop } from '../icon/icons';
import { ChatMessage, chatRows } from './chat';

export type { ChatMessage, ChatStatus } from './chat';
export type ChatSize = 'sm' | 'md';

/** A menos de esto del final, la conversación sigue bajando sola (px). */
const NEAR = 48;

const STATUS = { sending: 'Enviando…', sent: 'Enviado', read: 'Leído', error: 'No se envió' };

/**
 * Una conversación: los mensajes y la caja para escribir. Baja sola con lo nuevo, salvo que se esté
 * leyendo más arriba; ahí avisa cuántos llegaron.
 *
 * No guarda nada: `(send)` entrega el texto y tu app agrega el mensaje a la lista. Ocupa el alto que
 * le des.
 *
 * @example
 * ```html
 * <ui-chat class="h-96" [messages]="mensajes()" [typing]="escribe()" (send)="enviar($event)" />
 * ```
 * ```ts
 * mensajes = signal<ChatMessage[]>([
 *   { id: '1', author: 'Ana Ruiz', text: '¡Hola!', at: '2026-08-14T09:30' },
 * ]);
 * ```
 */
@Component({
  selector: 'ui-chat',
  templateUrl: './chat.component.html',
  imports: [AvatarComponent, ButtonComponent, IconComponent, NgTemplateOutlet],
  host: { class: 'relative flex min-h-0 min-w-0 flex-col' },
})
export class ChatComponent {
  readonly messages = input<readonly ChatMessage[]>([]);
  /** Quién está escribiendo; vacío, nadie. */
  readonly typing = input<string>('');
  /** Lo que se está escribiendo, por si quieres guardarlo como borrador. */
  readonly draft = model<string>('');
  /** La IA está respondiendo: el botón de enviar pasa a detenerla. */
  readonly busy = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo se lee: sin caja para escribir. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly size = input<ChatSize>('md');
  readonly placeholder = input<string>('Escribe un mensaje');
  readonly emptyMessage = input<string>('Aún no hay mensajes.');
  /** Qué conversación es, para el lector de pantalla. */
  readonly ariaLabel = input<string>('Conversación');
  readonly locale = input<string>('es-MX');

  /** El texto, sin espacios sobrantes. La caja ya quedó vacía. */
  readonly send = output<string>();
  /** Se pidió reintentar un mensaje con `status: 'error'`. */
  readonly retry = output<ChatMessage>();
  /** Se pidió detener la respuesta, con `busy`. */
  readonly stop = output<void>();

  protected readonly iconArrowDown = iconArrowDown;
  protected readonly iconSend = iconSend;
  protected readonly iconStop = iconStop;
  protected readonly status = STATUS;

  protected readonly messageTemplate = contentChild(TemplateRef);
  private readonly listRef = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly contentRef = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly boxRef = viewChild<ElementRef<HTMLTextAreaElement>>('box');

  protected readonly rows = computed(() => chatRows(this.messages(), this.locale()));
  /** El último propio dice cómo va; los anteriores ya se dan por entregados. */
  protected readonly lastMine = computed(
    () =>
      this.messages()
        .filter((m) => m.mine)
        .at(-1)?.id,
  );
  protected readonly canSend = computed(() => !!this.draft().trim() && !this.disabled());

  /** ¿Se está viendo el final? Entonces lo nuevo baja la lista. */
  private readonly following = signal(true);
  private seen = 0;
  protected readonly unseen = signal(0);
  protected readonly unseenLabel = computed(() =>
    this.unseen() === 1 ? '1 mensaje nuevo' : `${this.unseen()} mensajes nuevos`,
  );

  /** La conversación que ya estaba no se anima; los mensajes que llegan después, sí. */
  protected settled = false;

  constructor() {
    afterNextRender(() => (this.settled = true));
    afterRenderEffect(() => {
      const messages = this.messages();
      this.typing();
      untracked(() => {
        const added = messages.length - this.seen;
        this.seen = messages.length;
        // Lo que uno manda siempre se ve, aunque estuviera leyendo más arriba.
        if (this.following() || (added > 0 && messages.at(-1)?.mine)) this.toEnd();
        else if (added > 0) this.unseen.update((n) => n + added);
      });
    });
    afterRenderEffect(() => {
      this.draft();
      this.grow();
    });

    // Una imagen que carga o una respuesta que crece alargan la lista sin un mensaje nuevo. También
    // avisa cuando el chat aparece (en una pestaña, por ejemplo): antes de eso no hay qué medir.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver !== 'function') return;
      const resize = new ResizeObserver(() => {
        this.grow();
        if (this.following()) this.toEnd();
      });
      resize.observe(this.contentRef().nativeElement);
      resize.observe(this.listRef().nativeElement);
      destroyRef.onDestroy(() => resize.disconnect());
    });
  }

  protected toEnd() {
    const list = this.listRef().nativeElement;
    list.scrollTop = list.scrollHeight;
    this.following.set(true);
    this.unseen.set(0);
  }

  protected onScroll() {
    const list = this.listRef().nativeElement;
    this.following.set(list.scrollHeight - list.clientHeight - list.scrollTop < NEAR);
    if (this.following()) this.unseen.set(0);
  }

  // --- Escribir ---

  protected onKeydown(event: KeyboardEvent) {
    // `isComposing`: en japonés o chino, ese Enter confirma la palabra. En un teléfono no hay
    // Mayús + Enter, así que ahí Enter es una línea nueva y se envía con el botón.
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) return;
    event.preventDefault();
    this.submit();
  }

  protected submit() {
    if (!this.canSend() || this.busy()) return;
    const text = this.draft().trim();
    this.draft.set('');
    this.send.emit(text);
    this.focus();
  }

  /** Lleva el foco a la caja. */
  focus() {
    this.boxRef()?.nativeElement.focus();
  }

  /** La caja crece con el texto, hasta su alto máximo. */
  private grow() {
    const box = this.boxRef()?.nativeElement;
    if (!box?.offsetWidth) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }

  // --- Clases ---

  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly listClasses = `ui-scroll h-full overflow-y-auto overscroll-contain rounded-[10px] ${CONTROL_FOCUS}`;
  protected readonly jumpClasses = `absolute bottom-2 left-1/2 h-8 -translate-x-1/2 gap-1.5 px-3 text-xs font-medium ${PANEL_ROUND_KEY}`;
  protected readonly retryClasses = `ml-1 cursor-pointer rounded font-medium underline underline-offset-2 ${CONTROL_FOCUS}`;

  protected bubbleClasses(mine: boolean, first: boolean, last: boolean): string {
    const size = this.small()
      ? 'rounded-xl px-2.5 py-1.5 text-xs'
      : 'rounded-[14px] px-3.5 py-2 text-sm';
    // Las esquinas del lado del autor se cierran dentro de una racha: se lee como un solo bloque.
    const corners = mine
      ? `${first ? '' : 'rounded-tr-[5px]'} ${last ? '' : 'rounded-br-[5px]'}`
      : `${first ? '' : 'rounded-tl-[5px]'} ${last ? '' : 'rounded-bl-[5px]'}`;
    const paint = mine ? `${TONE.primary} ${TONE_SOLID}` : PANEL_SURFACE;
    return `w-fit max-w-full whitespace-pre-wrap [overflow-wrap:anywhere] ${size} ${corners} ${paint}`;
  }

  protected readonly composerClasses = computed(
    () =>
      `mt-3 flex items-end gap-1 transition-[border-color] ${this.small() ? 'rounded-xl p-1' : 'rounded-[14px] p-1.5'} ${FIELD_WELL} ${FIELD_EDGE} focus-within:border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_45%)] ${this.disabled() ? 'opacity-50' : ''}`,
  );
  protected readonly boxClasses = computed(
    () =>
      `ui-scroll max-h-32 min-w-0 flex-1 resize-none border-0 bg-transparent text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted-foreground)] disabled:cursor-not-allowed ${FIELD_NO_ZOOM} ${this.small() ? 'px-2 py-2 text-xs leading-4' : 'px-2.5 py-2 text-sm leading-5'}`,
  );
}
