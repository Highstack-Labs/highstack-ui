import { TestBed } from '@angular/core/testing';
import { IconComponent } from './icon.component';
import * as set from './icons';

describe('IconComponent', () => {
  function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(IconComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { el, svg: el.querySelector('svg')! };
  }

  it('dibuja en línea por defecto, sin relleno y con el color del texto', () => {
    const { svg } = render({ icon: set.iconCalendar });
    const [body, detail] = svg.querySelectorAll('path');
    expect(body.getAttribute('d')).toBe(set.iconCalendar.body);
    expect(body.getAttribute('fill')).toBe('none');
    expect(body.getAttribute('stroke')).toBe('currentColor');
    expect(detail.getAttribute('d')).toBe(set.iconCalendar.detail);
    expect(svg.querySelector('linearGradient')).toBeNull();
  });

  it('en suave rellena el cuerpo, cada icono con su propio degradado', () => {
    const fills = [1, 2].map(() => {
      const { svg } = render({ icon: set.iconCloud, look: 'soft' });
      const id = svg.querySelector('linearGradient')!.id;
      expect(svg.querySelector('path')!.getAttribute('fill')).toBe(`url(#${id})`);
      return id;
    });
    expect(fills[0]).not.toBe(fills[1]);
  });

  it('en suave, un icono de puro trazo no lleva relleno', () => {
    const { svg } = render({ icon: set.iconPlus, look: 'soft' });
    expect(svg.querySelector('linearGradient')).toBeNull();
    expect(svg.querySelectorAll('path').length).toBe(1);
  });

  it('con `inherit`, el suave usa el color del texto', () => {
    const { el, svg } = render({ icon: set.iconCloud, look: 'soft', inherit: true });
    expect(svg.querySelector('stop')!.getAttribute('stop-color')).toBe('currentColor');
    expect(svg.querySelector('path')!.getAttribute('stroke')).toBe('currentColor');
    expect(el.className).not.toContain('--tone');
  });

  it('afina el trazo al crecer', () => {
    const widths = [10, 14, 16, 24].map((size) =>
      Number(render({ icon: set.iconPlus, size }).svg.getAttribute('stroke-width')),
    );
    expect(widths).toEqual([...widths].sort((a, b) => b - a));
    expect(new Set(widths).size).toBe(4);
  });

  it('es decorativo, salvo que tenga `label`', () => {
    expect(render({ icon: set.iconBell }).el.getAttribute('aria-hidden')).toBe('true');
    const { el } = render({ icon: set.iconBell, label: 'Avisos' });
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Avisos');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('todos los iconos tienen dibujo', () => {
    for (const icon of Object.values(set)) expect(icon.body ?? icon.detail).toMatch(/^[Mm]/);
  });
});
