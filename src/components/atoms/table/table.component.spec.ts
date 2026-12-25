import { TestBed } from '@angular/core/testing';
import { TableComponent } from './table.component';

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
