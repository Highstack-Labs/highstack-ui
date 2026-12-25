import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SelectionBarComponent } from './selection-bar.component';

@Component({
  imports: [SelectionBarComponent],
  template: `
    <button id="row">Fila</button>
    <ui-selection-bar
      [count]="count()"
      [total]="total()"
      (clear)="count.set(0)"
      (selectAll)="count.set(total()!)"
    >
      <button id="action">Eliminar</button>
    </ui-selection-bar>
  `,
})
class HostComponent {
  readonly count = signal(0);
  readonly total = signal<number | null>(null);
}

describe('SelectionBarComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const set = (count: number, total: number | null = null) => {
      fixture.componentInstance.count.set(count);
      fixture.componentInstance.total.set(total);
      fixture.detectChanges();
    };
    const button = (text: string) =>
      [...el.querySelectorAll('button')].find(
        (b) => b.textContent?.includes(text) || b.getAttribute('aria-label') === text,
      );
    return { fixture, el, set, button, host: fixture.componentInstance };
  }

  it('solo aparece con algo seleccionado, y lo anuncia', () => {
    const { el, set, button } = create();
    const live = el.querySelector('[aria-live]')!;
    expect(button('Eliminar')).toBeUndefined();
    expect(live.textContent).toBe('');
    set(1);
    expect(button('Eliminar')).toBeDefined();
    expect(el.querySelector('[aria-live]')).toBe(live);
    expect(live.textContent).toBe('1 seleccionado');
    set(3);
    expect(live.textContent).toBe('3 seleccionados');
  });

  it('ofrece elegir todos solo si faltan', () => {
    const { fixture, set, button, host } = create();
    set(2);
    expect(button('Seleccionar los')).toBeUndefined();
    set(2, 24);
    button('Seleccionar los 24')!.click();
    fixture.detectChanges();
    expect(host.count()).toBe(24);
    expect(button('Seleccionar los')).toBeUndefined();
  });

  it('al quitar la selección, el foco vuelve a donde estaba', () => {
    const { fixture, el, set, button } = create();
    document.body.append(el);
    set(2);
    const row = el.querySelector<HTMLElement>('#row')!;
    row.focus();
    button('Quitar selección')!.focus();
    button('Quitar selección')!.click();
    fixture.detectChanges();
    expect(button('Quitar selección')).toBeUndefined();
    expect(document.activeElement).toBe(row);
    el.remove();
  });
});
