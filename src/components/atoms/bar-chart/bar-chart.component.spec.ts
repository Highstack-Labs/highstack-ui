import { TestBed } from '@angular/core/testing';
import { BarChartComponent } from './bar-chart.component';

const MONTHS = ['Ene', 'Feb', 'Mar'];
const SALES = { name: 'Ventas', data: [100, 200, 400] };
const COSTS = { name: 'Gastos', data: [50, 0, 100] };

describe('BarChartComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(BarChartComponent);
    const all = { ariaLabel: 'Ventas por mes', categories: MONTHS, series: [SALES], ...inputs };
    for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const plot = () => el.querySelector<HTMLElement>('[role=img]')!;
    return {
      fixture,
      el,
      plot,
      bars: () => [...el.querySelectorAll<HTMLElement>('[data-bar]')],
      groups: () => [...el.querySelectorAll<HTMLElement>('[data-category]')],
      tooltip: () => el.querySelector('[data-tooltip]')?.textContent?.replace(/\s+/g, ' ').trim(),
      press(key: string) {
        const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });
        plot().dispatchEvent(event);
        fixture.detectChanges();
        return event;
      },
      hover(index: number) {
        el.querySelectorAll('[data-category]')[index].dispatchEvent(new Event('pointerenter'));
        fixture.detectChanges();
      },
    };
  }
  const size = (bar: HTMLElement, side: 'height' | 'width' = 'height') =>
    Number(/([\d.]+)%/.exec(bar.style[side])![1]);

  it('el largo es proporcional al valor, desde el cero', () => {
    const c = create();
    expect(c.bars().map((bar) => size(bar))).toEqual([25, 50, 100]);
    expect(c.bars().every((bar) => bar.style.bottom === '0%')).toBe(true);
  });

  it('agrupa las series, y un cero o un dato que falta no pintan barra', () => {
    const c = create({ series: [SALES, { name: 'Gastos', data: [50, 0, null] }] });
    expect(c.groups().map((g) => g.querySelectorAll('[data-bar]').length)).toEqual([2, 1, 1]);
    c.hover(2);
    expect(c.tooltip()).toContain('Gastos—');
  });

  it('apiladas, cada tramo empieza donde acaba el anterior y solo la punta es redonda', () => {
    const c = create({ series: [SALES, COSTS], stacked: true });
    const [first, second] = [...c.groups()[2].querySelectorAll<HTMLElement>('[data-bar]')];
    expect(parseFloat(second.style.bottom)).toBeCloseTo(size(first), 5);
    expect(first.className).not.toContain('rounded-t');
    expect(second.className).toContain('rounded-t');
  });

  it('los negativos bajan desde el cero', () => {
    const c = create({ series: [{ name: 'Saldo', data: [-100, 100, 0] }] });
    const [down, up] = c.bars();
    expect(parseFloat(down.style.bottom)).toBe(0);
    expect(parseFloat(up.style.bottom)).toBe(size(down));
    expect(down.className).toContain('rounded-b');
  });

  it('horizontal usa el ancho', () => {
    expect(
      create({ horizontal: true })
        .bars()
        .map((bar) => size(bar, 'width')),
    ).toEqual([25, 50, 100]);
  });

  it('una serie usa el tema y no lleva leyenda; con varias hay leyenda y colores propios', () => {
    const one = create();
    expect(one.el.querySelector('ui-chart-legend')).toBeNull();
    expect(one.bars()[0].style.getPropertyValue('--bar')).toBe('var(--color-primary)');
    const two = create({ series: [SALES, { ...COSTS, color: 'red' }] });
    expect(two.el.querySelector('ui-chart-legend')!.textContent).toContain('Gastos');
    expect(
      two
        .bars()
        .slice(0, 2)
        .map((bar) => bar.style.getPropertyValue('--bar')),
    ).toEqual(['var(--chart-1)', 'red']);
  });

  it('señalar una categoría muestra todas sus series y atenúa las demás', () => {
    const c = create({
      series: [SALES, COSTS],
      stacked: true,
      formatValue: (v: number) => `$${v}`,
    });
    c.hover(0);
    expect(c.tooltip()).toBe('EneVentas$100Gastos$50Total$150');
    const dimmed = (g: Element) => !!g.querySelector('.opacity-50');
    expect(c.groups().map(dimmed)).toEqual([false, true, true]);
    const band = (g: Element) => g.querySelector('[data-band]')!.classList.contains('opacity-100');
    expect(c.groups().map(band)).toEqual([true, false, false]);
    c.plot().dispatchEvent(new Event('pointerleave'));
    c.fixture.detectChanges();
    expect(c.tooltip()).toBeUndefined();
  });

  it('las flechas recorren las categorías y lo anuncian; Escape la suelta', () => {
    const c = create();
    const status = () => c.el.querySelector('[role=status]')!.textContent;
    expect(c.press('ArrowRight').defaultPrevented).toBe(true);
    expect(status()).toBe('Ene: Ventas 100');
    c.press('End');
    c.press('ArrowRight');
    expect(status()).toBe('Mar: Ventas 400');
    c.press('ArrowLeft');
    expect(status()).toBe('Feb: Ventas 200');
    c.press('Escape');
    expect(status()).toBe('');
    expect(c.press('Escape').defaultPrevented).toBe(false); // libre para cerrar un modal
  });

  it('showValues escribe el valor, o el total si están apiladas', () => {
    const values = (inputs: Record<string, unknown>) =>
      [...create({ showValues: true, ...inputs }).el.querySelectorAll('[data-value]')].map((v) =>
        v.textContent!.trim(),
      );
    expect(values({})).toEqual(['100', '200', '400']);
    expect(values({ series: [SALES, COSTS], stacked: true })).toEqual(['150', '200', '500']);
    expect(create().el.querySelector('[data-value]')).toBeNull();
  });

  it('lleva los datos en una tabla para el lector de pantalla', () => {
    const c = create({ series: [SALES, { name: 'Gastos', data: [50] }] });
    const rows = [...c.el.querySelectorAll('tbody tr')].map((row) =>
      [...row.children].map((cell) => cell.textContent!.trim()),
    );
    expect(rows[1]).toEqual(['Feb', '200', 'Sin dato']);
    expect(c.el.querySelector('caption')!.textContent!.trim()).toBe('Ventas por mes');
    expect(c.plot().getAttribute('aria-label')).toContain('Ventas por mes');
  });

  it('sin datos lo dice; cargando enseña el hueco, o atenúa lo que ya había', () => {
    expect(create({ series: [] }).el.textContent).toContain('Aún no hay datos');
    expect(create({ series: [], loading: true }).el.querySelector('ui-skeleton')).not.toBeNull();
    const c = create({ loading: true });
    expect(c.bars()).toHaveLength(3);
    expect(c.el.querySelector('[aria-busy=true]')).not.toBeNull();
  });
});
