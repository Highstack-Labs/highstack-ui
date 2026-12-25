import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EmptyStateComponent } from './empty-state.component';

@Component({
  imports: [EmptyStateComponent],
  template: `
    <ui-empty-state title="Sin clientes" description="Agrega el primero." />
    <ui-empty-state title="Sin resultados">
      <svg slot="icon" data-custom></svg>
      <button>Limpiar</button>
    </ui-empty-state>
  `,
})
class Host {}

describe('EmptyStateComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return [...fixture.nativeElement.querySelectorAll('ui-empty-state')] as HTMLElement[];
  }

  it('muestra título y descripción, con un ícono decorativo por defecto', () => {
    const [basic] = create();
    expect([...basic.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'Sin clientes',
      'Agrega el primero.',
    ]);
    expect(basic.querySelector('svg')?.closest('[aria-hidden=true]')).not.toBeNull();
  });

  it('proyecta ícono y botones, y omite lo que no se pasa', () => {
    const [basic, custom] = create();
    expect(custom.querySelectorAll('svg').length).toBe(1);
    expect(custom.querySelector('svg')!.hasAttribute('data-custom')).toBe(true);
    expect(custom.querySelectorAll('p').length).toBe(1);
    expect(custom.querySelector('[data-actions] button')).not.toBeNull();
    // Sin botones queda vacío de verdad, que es lo que lo oculta (`empty:hidden`).
    expect(basic.querySelector('[data-actions]')!.matches(':empty')).toBe(true);
  });

  it('no deja un atributo title, que el navegador mostraría como globo', () => {
    expect(create()[0].hasAttribute('title')).toBe(false);
  });
});
