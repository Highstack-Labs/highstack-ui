import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TableComponent, TableDetailDirective } from './table.component';
import { TableColumn, TableFilters } from './table.types';

describe('TableComponent — colores propios', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('columns', [{ field: 'name', header: 'Nombre' }]);
    fixture.componentRef.setInput('data', [{ name: 'Ana' }]);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const table = fixture.componentInstance as unknown as {
      headerText(): string | null;
      contentText(): string | null;
    };
    return table;
  }

  it('con un color fijo, el texto se calcula a partir de él y no del tema', () => {
    // Regresión: en oscuro, el texto blanco del tema caía sobre un fondo casi blanco.
    const table = create({ headerColor: '#e0f2fe', contentColor: '#f8fafc' });
    expect(table.headerText()).toContain('from #e0f2fe');
    expect(table.contentText()).toContain('from #f8fafc');
  });

  it('por defecto, con var() o translúcido, sigue el color de texto del tema', () => {
    expect(create().contentText()).toBeNull();
    expect(create().headerText()).toBeNull();
    expect(create({ contentColor: 'var(--color-muted)' }).contentText()).toBeNull();
    expect(create({ contentColor: 'rgb(0 0 0 / 0.1)' }).contentText()).toBeNull();
  });
});

@Component({
  imports: [TableComponent, TableDetailDirective],
  template: `
    <ui-table
      rowKey="id"
      [data]="people"
      [columns]="columns"
      [manual]="manual()"
      [singleExpand]="single()"
      [expandable]="hasNotes"
      [(filters)]="filters"
    >
      @if (detail()) {
        <ng-template tableDetail let-row>Notas: {{ row.notes }}</ng-template>
      }
    </ui-table>
  `,
})
class Host {
  readonly people = [
    { id: 1, name: 'Ana López', city: { name: 'Lima' }, amount: 240, notes: 'Llamar' },
    { id: 2, name: 'Iván Peña', city: { name: 'Bogotá' }, amount: 0, notes: 'Pausado' },
    { id: 3, name: 'Eva Soto', city: { name: 'Lima' }, amount: null, notes: '' },
  ];
  readonly columns: TableColumn[] = [
    { field: 'name', header: 'Nombre', sortable: true, filter: 'text' },
    { field: 'city.name', header: 'Ciudad', filter: 'select' },
    { field: 'amount', header: 'Monto', filter: 'number' },
  ];
  readonly filters = signal<TableFilters>({});
  readonly manual = signal(false);
  readonly single = signal(false);
  readonly detail = signal(true);
  readonly hasNotes = (row: Record<string, unknown>) => !!row['notes'];
}

describe('TableComponent — filtros y detalle', () => {
  afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

  function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const click = (target: Element | null | undefined) => {
      (target as HTMLElement).click();
      fixture.detectChanges();
    };
    const names = () =>
      ['Ana López', 'Iván Peña', 'Eva Soto'].filter((n) => el.textContent!.includes(n));
    const filter = (filters: TableFilters) => {
      fixture.componentInstance.filters.set(filters);
      fixture.detectChanges();
    };
    return { fixture, host: fixture.componentInstance, el, click, names, filter };
  }

  it('el texto se busca sin acentos ni mayúsculas', () => {
    const { names, filter } = create();
    filter({ name: 'ivan' });
    expect(names()).toEqual(['Iván Peña']);
  });

  it('las opciones salen de los datos, sin repetir, y se pueden marcar varias', () => {
    const { host, el, click, names } = create();
    click(el.querySelector('[aria-label="Filtrar Ciudad"]'));
    const boxes = [...document.querySelectorAll('[role=group] input')];
    expect(boxes.map((b) => (b as HTMLInputElement).labels?.[0].textContent?.trim())).toEqual([
      'Bogotá',
      'Lima',
    ]);
    click(boxes[1]);
    expect(names()).toEqual(['Ana López', 'Eva Soto']);
    click(boxes[0]);
    expect(host.filters()).toEqual({ 'city.name': ['Lima', 'Bogotá'] });
    click(boxes[0]);
    click(boxes[1]);
    // Sin nada marcado no filtra: el campo desaparece en vez de dejar una lista vacía.
    expect(host.filters()).toEqual({});
  });

  it('el rango incluye sus extremos, y un dato que falta no cuenta como cero', () => {
    const { names, filter } = create();
    filter({ amount: [0, 100] });
    expect(names()).toEqual(['Iván Peña']);
    filter({ amount: [1, null] });
    expect(names()).toEqual(['Ana López']);
  });

  it('sin resultados ofrece quitar los filtros', () => {
    const { el, click, names, filter } = create();
    filter({ name: 'nadie' });
    expect(el.textContent).toContain('No hay resultados');
    click([...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Quitar')));
    expect(names().length).toBe(3);
  });

  it('en modo manual no filtra ni ordena: solo avisa', () => {
    const { fixture, host, el, click, names, filter } = create();
    host.manual.set(true);
    filter({ name: 'ana' });
    expect(names().length).toBe(3);
    click([...el.querySelectorAll('th button')].find((b) => b.textContent?.includes('Nombre')));
    fixture.detectChanges();
    expect(el.querySelector('tbody tr')!.textContent).toContain('Ana');
    expect(el.querySelector('th[aria-sort=ascending]')?.textContent).toContain('Nombre');
  });

  it('despliega el detalle de las filas que lo tienen', () => {
    const { host, el, click } = create();
    const toggles = [...el.querySelectorAll('tbody button')];
    expect(toggles.length).toBe(2);
    click(toggles[0]);
    click(toggles[1]);
    expect(el.textContent).toContain('Notas: Llamar');
    expect(el.textContent).toContain('Notas: Pausado');
    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('#' + toggles[0].getAttribute('aria-controls'))).not.toBeNull();

    host.single.set(true);
    click(toggles[0]);
    expect(el.textContent).not.toContain('Notas: Llamar');
    click(toggles[0]);
    expect(el.textContent).toContain('Notas: Llamar');
    expect(el.textContent).not.toContain('Notas: Pausado');
  });

  it('sin tableDetail no aparece la columna de desplegar', () => {
    const { fixture, host, el } = create();
    expect(el.querySelectorAll('th').length).toBe(4);
    host.detail.set(false);
    fixture.detectChanges();
    expect(el.querySelectorAll('th').length).toBe(3);
  });
});

@Component({
  imports: [TableComponent],
  template: `<ui-table
    selectable
    rowKey="id"
    [data]="page()"
    [columns]="columns"
    [(selectedKeys)]="ids"
  />`,
})
class SelectionHost {
  readonly page = signal([{ id: 1 }, { id: 2 }]);
  readonly columns: TableColumn[] = [{ field: 'id', header: 'Id' }];
  readonly ids = signal<readonly number[]>([]);
}

describe('TableComponent — selección', () => {
  it('conserva lo marcado en otras páginas y se puede vaciar desde fuera', () => {
    const fixture = TestBed.createComponent(SelectionHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const boxes = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('input'),
    ];
    // La primera casilla es la de «todas».
    boxes()[0].click();
    fixture.detectChanges();
    expect(host.ids()).toEqual([1, 2]);

    host.page.set([{ id: 3 }, { id: 4 }]);
    fixture.detectChanges();
    expect(boxes().map((b) => b.checked)).toEqual([false, false, false]);
    boxes()[1].click();
    fixture.detectChanges();
    expect(host.ids()).toEqual([1, 2, 3]);

    host.ids.set([]);
    fixture.detectChanges();
    expect(boxes().some((b) => b.checked)).toBe(false);
  });
});
