import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { NoticeIconComponent } from '../../shared/notice-icon.component';
import {
  NOTICE_PLAIN,
  NOTICE_PLAIN_REST,
  NOTICE_SOFT,
  NOTICE_SOFT_REST,
  NOTICE_TONE,
} from '../../shared/notice-styles';
import { TONE_SOLID } from '../../shared/tone-styles';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';

export type AlertType = 'info' | 'success' | 'warning' | 'error';
/**
 * `soft`: teñida del color del tipo. `plain`: clara, solo el ícono lleva color.
 * `solid`: relleno pleno.
 */
export type AlertVariant = 'soft' | 'plain' | 'solid';
export type AlertSize = 'sm' | 'md';

const FINISH: Record<AlertVariant, string> = {
  soft: `${NOTICE_SOFT} ${NOTICE_SOFT_REST}`,
  plain: `${NOTICE_PLAIN} ${NOTICE_PLAIN_REST}`,
  solid: TONE_SOLID,
};

/**
 * Mensaje contextual con color e ícono según el tipo. El cuerpo se proyecta;
 * `title` opcional en negrita. Cerrable con el output (close).
 */
@Component({
  selector: 'ui-alert',
  imports: [IconComponent, NoticeIconComponent],
  templateUrl: './alert.component.html',
  host: { role: 'alert', '[class]': 'hostClasses()' },
})
export class AlertComponent {
  protected readonly iconClose = iconClose;

  readonly type = input<AlertType>('info');
  readonly variant = input<AlertVariant>('soft');
  readonly size = input<AlertSize>('md');
  readonly title = input<string>('');
  readonly closable = input(false, { transform: booleanAttribute });

  readonly close = output<void>();

  protected readonly plain = computed(() => this.variant() === 'plain');
  protected readonly small = computed(() => this.size() === 'sm');

  protected readonly hostClasses = computed(
    () =>
      `flex items-start ${this.small() ? 'gap-2 rounded-[14px] py-1.5 pr-2 pl-2.5 text-xs' : 'gap-3 rounded-[18px] py-3 pr-3 pl-3.5 text-sm'} ${NOTICE_TONE[this.type()]} ${FINISH[this.variant()]}`,
  );

  protected readonly bodyClasses = computed(() => {
    if (!this.title()) return '';
    return this.plain() ? 'mt-0.5 text-[var(--color-muted-foreground)]' : 'mt-0.5 opacity-85';
  });

  protected readonly closeClasses = computed(
    () =>
      `flex ${this.small() ? 'size-5' : 'size-6'} shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)] ${CONTROL_FOCUS} ${this.plain() ? 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]' : ''}`,
  );
}
