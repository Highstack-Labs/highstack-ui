import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DatepickerComponent } from '../atoms/datepicker/datepicker.component';
import { DrawerComponent } from '../atoms/drawer/drawer.component';
import { ModalComponent } from '../atoms/modal/modal.component';
import { OptionComponent, SelectComponent } from '../atoms/select/select.component';

const FIELDS = `
  <ui-select id="uno"><ui-option value="a">A</ui-option></ui-select>
  <ui-select id="dos"><ui-option value="b">B</ui-option></ui-select>
  <ui-datepicker id="fecha" />
  <button id="cancelar" (click)="open.set(false)">Cancelar</button>
`;
const imports = [
  DatepickerComponent,
  DrawerComponent,
  ModalComponent,
  OptionComponent,
  SelectComponent,
];

@Component({ imports, template: `<ui-drawer [(open)]="open">${FIELDS}</ui-drawer>` })
class DrawerHost {
  readonly open = signal(true);
}

@Component({ imports, template: `<ui-modal [(open)]="open">${FIELDS}</ui-modal>` })
class ModalHost {
  readonly open = signal(true);
}

describe.each([
  ['drawer', DrawerHost],
  ['modal', ModalHost],
])('paneles flotantes dentro de un %s', (_name, host) => {
  function create() {
    const fixture = TestBed.createComponent<DrawerHost | ModalHost>(host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const get = (id: string) => document.querySelector<HTMLElement>(`button#${id}`)!;
    const click = (el: Element) => {
      (el as HTMLElement).click();
      fixture.detectChanges();
    };
    const isOpen = (id: string) => get(id).getAttribute('aria-expanded') === 'true';
    return { fixture, get, click, isOpen };
  }

  afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

  it('abrir un select cierra el que estaba abierto', () => {
    const { get, click, isOpen } = create();
    click(get('uno'));
    expect(isOpen('uno')).toBe(true);
    click(get('dos'));
    expect(isOpen('uno')).toBe(false);
    expect(isOpen('dos')).toBe(true);
  });

  it('abrir un calendario cierra el select', () => {
    const { get, click, isOpen } = create();
    click(get('uno'));
    click(document.querySelector('ui-datepicker [data-trigger]')!);
    expect(isOpen('uno')).toBe(false);
  });

  it.each(['cancelar', 'X'])('cerrar el diálogo con «%s» cierra también el select', (how) => {
    const { fixture, get, click, isOpen } = create();
    const trigger = get('uno');
    click(trigger);
    expect(isOpen('uno')).toBe(true);
    click(how === 'X' ? document.querySelector('[aria-label="Cerrar"]')! : get('cancelar'));
    expect(fixture.componentInstance.open()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('elegir una opción sigue funcionando y no cierra el diálogo', () => {
    const { fixture, get, click, isOpen } = create();
    click(get('uno'));
    click(
      [...document.querySelectorAll('[role="option"]')].find((o) => o.textContent?.includes('A'))!,
    );
    expect(isOpen('uno')).toBe(false);
    expect(get('uno').textContent).toContain('A');
    expect(fixture.componentInstance.open()).toBe(true);
  });
});
