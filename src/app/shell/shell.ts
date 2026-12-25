import {
  Component,
  ElementRef,
  computed,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import {
  BreadcrumbComponent,
  BreadcrumbItemComponent,
} from '../../components/atoms/breadcrumb/breadcrumb.component';
import { BadgeComponent } from '../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../components/atoms/button/button.component';
import { CommandComponent, CommandItem } from '../../components/atoms/command/command.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownTriggerDirective,
} from '../../components/atoms/dropdown/dropdown.component';
import { InputComponent } from '../../components/atoms/input/input.component';
import { TooltipDirective } from '../../components/atoms/tooltip/tooltip.directive';
import { BrandComponent } from '../shared/brand/brand.component';
import { BrandLockupComponent } from '../shared/brand/product-mark.component';
import { IconComponent, IconName } from '../shared/icon/icon.component';
import { PageNavService } from '../shared/page-nav.service';
import { ThemeScopeDirective } from '../shared/theme-scope.directive';
import { ThemeId, ThemeService } from '../shared/theme.service';
import { VersionCompareComponent } from '../shared/version-compare/version-compare.component';
import { NAV, filterNav } from './nav';

/** Recuerda entre visitas si el contenido va centrado o a todo el ancho. */
const WIDE_KEY = 'hs-content-wide';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    BadgeComponent,
    BrandComponent,
    BrandLockupComponent,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    ButtonComponent,
    CommandComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownTriggerDirective,
    IconComponent,
    InputComponent,
    ThemeScopeDirective,
    TooltipDirective,
    VersionCompareComponent,
  ],
  templateUrl: './shell.html',
  host: {
    '(document:keydown.escape)': 'menuOpen.set(false)',
    '(document:keydown./)': 'focusSearch($event)',
  },
})
export class Shell {
  private readonly router = inject(Router);
  protected readonly pageNav = inject(PageNavService);
  protected readonly theme = inject(ThemeService);

  private readonly search = viewChild.required('search', { read: ElementRef<HTMLElement> });
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  protected readonly version = '1.8.0';
  /** Comparador con el sitio original: solo en desarrollo. */
  protected readonly canCompare = isDevMode();

  protected readonly menuOpen = signal(false);
  protected readonly query = signal('');
  protected readonly wide = signal(localStorage.getItem(WIDE_KEY) === 'true');
  protected readonly groups = computed(() => filterNav(NAV, this.query()));

  private readonly url = signal(this.router.url);
  private readonly pages = NAV.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.label, groupRoute: g.items[0].route })),
  );
  private readonly index = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    return this.pages.findIndex((p) => p.route === path);
  });
  protected readonly page = computed(() => this.pages[this.index()]);
  protected readonly previous = computed(() => this.pages[this.index() - 1]);
  protected readonly next = computed(() =>
    this.index() < 0 ? undefined : this.pages[this.index() + 1],
  );

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        this.url.set(e.urlAfterRedirects);
        this.menuOpen.set(false);
        this.content().nativeElement.scrollTop = 0;
      });
  }

  // --- Buscador de comandos ---

  protected readonly commandOpen = signal(false);
  protected readonly hotkeyLabel = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K';
  protected readonly commands = computed<CommandItem[]>(() => [
    ...this.pages.map(({ route, label, group }) => ({ id: route, label, group })),
    {
      id: 'dark',
      label: this.theme.isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
      group: 'Apariencia',
    },
    ...this.theme.themes.map(({ id, label }) => ({
      id: `theme:${id}`,
      label: `Tema ${label}`,
      group: 'Apariencia',
      keywords: 'color',
    })),
  ]);

  protected commandIcon({ id }: CommandItem): IconName {
    if (id === 'dark') return this.theme.isDark() ? 'sun' : 'moon';
    if (id.startsWith('theme:')) return 'layers';
    return this.pages.find((page) => page.route === id)?.icon ?? 'arrow';
  }

  protected runCommand(id: string) {
    if (id === 'dark') this.theme.toggleDark();
    else if (id.startsWith('theme:')) this.theme.setTheme(id.slice('theme:'.length) as ThemeId);
    else this.go(id);
  }

  protected toggleWide() {
    this.wide.update((wide) => !wide);
    localStorage.setItem(WIDE_KEY, String(this.wide()));
  }

  protected go(route: string) {
    this.router.navigateByUrl(route);
  }

  /** "/" enfoca el buscador, salvo que se esté escribiendo en otro campo. */
  protected focusSearch(event: Event) {
    const target = event.target as HTMLElement;
    if (target.closest?.('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    this.search().nativeElement.querySelector('input')?.focus();
  }
}
