import { Component, computed, input, output } from '@angular/core';
import { Toast } from './toast.types';
import { CONTROL_FOCUS, SEGMENT_KEY } from '../../shared/field-styles';
import { NoticeIconComponent } from '../../shared/notice-icon.component';
import {
  NOTICE_PLAIN,
  NOTICE_PLAIN_FLOAT,
  NOTICE_SOFT,
  NOTICE_SOFT_FLOAT,
  NOTICE_SOFT_KEY,
  NOTICE_TONE,
} from '../../shared/notice-styles';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';

/** Tarjeta individual de toast. La entrada y la salida las anima ToasterComponent. */
@Component({
  selector: 'ui-toast',
  imports: [IconComponent, NoticeIconComponent],
  templateUrl: './toast.component.html',
})
export class ToastComponent {
  protected readonly iconClose = iconClose;

  readonly toast = input.required<Toast>();
  readonly close = output<void>();

  protected readonly plain = computed(() => this.toast().variant === 'plain');

  protected readonly cardClasses = computed(() => {
    const base =
      'flex w-[23.75rem] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-[18px] py-2.5 pr-2.5 pl-3.5 text-sm';
    const finish = this.plain()
      ? `${NOTICE_PLAIN} ${NOTICE_PLAIN_FLOAT}`
      : `${NOTICE_SOFT} ${NOTICE_SOFT_FLOAT}`;
    return `${base} ${NOTICE_TONE[this.toast().type]} ${finish}`;
  });

  protected readonly iconClasses = computed(
    () => `notice-animate size-6 shrink-0 ${this.plain() ? 'text-[var(--tone)]' : ''}`,
  );

  protected readonly messageClasses = computed(
    () => `text-[13px] ${this.plain() ? 'text-[var(--color-muted-foreground)]' : 'opacity-85'}`,
  );

  protected readonly actionClasses = computed(
    () =>
      `h-8 shrink-0 cursor-pointer rounded-[10px] px-3 text-xs font-medium ${CONTROL_FOCUS} ${this.plain() ? SEGMENT_KEY : NOTICE_SOFT_KEY}`,
  );

  protected readonly closeClasses = computed(
    () =>
      `flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)] ${CONTROL_FOCUS} ${this.plain() ? 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]' : ''}`,
  );

  protected runAction() {
    this.toast().action?.handler();
    this.close.emit();
  }
}
