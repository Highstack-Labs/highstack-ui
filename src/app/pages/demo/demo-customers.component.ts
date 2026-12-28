import { Component, computed, inject, input, model, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { BadgeColor, BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CheckboxComponent } from '../../../components/atoms/checkbox/checkbox.component';
import { ComboboxComponent } from '../../../components/atoms/combobox/combobox.component';
import {
  DataItemComponent,
  DataListComponent,
} from '../../../components/atoms/data-list/data-list.component';
import { CopyButtonComponent } from '../../../components/atoms/copy-button/copy-button.component';
import { DatepickerComponent } from '../../../components/atoms/datepicker/datepicker.component';
import { DialogService } from '../../../components/atoms/dialog/dialog.service';
import {
  DrawerComponent,
  DrawerContentComponent,
  DrawerDescriptionComponent,
  DrawerFooterComponent,
  DrawerHeaderComponent,
  DrawerTitleComponent,
} from '../../../components/atoms/drawer/drawer.component';
import {
  DropdownCheckboxItemComponent,
  DropdownRadioGroupComponent,
  DropdownRadioItemComponent,
} from '../../../components/atoms/dropdown/dropdown-choice.component';
import { DropdownSubComponent } from '../../../components/atoms/dropdown/dropdown-sub.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownLabelComponent,
  DropdownSeparatorComponent,
  DropdownTriggerDirective,
} from '../../../components/atoms/dropdown/dropdown.component';
import { EmptyStateComponent } from '../../../components/atoms/empty-state/empty-state.component';
import {
  ActiveFilter,
  FilterBarComponent,
} from '../../../components/atoms/filter-bar/filter-bar.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import { iconMore, iconSearch, iconTable } from '../../../components/atoms/icon/icons';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { LabelComponent } from '../../../components/atoms/label/label.component';
import { ProgressComponent } from '../../../components/atoms/loading/loading.component';
import {
  INPUT_MASKS,
  MaskInputComponent,
} from '../../../components/atoms/mask-input/mask-input.component';
import { MonthPickerComponent } from '../../../components/atoms/month-picker/month-picker.component';
import { NumberInputComponent } from '../../../components/atoms/number-input/number-input.component';
import { PaginationComponent } from '../../../components/atoms/pagination/pagination.component';
import { PhoneInputComponent } from '../../../components/atoms/phone-input/phone-input.component';
import { RatingComponent } from '../../../components/atoms/rating/rating.component';
import { RichTextViewComponent } from '../../../components/atoms/rich-text/rich-text.component';
import {
  OptionComponent,
  SelectComponent,
} from '../../../components/atoms/select/select.component';
import { SelectionBarComponent } from '../../../components/atoms/selection-bar/selection-bar.component';
import { SliderComponent } from '../../../components/atoms/slider/slider.component';
import {
  TableCellDirective,
  TableComponent,
  TableDetailDirective,
} from '../../../components/atoms/table/table.component';
import { TableColumn } from '../../../components/atoms/table/table.types';
import { TextareaComponent } from '../../../components/atoms/textarea/textarea.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { CUSTOMERS, Customer, DemoSize, PRODUCTS, Status, emailOf } from './demo-data';
import { Product, ProductMarkComponent } from '../../shared/brand/product-mark.component';

/** Clientes: filtros, tabla con selección, alta en un panel lateral y borrado con confirmación. */
@Component({
  selector: 'app-demo-customers',
  imports: [
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    CheckboxComponent,
    ComboboxComponent,
    CopyButtonComponent,
    DataItemComponent,
    DataListComponent,
    DatepickerComponent,
    DrawerComponent,
    DrawerContentComponent,
    DrawerDescriptionComponent,
    DrawerFooterComponent,
    DrawerHeaderComponent,
    DrawerTitleComponent,
    DropdownCheckboxItemComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownLabelComponent,
    DropdownRadioGroupComponent,
    DropdownRadioItemComponent,
    DropdownSeparatorComponent,
    DropdownSubComponent,
    DropdownTriggerDirective,
    EmptyStateComponent,
    FilterBarComponent,
    IconComponent,
    InputComponent,
    LabelComponent,
    MaskInputComponent,
    MonthPickerComponent,
    NumberInputComponent,
    OptionComponent,
    PaginationComponent,
    PhoneInputComponent,
    ProductMarkComponent,
    ProgressComponent,
    RatingComponent,
    RichTextViewComponent,
    SelectComponent,
    SelectionBarComponent,
    SliderComponent,
    TableCellDirective,
    TableComponent,
    TableDetailDirective,
    TextareaComponent,
  ],
  templateUrl: './demo-customers.component.html',
})
export class DemoCustomersComponent {
  readonly size = input<DemoSize>('md');
  private readonly dialog = inject(DialogService);
  private readonly toast = inject(ToastService);

  /** Abre el alta; la página también la abre desde su botón principal. */
  readonly creating = model(false);

  protected readonly icons = { columns: iconTable, more: iconMore, search: iconSearch };
  protected readonly masks = INPUT_MASKS;
  protected readonly emailOf = emailOf;
  protected readonly products = PRODUCTS;

  // --- Columnas ---
  /** Las que se pueden ocultar; el nombre y las acciones siempre están. */
  protected readonly optional: TableColumn[] = [
    { field: 'product', header: 'Producto' },
    { field: 'status', header: 'Estado' },
    { field: 'amount', header: 'Al mes', sortable: true, align: 'right' },
  ];
  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly columns = computed<TableColumn[]>(() => [
    { field: 'name', header: 'Cliente', sortable: true },
    ...this.optional.filter((c) => !this.hidden().includes(c.field!)),
    { field: 'id', header: '', align: 'right', width: '56px' },
  ]);
  protected toggleColumn(field: string, show: boolean) {
    this.hidden.update((hidden) => (show ? hidden.filter((f) => f !== field) : [...hidden, field]));
  }

  protected statusColor(status: Status): BadgeColor {
    return ({ activo: 'success', prueba: 'info', pausado: 'secondary' } as const)[status];
  }

  private readonly customers = signal<readonly Customer[]>(CUSTOMERS);
  /** Total de clientes; la página lo muestra en la pestaña. */
  readonly count = computed(() => this.customers().length);
  protected readonly query = signal('');
  protected readonly status = signal('todos');
  protected readonly maxAmount = 500;
  /** Rango de lo que paga cada cliente al mes. */
  protected readonly amounts = signal<readonly number[]>([0, this.maxAmount]);
  protected readonly money = (value: number) => `$${value}`;
  protected readonly page = signal(1);
  protected readonly pageSize = signal(5);
  /** Ids marcados, también los de otras páginas. */
  protected readonly selected = signal<readonly number[]>([]);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const status = this.status();
    const [from, to] = this.amounts();
    return this.customers().filter(
      (c) =>
        (status === 'todos' || c.status === status) &&
        c.amount >= from &&
        c.amount <= to &&
        `${c.name} ${c.company}`.toLowerCase().includes(q),
    );
  });
  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize())),
  );
  protected readonly rows = computed(() => {
    const page = Math.min(this.page(), this.totalPages());
    return this.filtered()
      .slice((page - 1) * this.pageSize(), page * this.pageSize())
      .map((c) => ({ ...c, ...healthOf(c) }));
  });

  // --- Alta ---
  protected readonly name = signal('');
  protected readonly company = signal('');
  protected readonly product = signal<string>('CRM');
  protected readonly tagOptions = [
    'Referido',
    'Evento',
    'Sitio web',
    'Redes sociales',
    'Prioritario',
    'Empresa grande',
  ].map((tag) => ({ value: tag, label: tag }));
  protected readonly tags = signal<string[]>([]);
  protected readonly amount = signal<number | null>(0);
  protected readonly nameError = signal('');
  protected readonly saving = signal(false);

  protected filter(kind: 'query' | 'status', value: string) {
    this[kind].set(value);
    this.onFiltered();
  }

  protected filterAmounts(value: readonly number[]) {
    this.amounts.set(value);
    this.onFiltered();
  }

  private onFiltered() {
    this.page.set(1);
    // Lo marcado podría quedar oculto, y se borraría sin verlo.
    this.selected.set([]);
  }

  private readonly statusLabels: Record<string, string> = {
    activo: 'Activos',
    prueba: 'En prueba',
    pausado: 'Pausados',
  };
  protected readonly countText = (n: number) => (n === 1 ? '1 cliente' : `${n} clientes`);
  /** Lo que está filtrado ahora, para poder quitarlo de uno en uno. */
  protected readonly activeFilters = computed<ActiveFilter[]>(() => {
    const [from, to] = this.amounts();
    const query = this.query().trim();
    return [
      ...(query ? [{ id: 'query', label: 'Texto', value: query }] : []),
      ...(this.status() === 'todos'
        ? []
        : [{ id: 'status', label: 'Estado', value: this.statusLabels[this.status()] }]),
      ...(from > 0 || to < this.maxAmount
        ? [{ id: 'amounts', label: 'Al mes', value: `$${from} – $${to}` }]
        : []),
    ];
  });
  protected removeFilter(id: string) {
    if (id === 'amounts') this.filterAmounts([0, this.maxAmount]);
    else this.filter(id as 'query' | 'status', id === 'status' ? 'todos' : '');
  }

  protected clearFilters() {
    this.filter('query', '');
    this.filter('status', 'todos');
    this.filterAmounts([0, this.maxAmount]);
  }

  protected save() {
    if (!this.name().trim()) {
      this.nameError.set('Escribe un nombre');
      return;
    }
    this.nameError.set('');
    this.saving.set(true);
    // La demo no tiene servidor: simula lo que tardaría en guardar.
    setTimeout(() => {
      const customer: Customer = {
        id: Date.now(),
        name: this.name().trim(),
        company: this.company().trim() || 'Sin empresa',
        product: this.product() as Product,
        status: this.amount() ? 'activo' : 'prueba',
        amount: this.amount() ?? 0,
      };
      this.customers.update((list) => [customer, ...list]);
      this.saving.set(false);
      this.creating.set(false);
      this.page.set(1);
      this.name.set('');
      this.company.set('');
      this.tags.set([]);
      this.amount.set(0);
      this.toast.success(`${customer.name} ya está en tu lista.`, {
        title: 'Cliente creado',
        size: this.size(),
      });
    }, 900);
  }

  // --- Ficha y estado ---
  protected readonly viewOpen = signal(false);
  /** Se conserva al cerrar, para que la ficha no se vacíe mientras se va. */
  protected readonly viewing = signal<Customer | null>(null);
  protected readonly statuses: { value: Status; label: string }[] = [
    { value: 'activo', label: 'Activo' },
    { value: 'prueba', label: 'En prueba' },
    { value: 'pausado', label: 'Pausado' },
  ];

  protected readonly notes =
    '<p>Prefiere que la llamada sea <strong>por la mañana</strong>.</p><ul><li>Quiere sumar a dos personas.</li><li>Paga con transferencia.</li></ul>';

  /** Las filas de ui-table llegan sin tipo. */
  protected show(row: unknown) {
    this.viewing.set(row as Customer);
    this.viewOpen.set(true);
  }

  protected setStatus(row: { id: number }, status: string) {
    this.changeStatus([row.id], status as Status);
  }

  private changeStatus(ids: readonly number[], status: Status) {
    this.customers.update((list) => list.map((c) => (ids.includes(c.id) ? { ...c, status } : c)));
  }

  protected remove(customer: Customer) {
    return this.removeAll([customer.id], customer.name);
  }

  /** `who`: el nombre si es uno, o cuántos son. */
  private async removeAll(ids: readonly number[], who: string) {
    const one = ids.length === 1;
    const ok = await this.dialog.confirm({
      title: `¿Eliminar a ${who}?`,
      message: 'Se borrarán sus notas y su historial.',
      confirmText: 'Eliminar',
      confirmVariant: 'destructive',
    });
    if (!ok) return;

    const before = this.customers();
    this.customers.set(before.filter((c) => !ids.includes(c.id)));
    this.selected.update((selected) => selected.filter((id) => !ids.includes(id)));
    this.toast.info(`${who} ${one ? 'salió' : 'salieron'} de tu lista.`, {
      size: this.size(),
      title: one ? 'Cliente eliminado' : 'Clientes eliminados',
      action: { label: 'Deshacer', handler: () => this.customers.set(before) },
    });
  }

  // --- Varios a la vez ---
  protected selectAll() {
    this.selected.set(this.filtered().map((c) => c.id));
  }

  protected setSelectedStatus(status: Status) {
    // Con el filtro por estado puesto, los que cambian salen de la lista.
    const ids = this.selected();
    this.selected.set([]);
    this.changeStatus(ids, status);
    this.toast.success(`${this.countText(ids.length)} con el nuevo estado.`, { size: this.size() });
  }

  protected removeSelected() {
    const ids = this.selected();
    const only = ids.length === 1 && this.customers().find((c) => c.id === ids[0]);
    return this.removeAll(ids, only ? only.name : this.countText(ids.length));
  }

  protected notify(message: string) {
    this.toast.info(message, { variant: 'plain', size: this.size() });
  }
}

/** Uso y satisfacción inventados, pero siempre los mismos para cada cliente. Uno nuevo empieza en cero. */
function healthOf({ id }: Customer): { usage: number; rating: number } {
  if (id > CUSTOMERS.length) return { usage: 0, rating: 0 };
  return { usage: 20 + ((id * 37) % 76), rating: 3 + (id % 5) / 2 };
}
