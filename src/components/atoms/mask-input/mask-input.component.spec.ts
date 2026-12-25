import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { INPUT_MASKS, MaskInputComponent } from './mask-input.component';
import { applyMask, caretAfter, parseMasked, unmask } from './mask';

describe('máscara', () => {
  const { cedulaDO } = INPUT_MASKS;

  it('pone los separadores, y no el que sigue al último carácter', () => {
    expect(applyMask('00112345678', cedulaDO)).toBe('001-1234567-8');
    expect(applyMask('001', cedulaDO)).toBe('001');
    expect(applyMask('0011', cedulaDO)).toBe('001-1');
  });

  it('descarta lo que no cabe y pasa las letras a mayúscula', () => {
    expect(unmask('001-abc-12', cedulaDO)).toBe('00112');
    expect(unmask('a1234567890', INPUT_MASKS.plate)).toBe('A123456');
  });

  it('no confunde un separador que es un número con lo escrito', () => {
    expect(parseMasked('+1 809', '+1 ###')).toBe('809');
    expect(parseMasked('809', '+1 ###')).toBe('809');
    expect(applyMask('809', '+1 ###')).toBe('+1 809');
  });

  it('coloca el cursor después del carácter escrito', () => {
    expect(caretAfter('001-12', cedulaDO, 3)).toBe(3);
    expect(caretAfter('001-12', cedulaDO, 4)).toBe(5);
  });
});

@Component({
  imports: [MaskInputComponent, ReactiveFormsModule],
  template: `
    <ui-mask-input label="Cédula" [mask]="mask" [formControl]="raw" />
    <ui-mask-input label="Tarjeta" mask="####-####" keepMask [formControl]="kept" />
  `,
})
class Host {
  readonly mask = INPUT_MASKS.cedulaDO;
  readonly raw = new FormControl('00112345678');
  readonly kept = new FormControl('1234-5');
}

describe('MaskInputComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const [first, second] = [...fixture.nativeElement.querySelectorAll('input')];
    const type = (input: HTMLInputElement, text: string, caret = text.length) => {
      input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      input.value = text;
      input.setSelectionRange(caret, caret);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    return { fixture, host: fixture.componentInstance, first, second, type };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('muestra el valor con formato y guarda solo los caracteres', () => {
    const { host, first, type } = create();
    expect(first.value).toBe('001-1234567-8');
    expect(first.inputMode || first.getAttribute('inputmode')).toBe('numeric');
    type(first, '40212');
    expect(first.value).toBe('402-12');
    expect(host.raw.value).toBe('40212');
  });

  it('con keepMask guarda lo que se ve', () => {
    const { host, second, type } = create();
    expect(second.value).toBe('1234-5');
    type(second, '1234567');
    expect(host.kept.value).toBe('1234-567');
  });

  it('un carácter que no cabe desaparece del campo aunque el valor no cambie', () => {
    const { host, first, type } = create();
    type(first, '402');
    type(first, '402x');
    expect(first.value).toBe('402');
    expect(host.raw.value).toBe('402');
  });

  it('al corregir en medio, el cursor no salta al final', () => {
    const { first, type } = create();
    // Se escribió un 9 después de «00».
    type(first, '0091-1234567-8', 3);
    expect(first.value).toBe('009-1123456-7');
    expect(first.selectionStart).toBe(3);
  });

  it('avisa de que falta algo solo al salir', () => {
    const { fixture, first, type } = create();
    type(first, '402');
    expect(fixture.nativeElement.textContent).not.toContain('Faltan');
    first.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Faltan caracteres');
  });
});
