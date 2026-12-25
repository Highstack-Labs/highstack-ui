import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataItemComponent, DataListComponent } from './data-list.component';

@Component({
  imports: [DataListComponent, DataItemComponent],
  template: `
    <ui-data-list>
      <ui-data-item label="Correo" value="ana@cafenube.mx" copyable />
      <ui-data-item label="Saldo" [value]="0" />
      <ui-data-item label="Teléfono" />
      <ui-data-item label="Código" copyable><b>AB-12</b></ui-data-item>
    </ui-data-list>
  `,
})
class Host {}

describe('DataListComponent', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>();

  function create() {
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const items = [...fixture.nativeElement.querySelectorAll('[role=listitem]')] as HTMLElement[];
    const content = (i: number) => items[i].querySelector<HTMLElement>('.peer')!;
    return { fixture, items, content };
  }

  beforeEach(() => {
    writeText.mockReset().mockResolvedValue();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('muestra cada dato con su nombre', () => {
    const { items } = create();
    expect(items.length).toBe(4);
    expect(items[0].textContent).toContain('Correo');
    expect(items[0].textContent).toContain('ana@cafenube.mx');
  });

  it('un cero es un dato, no un hueco', () => {
    expect(create().content(1).textContent).toBe('0');
  });

  it('sin valor ni contenido deja la caja vacía, para que se vea el guion', () => {
    const { content } = create();
    expect(content(2).matches(':empty')).toBe(true);
    expect(content(3).matches(':empty')).toBe(false);
  });

  it('copia el valor, o el texto del contenido, y lo anuncia', async () => {
    const { fixture, items } = create();
    items[0].querySelector('button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith('ana@cafenube.mx');
    expect(items[0].querySelector('[aria-live]')!.textContent).toBe('Copiado');

    items[3].querySelector('button')!.click();
    expect(writeText).toHaveBeenLastCalledWith('AB-12');
  });

  it('si el navegador no deja copiar, no dice que copió', async () => {
    writeText.mockRejectedValue(new Error('denegado'));
    const { fixture, items } = create();
    items[0].querySelector('button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(items[0].querySelector('[aria-live]')!.textContent).toBe('');
  });
});
