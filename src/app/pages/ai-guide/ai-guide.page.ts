import {
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { AlertComponent } from '../../../components/atoms/alert/alert.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { ComboboxComponent } from '../../../components/atoms/combobox/combobox.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { parseMarkdown } from '../../shared/markdown/markdown';
import { MarkdownComponent } from '../../shared/markdown/markdown.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PageNavService } from '../../shared/page-nav.service';

/** La guía se lee aquí con formato; el mismo archivo .md se descarga o se copia tal cual. */
@Component({
  selector: 'app-ai-guide-page',
  imports: [
    AlertComponent,
    ButtonComponent,
    ComboboxComponent,
    IconComponent,
    MarkdownComponent,
    PageHeaderComponent,
  ],
  templateUrl: './ai-guide.page.html',
})
export class AiGuidePage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly pageNav = inject(PageNavService);

  protected readonly source = signal('');
  protected readonly failed = signal(false);
  protected readonly copied = signal(false);
  protected readonly fileName = 'AI-USAGE-GUIDE.md';

  protected readonly blocks = computed(() => parseMarkdown(this.source()));
  private readonly headings = computed(() => this.blocks().filter((b) => b.type === 'heading'));

  /** Los componentes son los títulos de tercer nivel. */
  protected readonly components = computed(() =>
    this.headings()
      .filter((h) => h.level === 3)
      .map((h) => ({ value: h.id, label: h.plain })),
  );
  protected readonly target = signal('');

  constructor() {
    fetch(this.fileName)
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((text) => this.show(text))
      .catch(() => this.failed.set(true));
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  private show(text: string) {
    if (this.destroyRef.destroyed) return;
    this.source.set(text);
    const sections = this.headings()
      .filter((h) => h.level === 2)
      // «0. Reglas de oro (léelas antes…)» → «Reglas de oro»: el menú es angosto.
      .map((h) => ({ id: h.id, label: h.plain.replace(/^\d+\.\s*|\s*\(.*$/g, '') }));
    afterNextRender(() => this.pageNav.startSpy(sections), { injector: this.injector });
  }

  protected goTo(id: string) {
    if (id) this.pageNav.scrollTo(id);
  }

  protected download() {
    const link = document.createElement('a');
    link.href = this.fileName;
    link.download = this.fileName;
    link.click();
  }

  protected copyAll() {
    navigator.clipboard.writeText(this.source()).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
