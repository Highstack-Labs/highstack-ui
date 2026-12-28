import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from '../button/button.component';
import {
  DropdownComponent,
  DropdownItemComponent,
  DropdownTriggerDirective,
} from '../dropdown/dropdown.component';
import { ButtonGroupComponent } from './button-group.component';

@Component({
  imports: [
    ButtonComponent,
    ButtonGroupComponent,
    DropdownComponent,
    DropdownItemComponent,
    DropdownTriggerDirective,
  ],
  template: `
    <ui-button-group ariaLabel="Guardar">
      <ui-button (click)="log('guardar')">Guardar</ui-button>
      <ui-dropdown>
        <ui-button uiDropdownTrigger size="icon-sm" aria-label="Más opciones">v</ui-button>
        <ui-dropdown-item (select)="log('copia')">Guardar una copia</ui-dropdown-item>
      </ui-dropdown>
    </ui-button-group>
  `,
})
class Host {
  readonly calls = signal<string[]>([]);
  log(call: string) {
    this.calls.update((calls) => [...calls, call]);
  }
}

describe('ButtonGroupComponent', () => {
  it('es un grupo con nombre: la acción principal y el menú funcionan por separado', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role=group]')?.getAttribute('aria-label')).toBe('Guardar');

    const [save, more] = el.querySelectorAll('button');
    save.click();
    expect(more.getAttribute('aria-haspopup')).toBe('menu');
    more.click();
    fixture.detectChanges();
    document.querySelector<HTMLElement>('[role=menuitem]')!.click();
    expect(fixture.componentInstance.calls()).toEqual(['guardar', 'copia']);
  });
});
