import { TestBed } from '@angular/core/testing';
import { LineChartComponent } from './line-chart.component';

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue'];
const INCOME = { name: 'Ingresos', data: [0, 100, 50, 200] };

describe('LineChartComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(LineChartComponent);
    const all = { ariaLabel: 'Ingresos', categories: DAYS, series: [INCOME], ...inputs };
    for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const all$ = (selector: string) => [...el.querySelectorAll<HTMLElement>(selector)];
    return {
      fixture,
      el,
      paths: () => all$('[data-line]').map((path) => path.getAttribute('d')!),
      markers: () => all$('[data-marker]').map((m) => [m.style.left, m.style.top]),
      tooltip: () => el.querySelector('[data-tooltip]')?.textContent?.replace(/\s+/g, ' ').trim(),
      hover(index: number) {
        all$('[data-category]')[index].dispatchEvent(new Event('pointerenter'));
        fixture.detectChanges();
      },
      press(key: string) {
        el.querySelector('[role=img]')!.dispatchEvent(new KeyboardEvent('keydown', { key }));
        fixture.detectChanges();
      },
    };
  }

  it('pone cada punto en el centro de su categoría y a la altura de su valor', () => {
    const c = create();
    expect(c.paths()[0]).toMatch(/^M12\.5,100C/);
    expect(c.paths()[0]).toMatch(/ 87\.5,0$/);
  });

  it('corta la línea donde falta un dato, y deja un punto en el dato suelto', () => {
    const c = create({ series: [{ name: 'Ingresos', data: [100, null, 50, 200] }] });
    expect(c.paths()[0].match(/M/g)).toHaveLength(2);
    expect(c.markers().map(([left]) => left)).toEqual(['12.5%', '87.5%']);
  });

  it('sin señalar marca el último punto; al señalar, la fecha elegida en todas las series', () => {
    const c = create({ series: [INCOME, { name: 'Gastos', data: [20, 40, 60, 80] }] });
    expect(c.markers().map(([left]) => left)).toEqual(['87.5%', '87.5%']);
    c.hover(1);
    expect(c.markers()).toEqual([
      ['37.5%', '50%'],
      ['37.5%', '80%'],
    ]);
    expect(c.el.querySelector<HTMLElement>('[data-crosshair]')!.style.left).toBe('37.5%');
    expect(c.tooltip()).toBe('MarIngresos100Gastos40');
  });

  it('se recorre con las flechas y lo anuncia', () => {
    const c = create();
    c.press('End');
    c.press('ArrowLeft');
    expect(c.el.querySelector('[role=status]')!.textContent).toBe('Mié: Ingresos 50');
  });

  it('la sombra es opcional y baja hasta el cero, también con negativos', () => {
    expect(create().el.querySelector('[data-area]')).toBeNull();
    const c = create({ area: true, series: [{ name: 'Saldo', data: [-100, 100, 50, 0] }] });
    expect(c.el.querySelector('[data-area]')!.getAttribute('d')).toContain('V50H');
  });

  it('fromZero apagado ciñe el eje a los datos', () => {
    const ticks = (fromZero: boolean) =>
      create({ fromZero, series: [{ name: 'Clientes', data: [240, 250, 245, 262] }] })
        .el.querySelector('ui-chart-axis')!
        .textContent!.includes('240');
    expect([ticks(true), ticks(false)]).toEqual([false, true]);
  });

  it('una serie usa el tema y no lleva leyenda; con varias, colores validados', () => {
    const color = (c: ReturnType<typeof create>, i: number) =>
      c.el.querySelectorAll('[data-line]')[i].getAttribute('stroke');
    const one = create();
    expect(one.el.querySelector('ui-chart-legend')).toBeNull();
    expect(color(one, 0)).toBe('var(--color-primary)');
    const two = create({ series: [INCOME, { name: 'Gastos', data: [1] }] });
    expect(two.el.querySelector('ui-chart-legend')).not.toBeNull();
    expect(color(two, 1)).toBe('var(--chart-2)');
  });

  it('dos gráficas con sombra no comparten su degradado', () => {
    const id = () => create({ area: true }).el.querySelector('linearGradient')!.id;
    expect(id()).not.toBe(id());
  });

  it('lleva la tabla de datos, y dice cuando está vacía o cargando', () => {
    expect(create().el.querySelector('tbody')!.textContent).toContain('200');
    expect(create({ series: [] }).el.textContent).toContain('Aún no hay datos');
    expect(create({ series: [], loading: true }).el.querySelector('ui-skeleton')).not.toBeNull();
  });
});
