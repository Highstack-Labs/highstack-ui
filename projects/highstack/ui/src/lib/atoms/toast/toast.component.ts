import { Component, computed, input, output } from '@angular/core';
import { Toast } from './toast.types';
import { CONTROL_FOCUS, SEGMENT_KEY } from '../../shared/field-styles';
import { NoticeIconComponent } from '../../shared/notice-icon.component';
import {
  NOTICE_PLAIN,
  NOTICE_SOFT,
  NOTICE_SOFT_KEY,
  NOTICE_TONE,
} from '../../shared/notice-styles';
import { FLOAT_SHADOW } from '../../shared/panel-styles';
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
  protected readonly small = computed(() => this.toast().size === 'sm');

  protected readonly cardClasses = computed(() => {
    const size = this.small()
      ? 'w-[18rem] gap-2 rounded-[14px] py-1.5 pr-1.5 pl-2.5 text-xs'
      : 'w-[23.75rem] gap-3 rounded-[18px] py-2.5 pr-2.5 pl-3.5 text-sm';
    const base = `flex max-w-[calc(100vw-2rem)] items-center ${size}`;
    const finish = this.plain()
      ? `${NOTICE_PLAIN} ${FLOAT_SHADOW}`
      : `${NOTICE_SOFT} ${FLOAT_SHADOW}`;
    return `${base} ${NOTICE_TONE[this.toast().type]} ${finish}`;
  });

  protected readonly iconClasses = computed(
    () =>
      `notice-animate ${this.small() ? 'size-5' : 'size-6'} shrink-0 ${this.plain() ? 'text-[var(--tone)]' : ''}`,
  );

  protected readonly messageClasses = computed(
    () =>
      `${this.small() ? '' : 'text-[13px]'} ${this.plain() ? 'text-[var(--color-muted-foreground)]' : 'opacity-85'}`,
  );

  protected readonly actionClasses = computed(
    () =>
      `${this.small() ? 'h-6 rounded-lg px-2' : 'h-8 rounded-[10px] px-3'} shrink-0 cursor-pointer text-xs font-medium ${CONTROL_FOCUS} ${this.plain() ? SEGMENT_KEY : NOTICE_SOFT_KEY}`,
  );

  protected readonly closeClasses = computed(
    () =>
      `flex ${this.small() ? 'size-6' : 'size-7'} shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)] ${CONTROL_FOCUS} ${this.plain() ? 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]' : ''}`,
  );

  protected runAction() {
    this.toast().action?.handler();
    this.close.emit();
  }
}
