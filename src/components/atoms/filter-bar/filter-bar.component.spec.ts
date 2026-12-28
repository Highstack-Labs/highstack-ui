import { TestBed } from '@angular/core/testing';
import { FilterBarComponent } from './filter-bar.component';

describe('FilterBarComponent', () => {
  function create(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(FilterBarComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return { el: fixture.nativeElement as HTMLElement, bar: fixture.componentInstance };
  }

  it('muestra cada filtro con su × y avisa de cuál se quitó', () => {
    const { el, bar } = create({ filters: [{ id: 'status', label: 'Estado', value: 'Activo' }] });
    const removed = vi.fn();
    const cleared = vi.fn();
    bar.remove.subscribe(removed);
    bar.clear.subscribe(cleared);
    expect(el.textContent?.replace(/\s+/g, ' ')).toContain('Estado: Activo');
    el.querySelector<HTMLElement>('[aria-label="Quitar Estado"]')!.click();
    expect(removed).toHaveBeenCalledWith('status');
    [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Limpiar'))!.click();
    expect(cleared).toHaveBeenCalledOnce();
  });

  it('anuncia los resultados, y sin filtros no ofrece limpiarlos', () => {
    expect(create({ count: 1 }).el.querySelector('[aria-live]')?.textContent).toContain(
      '1 resultado',
    );
    const { el } = create({ count: 0, formatCount: (n: number) => `${n} clientes` });
    expect(el.textContent).toContain('0 clientes');
    expect(el.textContent).not.toContain('Limpiar');
  });
});
