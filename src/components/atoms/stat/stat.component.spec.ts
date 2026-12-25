import { TestBed } from '@angular/core/testing';
import { StatComponent } from './stat.component';

describe('StatComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(StatComponent);
    for (const [name, value] of Object.entries({ label: 'Ingresos', value: 1930, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const badge = () => el.querySelector<HTMLElement>('[data-change]');
    const point = (ratio: number) => {
      const chart = el.querySelector<HTMLElement>('[data-chart]')!;
      chart.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
      chart.dispatchEvent(new MouseEvent('pointermove', { clientX: ratio * 100 }));
      fixture.detectChanges();
    };
    return { fixture, el, badge, point };
  }
  it('formatea un número y deja igual un texto', () => {
    expect(create().el.querySelector('p')!.textContent).toBe('1,930');
    expect(create({ value: '$4.2 M' }).el.querySelector('p')!.textContent).toBe('$4.2 M');
  });

  it('escribe el cambio con su signo, y nada si no se pasa', () => {
    const text = (change: number) => create({ change }).badge()!.textContent!.trim();
    expect([text(12), text(-3.46), text(0)]).toEqual(['+12 %', '−3.5 %', '0 %']);
    expect(create().badge()).toBeNull();
  });

  it('el color dice si es bueno o malo, no si sube o baja', () => {
    const color = (inputs: Record<string, unknown>) =>
      create(inputs).el.querySelector('[data-change] > span')!.className;
    const [up, down] = [color({ change: 5 }), color({ change: -5 })];
    expect(up).not.toBe(down);
    expect(color({ change: -5, lowerIsBetter: true })).toBe(up);
    expect(color({ change: 5, lowerIsBetter: true })).toBe(down);
    expect([up, down]).not.toContain(color({ change: 0 }));
  });

  it('sin al menos dos datos no hay gráfica', () => {
    expect(create({ data: [5] }).el.querySelector('[data-chart]')).toBeNull();
  });

  it('la gráfica llega a los extremos, y una serie plana va al medio', () => {
    const line = (data: number[]) =>
      create({ data })
        .el.querySelector('path[stroke]:not([stroke=currentColor])')!
        .getAttribute('d')!;
    expect(line([10, 20])).toBe('M0,100C33.333,66.667 66.667,33.333 100,0');
    expect(line([7, 7])).toBe('M0,50C33.333,50 66.667,50 100,50');
  });

  it('resume la historia para el lector de pantalla', () => {
    const c = create({ data: [10, 4, 1200], formatData: (v: number) => `$${v}` });
    expect(c.el.querySelector('svg[role=img]')!.getAttribute('aria-label')).toBe(
      'Historia: de $10 a $1200, mínimo $4, máximo $1200',
    );
  });

  it('señala el punto más cercano con su nombre y valor, y vuelve al último al salir', () => {
    const c = create({ data: [10, 4, 12], dataLabels: ['Lun', 'Mar', 'Mié'] });
    const tooltip = () => c.el.querySelector('[data-tooltip]')?.textContent?.replace(/\s+/g, ' ');
    const marker = () => c.el.querySelector<HTMLElement>('[data-marker]')!.style.left;
    expect(tooltip()).toBeUndefined();
    expect(marker()).toBe('100%');

    c.point(0.4);
    expect(tooltip()?.trim()).toBe('Mar4'); // el aire entre los dos es un margen
    expect(marker()).toBe('50%');
    c.point(-3);
    expect(tooltip()).toContain('Lun');

    c.el.querySelector('[data-chart]')!.dispatchEvent(new Event('pointerleave'));
    c.fixture.detectChanges();
    expect(tooltip()).toBeUndefined();
    expect(marker()).toBe('100%');
  });

  it('cargando oculta el número y lo anuncia', () => {
    const c = create({ loading: true, change: 5 });
    expect(c.el.querySelector('p')).toBeNull();
    expect(c.el.querySelector('[role=status]')!.textContent).toBe('Cargando');
  });
});
