import { TestBed } from '@angular/core/testing';
import { AlertComponent, AlertVariant } from './alert.component';

describe('AlertComponent', () => {
  function create(variant: AlertVariant) {
    const fixture = TestBed.createComponent(AlertComponent);
    fixture.componentRef.setInput('variant', variant);
    fixture.componentRef.setInput('type', 'error');
    fixture.detectChanges();
    return fixture;
  }
  const iconFill = (el: HTMLElement) =>
    el.querySelector('svg[uiNoticeIcon] g')?.getAttribute('fill');

  it('rellena el ícono solo en plain', () => {
    expect(iconFill(create('plain').nativeElement)).toBe('currentColor');
    expect(iconFill(create('soft').nativeElement)).toBe('none');
    expect(iconFill(create('solid').nativeElement)).toBe('none');
  });

  it('emite close solo cuando es cerrable', () => {
    const fixture = create('soft');
    const closed = vi.fn();
    fixture.componentInstance.close.subscribe(closed);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();

    fixture.componentRef.setInput('closable', true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();

    expect(closed).toHaveBeenCalledOnce();
  });
});
