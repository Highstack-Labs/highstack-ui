import { TestBed } from '@angular/core/testing';
import { DemoDocumentsComponent } from './demo-documents.component';

describe('DemoDocumentsComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(DemoDocumentsComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const click = (text: string) => {
      const found = [...el.querySelectorAll<HTMLElement>('button, [role=treeitem]')].filter((b) =>
        b.textContent?.trim().startsWith(text),
      );
      found.at(-1)!.click();
      fixture.detectChanges();
    };
    const files = () =>
      [...el.querySelectorAll('[uiDropdownContextTrigger] p.font-medium')].map((p) =>
        p.textContent?.trim(),
      );
    return { fixture, el, click, files };
  }

  it('una carpeta muestra también lo de las que tiene dentro', () => {
    const { click, files } = create();
    expect(files()).toHaveLength(4);

    click('Contratos');
    expect(files()).toEqual(['Contrato Café Nube.pdf', 'Contrato Clínica Alba.pdf']);

    click('Archivo');
    expect(files()).toEqual([]);
  });

  it('cancelar la edición deja la nota como estaba', () => {
    const { el, click } = create();
    const note = () => el.querySelector('ui-rich-text-view')?.innerHTML;
    const before = note();

    click('Editar');
    expect(note()).toBeUndefined();
    click('Cancelar');
    expect(note()).toBe(before);
  });
});
