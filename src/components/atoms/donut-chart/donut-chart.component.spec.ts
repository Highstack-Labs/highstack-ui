import { TestBed } from '@angular/core/testing';
import { DonutChartComponent } from './donut-chart.component';

const PRODUCTS = [
  { name: 'CRM', value: 50 },
  { name: 'Cloud', value: 30 },
  { name: 'AI', value: 20 },
];

describe('DonutChartComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(DonutChartComponent);
    const all = { ariaLabel: 'Clientes por producto', segments: PRODUCTS, ...inputs };
    for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const plot = el.querySelector<HTMLElement>('[role=img]')!;
    if (plot) {
      plot.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    }
    const text = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim();
    return {
      fixture,
      el,
      slices: () => [...el.querySelectorAll<SVGElement>('[data-slice]')],
      legend: () => [...el.querySelectorAll('[data-legend]')].map(text),
      center: () => text(el.querySelector('[data-center]')),
      status: () => el.querySelector('[role=status]')!.textContent,
      point(x: number, y: number) {
        plot.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y }));
        fixture.detectChanges();
      },
      press(key: string) {
        const event = new KeyboardEvent('keydown', { key, cancelable: true });
        plot.dispatchEvent(event);
        fixture.detectChanges();
        return event;
      },
    };
  }

  it('reparte el anillo según el valor, una parte tras otra', () => {
    const c = create();
    // Dónde empieza el borde exterior de cada parte, en vueltas de 0 a 100 desde arriba.
    const starts = c.slices().map((slice) => {
      const [x, y] = slice.getAttribute('d')!.slice(1).split('A')[0].split(',').map(Number);
      return ((Math.atan2(x - 50, 50 - y) / (2 * Math.PI) + 1) % 1) * 100;
    });
    expect(starts[0]).toBeLessThan(2); // el hueco y la esquina
    expect(starts[1] - starts[0]).toBeCloseTo(50, 1);
    expect(starts[2] - starts[1]).toBeCloseTo(30, 1);
  });

  it('la leyenda lleva valor y porcentaje, y el centro el total', () => {
    const c = create({ centerLabel: 'Clientes', formatValue: (v: number) => `#${v}` });
    expect(c.legend()).toEqual(['CRM#5050%', 'Cloud#3030%', 'AI#2020%']);
    expect(c.center()).toBe('#100Clientes');
  });

  it('señala por ángulo, desde arriba y en el sentido del reloj', () => {
    const c = create();
    c.point(94, 50); // las tres: dentro de la primera mitad
    expect(c.center()).toBe('50CRM · 50%');
    c.point(6, 60); // pasada la media vuelta
    expect(c.center()).toContain('Cloud');
    c.point(40, 7); // casi arriba otra vez
    expect(c.center()).toContain('AI');
    c.point(50, 50); // el hueco del centro
    expect(c.center()).toBe('100Total');
  });

  it('se recorre con las flechas, atenúa el resto y Escape la suelta', () => {
    const c = create();
    c.press('ArrowRight');
    c.press('ArrowDown');
    expect(c.status()).toBe('Cloud: 30, 30%');
    expect(c.slices().map((s) => s.classList.contains('opacity-35'))).toEqual([true, false, true]);
    c.press('Escape');
    expect(c.status()).toBe('');
    expect(c.press('Escape').defaultPrevented).toBe(false);
  });

  it('desde la séptima, junta las partes en «Otros»', () => {
    const segments = Array.from({ length: 9 }, (_, i) => ({ name: `P${i}`, value: 10 }));
    const c = create({ segments });
    expect(c.slices()).toHaveLength(7);
    expect(c.legend().at(-1)).toContain('Otros30');
  });

  it('omite ceros y negativos sin cambiar el color de las demás', () => {
    const c = create({
      segments: [
        { name: 'A', value: 0 },
        { name: 'B', value: 5 },
        { name: 'C', value: -2 },
      ],
    });
    expect(c.slices().map((s) => s.getAttribute('fill'))).toEqual(['var(--chart-2)']);
    expect(c.legend()).toEqual(['B5100%']);
  });

  it('lleva la tabla de datos, y dice cuando está vacía o cargando', () => {
    const rows = [...create().el.querySelectorAll('tbody tr')].map((r) => r.children.length);
    expect(rows).toEqual([3, 3, 3]);
    expect(create({ segments: [] }).el.textContent).toContain('Aún no hay datos');
    expect(create({ segments: [], loading: true }).el.querySelector('ui-skeleton')).not.toBeNull();
  });
});
