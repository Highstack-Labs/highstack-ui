import { TestBed } from '@angular/core/testing';
import { SeparatorComponent } from './separator.component';

describe('SeparatorComponent', () => {
  it('es decorativo salvo que se diga lo contrario', () => {
    const fixture = TestBed.createComponent(SeparatorComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.getAttribute('aria-hidden')).toBe('true');

    fixture.componentRef.setInput('decorative', false);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();
    expect(el.getAttribute('role')).toBe('separator');
    expect(el.getAttribute('aria-orientation')).toBe('vertical');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });
});
