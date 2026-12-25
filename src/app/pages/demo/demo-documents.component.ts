import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { CopyButtonComponent } from '../../../components/atoms/copy-button/copy-button.component';
import {
  DropdownComponent,
  DropdownContextTriggerDirective,
  DropdownItemComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import { EmptyStateComponent } from '../../../components/atoms/empty-state/empty-state.component';
import { GalleryComponent } from '../../../components/atoms/gallery/gallery.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import {
  IconData,
  iconChart,
  iconDocument,
  iconDownload,
  iconEdit,
  iconFolder,
  iconImage,
  iconLink,
  iconMore,
  iconShare,
  iconTrash,
} from '../../../components/atoms/icon/icons';
import { InputComponent } from '../../../components/atoms/input/input.component';
import {
  ProgressComponent,
  SpinnerComponent,
} from '../../../components/atoms/loading/loading.component';
import {
  ModalComponent,
  ModalContentComponent,
  ModalDescriptionComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleComponent,
} from '../../../components/atoms/modal/modal.component';
import {
  PopoverComponent,
  PopoverTriggerDirective,
} from '../../../components/atoms/popover/popover.component';
import {
  RichTextComponent,
  RichTextViewComponent,
} from '../../../components/atoms/rich-text/rich-text.component';
import { SignatureComponent } from '../../../components/atoms/signature/signature.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import { TagInputComponent } from '../../../components/atoms/tag-input/tag-input.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { TreeComponent, TreeNode } from '../../../components/atoms/tree/tree.component';
import { SAMPLE_PHOTOS } from '../../shared/sample-photos';
import { DemoSize } from './demo-data';

interface DocumentFile {
  id: string;
  name: string;
  folder: string;
  detail: string;
  icon: IconData;
}

/** Documentos: carpetas en árbol, archivos con menú, fotos y una nota con formato. */
@Component({
  selector: 'app-demo-documents',
  imports: [
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CopyButtonComponent,
    DropdownComponent,
    DropdownContextTriggerDirective,
    DropdownItemComponent,
    DropdownSeparatorComponent,
    DropdownTriggerDirective,
    EmptyStateComponent,
    GalleryComponent,
    IconComponent,
    InputComponent,
    ModalComponent,
    ModalContentComponent,
    ModalDescriptionComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    ProgressComponent,
    RichTextComponent,
    RichTextViewComponent,
    SignatureComponent,
    SpinnerComponent,
    SwitchComponent,
    TagInputComponent,
    TreeComponent,
  ],
  templateUrl: './demo-documents.component.html',
})
export class DemoDocumentsComponent {
  readonly size = input<DemoSize>('md');
  private readonly toast = inject(ToastService);

  /** Los iconos que usa la plantilla: `ui-icon` recibe la constante, no su nombre. */
  protected readonly icons = {
    download: iconDownload,
    edit: iconEdit,
    folder: iconFolder,
    link: iconLink,
    more: iconMore,
    share: iconShare,
    trash: iconTrash,
  };

  // --- Carpetas ---
  protected readonly folders: readonly TreeNode[] = [
    {
      id: 'ventas',
      label: 'Ventas',
      icon: iconFolder,
      children: [
        { id: 'contratos', label: 'Contratos', icon: iconFolder },
        { id: 'propuestas', label: 'Propuestas', icon: iconFolder },
      ],
    },
    {
      id: 'marketing',
      label: 'Marketing',
      icon: iconFolder,
      children: [
        { id: 'campanas', label: 'Campañas', icon: iconFolder },
        { id: 'marca', label: 'Marca', icon: iconFolder },
      ],
    },
    { id: 'archivo', label: 'Archivo', icon: iconFolder },
  ];
  protected readonly folder = signal('ventas');
  protected readonly open = signal<readonly string[]>(['ventas', 'marketing']);

  /** La carpeta elegida y las que tiene dentro. */
  private readonly within = computed(() => {
    const node = find(this.folders, this.folder());
    return node ? [node, ...(node.children ?? [])] : [];
  });
  protected readonly folderName = computed(() => this.within()[0]?.label ?? '');

  // --- Archivos ---
  private readonly all = signal<readonly DocumentFile[]>([
    file('Contrato Café Nube.pdf', 'contratos', '240 KB, hoy', iconDocument),
    file('Contrato Clínica Alba.pdf', 'contratos', '198 KB, ayer', iconDocument),
    file('Propuesta Logística Andes.pdf', 'propuestas', '1.2 MB, el lunes', iconDocument),
    file('Precios 2027.xlsx', 'propuestas', '86 KB, el lunes', iconChart),
    file('Lanzamiento de AI.pdf', 'campanas', '3.4 MB, hace 2 semanas', iconDocument),
    file('Logo para fondos oscuros.svg', 'marca', '12 KB, hace un mes', iconImage),
  ]);
  protected readonly files = computed(() => {
    const folders = new Set(this.within().map((node) => node.id));
    return this.all().filter((f) => folders.has(f.folder));
  });

  protected say(message: string) {
    this.toast.info(message, { variant: 'plain', size: this.size() });
  }

  protected remove(removed: DocumentFile) {
    const before = this.all();
    this.all.set(before.filter((f) => f.id !== removed.id));
    this.toast.info(removed.name, {
      size: this.size(),
      title: 'Archivo eliminado',
      action: { label: 'Deshacer', handler: () => this.all.set(before) },
    });
  }

  // --- Firmar ---
  /** El contrato que se está firmando. */
  protected readonly signing = signal<DocumentFile | null>(null);
  protected readonly signature = signal('');
  /** La firma guardada de cada archivo. */
  protected readonly signatures = signal<Readonly<Record<string, string>>>({});
  /** Hay una firma, y no es la que ya estaba guardada. */
  protected readonly canSign = computed(() => {
    const file = this.signing();
    return !!file && !!this.signature() && this.signature() !== this.signatures()[file.id];
  });

  protected openSigning(file: DocumentFile) {
    this.signature.set(this.signatures()[file.id] ?? '');
    this.signing.set(file);
  }

  protected sign() {
    const file = this.signing();
    if (!file) return;
    this.signatures.update((all) => ({ ...all, [file.id]: this.signature() }));
    this.signing.set(null);
    this.toast.success(file.name, { size: this.size(), title: 'Contrato firmado' });
  }

  // --- Compartir ---
  protected readonly shared = signal(true);
  protected readonly link = computed(() => `https://example.com/docs/${this.folder()}`);

  protected readonly photos = SAMPLE_PHOTOS;

  // --- Nota ---
  protected readonly note = signal(
    '<h2>Antes de enviar una propuesta</h2><ul><li>Confirma el <strong>precio por persona</strong>.</li><li>Agrega la fecha de entrega.</li></ul><p>Si dudas, pregúntale a Iván.</p>',
  );
  protected readonly tags = signal<string[]>(['ventas', 'guía']);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  /** Lo que se escribe; la nota solo cambia al guardar. */
  protected readonly draft = signal('');
  protected readonly draftTags = signal<string[]>([]);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected edit() {
    this.draft.set(this.note());
    this.draftTags.set(this.tags());
    this.editing.set(true);
  }

  protected save() {
    this.note.set(this.draft());
    this.tags.set(this.draftTags());
    this.editing.set(false);
    this.saving.set(true);
    // La demo no tiene servidor: simula lo que tardaría en guardar.
    this.timer = setTimeout(() => this.saving.set(false), 1200);
  }
}

function file(name: string, folder: string, detail: string, icon: IconData): DocumentFile {
  return { id: name, name, folder, detail, icon };
}

function find(nodes: readonly TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    const found = node.id === id ? node : find(node.children ?? [], id);
    if (found) return found;
  }
  return undefined;
}
