import { Component, computed, input, model, output, signal, viewChild } from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_DIVIDER, PANEL_ITEM_HOVER } from '../../shared/panel-styles';
import { TONE, TONE_SOLID, Tone } from '../../shared/tone-styles';
import { ButtonComponent } from '../button/button.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { IconComponent } from '../icon/icon.component';
import { iconBell, iconClose } from '../icon/icons';
import { PopoverComponent, PopoverTriggerDirective } from '../popover/popover.component';
import { SegmentedComponent } from '../segmented/segmented.component';

export type NotificationColor = 'primary' | 'info' | 'success' | 'warning' | 'destructive';

export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  /** Cuándo llegó, ya escrito: «Hace 5 min». */
  time?: string;
  read?: boolean;
  /** Color del punto mientras no se ha leído. */
  color?: NotificationColor;
}

/**
 * Campana con los avisos de la app: cuántos hay sin leer y la lista al pulsarla. A diferencia de un
 * toast, quedan ahí hasta que se leen.
 *
 * @example
 * ```html
 * <ui-notification-center [(notifications)]="avisos" (select)="abrir($event)" />
 * ```
 * ```ts
 * avisos = signal<NotificationItem[]>([{ id: '1', title: 'Pago recibido', time: 'Hace 5 min' }]);
 * ```
 */
@Component({
  selector: 'ui-notification-center',
  templateUrl: './notification-center.component.html',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    IconComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    SegmentedComponent,
  ],
  host: { class: 'inline-block' },
})
export class NotificationCenterComponent {
  /** Los avisos, del más nuevo al más viejo. Leerlos o quitarlos actualiza la lista. */
  readonly notifications = model<readonly NotificationItem[]>([]);
  readonly title = input<string>('Notificaciones');
  readonly emptyTitle = input<string>('Estás al día');
  readonly emptyDescription = input<string>('Aquí verás lo que pase en tu cuenta.');

  /** Se pulsó un aviso; ya queda como leído. */
  readonly select = output<NotificationItem>();

  protected readonly iconBell = iconBell;
  protected readonly iconClose = iconClose;
  private readonly popover = viewChild.required(PopoverComponent);

  protected readonly view = signal('all');
  protected readonly views = [
    { value: 'all', label: 'Todas' },
    { value: 'unread', label: 'Sin leer' },
  ];

  protected readonly unread = computed(() => this.notifications().filter((n) => !n.read).length);
  protected readonly badge = computed(() => (this.unread() > 9 ? '9+' : String(this.unread())));
  protected readonly triggerLabel = computed(() =>
    this.unread() ? `${this.title()}, ${this.unread()} sin leer` : this.title(),
  );
  protected readonly shown = computed(() =>
    this.view() === 'unread' ? this.notifications().filter((n) => !n.read) : this.notifications(),
  );

  protected open(item: NotificationItem) {
    this.notifications.update((list) =>
      list.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
    );
    this.popover().close();
    this.select.emit({ ...item, read: true });
  }

  protected dismiss(item: NotificationItem) {
    this.notifications.update((list) => list.filter((n) => n.id !== item.id));
  }

  protected readAll() {
    this.notifications.update((list) => list.map((n) => ({ ...n, read: true })));
  }

  protected readonly rowClasses = `group/row relative flex items-start gap-1 rounded-[10px] ${PANEL_ITEM_HOVER}`;
  protected readonly openClasses = `flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 rounded-[10px] px-2.5 py-2.5 text-left ${CONTROL_FOCUS}`;
  protected readonly dismissClasses = `mt-2 mr-1.5 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--color-muted-foreground)] opacity-0 transition-opacity group-hover/row:opacity-100 hover:text-[var(--color-foreground)] focus-visible:opacity-100 pointer-coarse:opacity-100 ${CONTROL_FOCUS}`;
  protected readonly headerClasses = `-mx-4 border-b-[length:var(--hairline,1px)] px-4 pb-3 ${PANEL_DIVIDER}`;
  protected dotClasses(item: NotificationItem) {
    const tone: Tone = item.color ?? 'primary';
    return `mt-1.5 size-2 shrink-0 rounded-full ${item.read ? 'invisible' : `${TONE[tone]} ${TONE_SOLID}`}`;
  }
}
