import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LabelComponent } from './label.component';

@Component({
  imports: [LabelComponent],
  template: `<ui-label for="nombre" required>Nombre</ui-label><input id="nombre" />`,
})
class Host {}

describe('LabelComponent', () => {
  it('nombra a su campo y marca que es obligatorio', () => {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.labels?.[0].textContent?.replace(/\s+/g, '')).toBe('Nombre*');
    fixture.nativeElement.remove();
  });
});
