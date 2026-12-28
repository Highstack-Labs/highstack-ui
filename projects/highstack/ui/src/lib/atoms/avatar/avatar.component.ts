import {
  Component,
  computed,
  contentChildren,
  effect,
  input,
  signal,
} from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { iconUser } from '../icon/icons';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'square';
export type AvatarStatus = 'online' | 'offline' | 'away' | 'busy';

const SIZE_BOX: Record<AvatarSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
};
const STATUS_DOT: Record<AvatarSize, string> = {
  xs: 'size-1.5',
  sm: 'size-2',
  md: 'size-2.5',
  lg: 'size-3',
  xl: 'size-3.5',
};
const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: 'bg-[oklch(0.68_0.16_155)]',
  offline: 'bg-[oklch(0.72_0.02_286)]',
  away: 'bg-[oklch(0.8_0.16_78)]',
  busy: 'bg-[var(--color-destructive)]',
};

/** Avatar: imagen con fallback a iniciales, tamaños, forma e indicador de estado. */
@Component({
  selector: 'ui-avatar',
  imports: [IconComponent],
  templateUrl: './avatar.component.html',
  host: { '[class]': 'hostClasses()' },
})
export class AvatarComponent {
  protected readonly iconUser = iconUser;

  readonly src = input<string>('');
  readonly name = input<string>('');
  readonly alt = input<string>('');
  readonly size = input<AvatarSize>('md');
  readonly shape = input<AvatarShape>('circle');
  readonly status = input<AvatarStatus | null>(null);

  /** Lo controla ui-avatar-group para ocultar los que exceden `max`. */
  readonly hidden = signal(false);

  protected readonly imgError = signal(false);
  protected readonly showImage = computed(() => !!this.src() && !this.imgError());

  protected readonly initials = computed(() => {
    const n = this.name().trim();
    if (!n) return '';
    const parts = n.split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
    return (first + last).toUpperCase();
  });

  protected readonly statusDotClasses = computed(() => {
    const s = this.status();
    if (!s) return '';
    return [
      'absolute bottom-0 right-0 rounded-full ring-2 ring-[var(--surface,var(--color-background))]',
      STATUS_DOT[this.size()],
      STATUS_COLOR[s],
    ].join(' ');
  });

  protected readonly innerClasses = computed(() => {
    const base =
      'inline-flex items-center justify-center size-full overflow-hidden select-none font-medium bg-[color-mix(in_oklab,var(--color-background),oklch(0.55_0.07_286)_11%)] text-[color-mix(in_oklab,var(--color-muted-foreground),var(--color-foreground)_30%)] shadow-[inset_0_0_0_var(--hairline,1px)_color-mix(in_oklab,var(--color-foreground)_12%,transparent)]';
    const shape = this.shape() === 'square' ? 'rounded-[var(--radius)]' : 'rounded-full';
    return [base, shape].join(' ');
  });

  protected readonly hostClasses = computed(() => {
    // `hidden` no puede convivir con `inline-flex`: en el CSS generado ganaría esta última.
    const base = `relative shrink-0 ${this.hidden() ? 'hidden' : 'inline-flex'}`;
    const shape = this.shape() === 'square' ? 'rounded-[var(--radius)]' : 'rounded-full';
    // shape en el host también, para que el ring del apilado siga la forma
    return [base, SIZE_BOX[this.size()], shape].join(' ');
  });

  protected onImgError() {
    this.imgError.set(true);
  }
}

/** Grupo de avatares apilados, con "+N" cuando se supera `max`. */
@Component({
  selector: 'ui-avatar-group',
  template: `
    <ng-content />
    @if (overflow() > 0) {
      <span
        [class]="moreClasses()"
        aria-hidden="true"
      >+{{ overflow() }}</span>
    }
  `,
  host: { '[class]': 'hostClasses()' },
})
export class AvatarGroupComponent {
  readonly max = input<number | null>(null);
  readonly size = input<AvatarSize>('md');

  private readonly avatars = contentChildren(AvatarComponent);

  protected readonly overflow = computed(() => {
    const m = this.max();
    const n = this.avatars().length;
    return m != null && n > m ? n - m : 0;
  });

  /** En `xs` se montan menos, o el de al lado taparía las iniciales. */
  protected readonly hostClasses = computed(
    () =>
      `flex items-center [&>ui-avatar]:ring-2 [&>ui-avatar]:ring-[var(--surface,var(--color-background))] ${
        this.size() === 'xs'
          ? '[&>ui-avatar:not(:first-child)]:-ml-0.5'
          : '[&>ui-avatar:not(:first-child)]:-ml-1.5'
      }`,
  );

  protected readonly moreClasses = computed(() =>
    [
      'relative inline-flex items-center justify-center shrink-0 rounded-full font-medium',
      this.size() === 'xs' ? '-ml-0.5' : '-ml-1.5',
      'ring-2 ring-[var(--surface,var(--color-background))] bg-[color-mix(in_oklab,var(--color-background),oklch(0.55_0.07_286)_11%)] text-[color-mix(in_oklab,var(--color-muted-foreground),var(--color-foreground)_30%)]',
      SIZE_BOX[this.size()],
    ].join(' '),
  );

  constructor() {
    effect(() => {
      const m = this.max();
      this.avatars().forEach((a, i) => a.hidden.set(m != null && i >= m));
    });
  }
}
