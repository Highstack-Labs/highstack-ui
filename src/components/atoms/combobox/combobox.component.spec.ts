import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { ComboboxComponent, ComboboxOption } from './combobox.component';
import { ModalComponent } from '../modal/modal.component';
import { PopoverComponent, PopoverTriggerDirective } from '../popover/popover.component';

const COUNTRIES: ComboboxOption[] = [
  { value: 'mx', label: 'México' },
  { value: 'co', label: 'Colombia', description: 'Bogotá' },
  { value: 'cu', label: 'Cuba', disabled: true },
  { value: 'cl', label: 'Chile' },
];

afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

/** Acciones y consultas sobre el combobox del fixture; el panel vive fuera, en el body. */
function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const box = document.querySelector<HTMLInputElement>('[role="combobox"]')!;
  const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];
  const tags = () => [...document.querySelectorAll<HTMLButtonElement>('[data-tag]')];
  return {
    box,
    options,
    tags,
    labels: () => options().map((o) => o.querySelector('span > span')!.textContent!.trim()),
    active: () =>
      document.getElementById(box.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim(),
    isOpen: () => box.getAttribute('aria-expanded') === 'true',
    type(text: string) {
      box.focus();
      box.value = text;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    },
    press(key: string, target: HTMLElement = box) {
      if (target === box) box.focus();
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    },
    click(target: HTMLElement) {
      target.click();
      fixture.detectChanges();
    },
    button: (name: string) => document.querySelector<HTMLButtonElement>(`[data-${name}]`)!,
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ComboboxComponent);
  for (const [name, value] of Object.entries({ options: COUNTRIES, ...inputs })) {
    fixture.componentRef.setInput(name, value);
  }
  return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
}

describe('ComboboxComponent — opción simple', () => {
  it('filtra sin distinguir acentos ni mayúsculas, también por descripción', () => {
    const c = create();
    c.type('MEXI');
    expect(c.labels()).toEqual(['México']);
    c.type('bogota');
    expect(c.labels()).toEqual(['Colombia']);
  });

  it('elige con el teclado y muestra la etiqueta, con el foco siempre en el campo', () => {
    const c = create();
    c.type('chi');
    expect(c.active()).toBe('Chile');

    const enter = c.press('Enter');

    expect(enter.defaultPrevented).toBe(true); // no envía el formulario
    expect(c.cmp.value()).toBe('cl');
    expect(c.box.value).toBe('Chile');
    expect(c.isOpen()).toBe(false);
    expect(document.activeElement).toBe(c.box);
  });

  it('con la lista cerrada, Enter queda libre para enviar el formulario', () => {
    expect(create().press('Enter').defaultPrevented).toBe(false);
  });

  it('las flechas abren, saltan las deshabilitadas y dan la vuelta', () => {
    const c = create();
    c.press('ArrowDown');
    expect(c.isOpen()).toBe(true);
    expect(c.active()).toBe('México');

    c.press('ArrowDown');
    c.press('ArrowDown'); // Cuba está deshabilitada
    expect(c.active()).toBe('Chile');
    c.press('ArrowDown');
    expect(c.active()).toBe('México');
    c.press('ArrowUp');
    expect(c.active()).toBe('Chile');
  });

  it('Inicio, Fin y AvPág se detienen en los extremos', () => {
    const c = create();
    c.press('ArrowDown');
    c.press('End');
    expect(c.active()).toBe('Chile');
    c.press('PageDown');
    expect(c.active()).toBe('Chile');
    c.press('Home');
    expect(c.active()).toBe('México');
  });

  it('abre con clic sobre la opción ya elegida, y sin elección no resalta ninguna', () => {
    const c = create({ value: 'cl' });
    c.click(c.box);
    expect(c.options()).toHaveLength(4);
    expect(c.active()).toBe('Chile');

    c.press('Escape');
    c.click(c.button('clear'));
    c.click(c.box);
    expect(c.active()).toBeUndefined();
  });

  it('una opción deshabilitada no se puede elegir', () => {
    const c = create();
    c.click(c.box);
    c.click(c.options()[2]);
    expect(c.cmp.value()).toBe('');
  });

  it('al salir sin elegir recupera la etiqueta; al vaciar el campo borra el valor', () => {
    const c = create({ value: 'mx' });
    c.type('zzz');
    c.box.blur();
    c.fixture.detectChanges();
    expect(c.box.value).toBe('México');
    expect(c.isOpen()).toBe(false);

    c.type('');
    expect(c.cmp.value()).toBe('');
  });

  it('sin clearable no hay × y vaciar el campo conserva el valor', () => {
    const c = create({ value: 'mx', clearable: false });
    expect(c.button('clear')).toBeNull();
    c.type('');
    c.press('Escape');
    expect(c.cmp.value()).toBe('mx');
    expect(c.box.value).toBe('México');
  });

  it('deshabilitado o de solo lectura no abre ni deja borrar', () => {
    for (const state of ['disabled', 'readonly']) {
      const c = create({ value: 'mx', [state]: true });
      c.press('ArrowDown');
      c.click(c.box);
      expect(c.isOpen()).toBe(false);
      expect(c.button('clear')).toBeNull();
      c.fixture.destroy();
    }
  });
});

describe('ComboboxComponent — opción múltiple', () => {
  it('sigue abierto al elegir, limpia la búsqueda y alterna lo ya elegido', () => {
    const c = create({ multiple: true, value: [] });
    c.type('chi');
    c.press('Enter');
    expect(c.cmp.value()).toEqual(['cl']);
    expect(c.isOpen()).toBe(true);
    expect(c.box.value).toBe('');
    expect(c.active()).toBe('Chile');

    c.click(c.options()[0]);
    expect(c.cmp.value()).toEqual(['cl', 'mx']);
    c.click(c.options()[3]);
    expect(c.cmp.value()).toEqual(['mx']);
  });

  it('cada etiqueta se quita con su ×, y Retroceso quita la última solo sin texto', () => {
    const c = create({ multiple: true, value: ['mx', 'co', 'cl'] });
    expect(c.tags().map((t) => t.getAttribute('aria-label'))).toEqual([
      'Quitar México',
      'Quitar Colombia',
      'Quitar Chile',
    ]);
    c.click(c.tags()[0]);
    expect(c.cmp.value()).toEqual(['co', 'cl']);

    c.type('a');
    c.press('Backspace');
    expect(c.cmp.value()).toEqual(['co', 'cl']);
    c.type('');
    c.press('Backspace');
    expect(c.cmp.value()).toEqual(['co']);
  });

  it('las flechas recorren las etiquetas y al quitar una el foco pasa a la vecina', () => {
    const c = create({ multiple: true, value: ['mx', 'co', 'cl'] });
    c.press('ArrowLeft');
    expect(document.activeElement).toBe(c.tags()[2]);
    c.press('ArrowLeft', c.tags()[2]);
    c.press('Delete', c.tags()[1]);
    expect(c.cmp.value()).toEqual(['mx', 'cl']);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Quitar Chile');

    c.press('ArrowRight', c.tags()[1]);
    expect(document.activeElement).toBe(c.box);
  });

  it('la × borra todo y emite una lista vacía', () => {
    const c = create({ multiple: true, value: ['mx', 'co'] });
    c.click(c.button('clear'));
    expect(c.cmp.value()).toEqual([]);
  });
});

describe('ComboboxComponent — carga, vacío y búsqueda remota', () => {
  it('muestra y anuncia que no hay resultados', () => {
    const c = create();
    c.type('zzz');
    const message = 'Sin resultados para «zzz»';
    expect(document.querySelector('[data-ui-overlay-root]')?.textContent).toContain(message);
    expect(c.fixture.nativeElement.querySelector('[role="status"]').textContent).toBe(message);
    expect(c.box.getAttribute('aria-controls')).toBeNull();
  });

  it('cargando reemplaza la lista y Enter no elige nada', () => {
    const c = create({ loading: true });
    c.type('chi');
    expect(c.options()).toHaveLength(0);
    expect(document.querySelector('[data-ui-overlay-root]')?.textContent).toContain('Cargando…');
    c.press('Enter');
    expect(c.cmp.value()).toBe('');
  });

  it('con filter=false avisa lo escrito, no filtra y recuerda la etiqueta de lo elegido', () => {
    const c = create({ filter: false });
    const searches: string[] = [];
    c.cmp.searchChange.subscribe((q) => searches.push(q));

    c.type('chi');
    expect(c.options()).toHaveLength(4);
    c.click(c.options()[3]);
    expect(searches).toEqual(['chi', '']);

    c.fixture.componentRef.setInput('options', [{ value: 'pe', label: 'Perú' }]);
    c.fixture.detectChanges();
    expect(c.box.value).toBe('Chile');
  });
});

describe('ComboboxComponent — accesibilidad', () => {
  it('relaciona label, ayuda, error y lista con el campo', () => {
    const c = create({ label: 'País', hint: 'Donde vives', required: true });
    const describedBy = () =>
      document.getElementById(c.box.getAttribute('aria-describedby')!)?.textContent?.trim();
    expect(c.fixture.nativeElement.querySelector('label').htmlFor).toBe(c.box.id);
    expect(c.box.getAttribute('aria-required')).toBe('true');
    expect(describedBy()).toBe('Donde vives');

    c.fixture.componentRef.setInput('error', 'Elige un país');
    c.fixture.detectChanges();
    expect(describedBy()).toBe('Elige un país');
    expect(c.box.getAttribute('aria-invalid')).toBe('true');

    c.press('ArrowDown');
    const list = document.getElementById(c.box.getAttribute('aria-controls')!)!;
    expect(list.getAttribute('role')).toBe('listbox');
    expect(list.getAttribute('aria-label')).toBe('País');
  });
});

@Component({
  imports: [ComboboxComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-combobox [options]="options" [formField]="signalForm.country" />
    } @else if (kind() === 'signal-multiple') {
      <ui-combobox multiple [options]="options" [formField]="signalForm.visited" />
    } @else if (kind() === 'reactive') {
      <ui-combobox multiple [options]="options" [formControl]="control" />
    } @else {
      <ui-combobox [options]="options" [(value)]="single" />
      <ui-combobox multiple [options]="options" [(value)]="many" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly options = COUNTRIES;
  readonly model = signal({ country: '', visited: ['mx'] });
  readonly signalForm = form(this.model, (path) => {
    required(path.country, { message: 'Elige un país' });
  });
  readonly control = new FormControl<string[]>(['mx'], { nonNullable: true });
  // Con strictTemplates, compilar esta plantilla ya comprueba los tipos de cada modo.
  readonly single = signal('mx');
  readonly many = signal<string[]>(['co', 'cl']);
}

describe('ComboboxComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: enlaza el valor y muestra el error solo tras salir del campo', () => {
    const c = host('signal');
    expect(c.fixture.nativeElement.textContent).not.toContain('Elige un país');

    c.box.focus();
    c.box.blur();
    c.fixture.detectChanges();
    expect(c.fixture.nativeElement.textContent).toContain('Elige un país');

    c.type('chi');
    c.press('Enter');
    expect(c.cmp.model().country).toBe('cl');
    expect(c.cmp.signalForm().valid()).toBe(true);
  });

  it('Signal Forms con lista', () => {
    const c = host('signal-multiple');
    expect(c.tags()).toHaveLength(1);
    c.type('chi');
    c.press('Enter');
    expect(c.cmp.model().visited).toEqual(['mx', 'cl']);
  });

  it('Reactive Forms: lee, escribe, marca touched, deshabilita y reinicia', () => {
    const c = host('reactive');
    expect(c.tags()).toHaveLength(1);
    c.type('chi');
    c.press('Enter');
    expect(c.cmp.control.value).toEqual(['mx', 'cl']);
    expect(c.cmp.control.touched).toBe(false);
    c.box.blur();
    expect(c.cmp.control.touched).toBe(true);

    c.cmp.control.reset();
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.tags()).toHaveLength(1);
    expect(c.box.disabled).toBe(true);
  });

  it('[(value)] en simple y en múltiple', () => {
    const c = host('value');
    expect(c.box.value).toBe('México');
    expect(c.tags()).toHaveLength(2);
    c.click(c.tags()[0]);
    expect(c.cmp.many()).toEqual(['cl']);
  });
});

@Component({
  imports: [ComboboxComponent, ModalComponent, PopoverComponent, PopoverTriggerDirective],
  template: `
    @if (inModal) {
      <ui-modal [(open)]="open"><ui-combobox [options]="options" /></ui-modal>
    } @else {
      <ui-popover>
        <button uiPopoverTrigger>Abrir</button>
        <ui-combobox multiple [options]="options" [(value)]="many" />
      </ui-popover>
    }
  `,
})
class OverlayHost {
  inModal = true;
  readonly open = signal(true);
  readonly options = COUNTRIES;
  readonly many = signal<string[]>([]);
}

describe('ComboboxComponent — dentro de otros paneles', () => {
  it('Escape cierra primero la lista y después el modal', () => {
    const fixture = TestBed.createComponent(OverlayHost);
    const c = driver(fixture);
    c.press('ArrowDown');
    expect(document.querySelector('[data-ui-overlay-root] [role="listbox"]')).not.toBeNull();

    c.press('Escape');
    expect(c.isOpen()).toBe(false);
    expect(fixture.componentInstance.open()).toBe(true);

    c.press('Escape');
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('elegir no cierra el popover y la lista queda por encima de él', () => {
    const fixture = TestBed.createComponent(OverlayHost);
    fixture.componentInstance.inModal = false;
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[uiPopoverTrigger]').click();
    const c = driver(fixture);

    c.click(c.box);
    const root = document.querySelector('[data-ui-overlay-root]')!;
    expect(root.lastElementChild!.querySelector('[role="listbox"]')).not.toBeNull();

    c.click(c.options()[0]);
    expect(fixture.componentInstance.many()).toEqual(['mx']);
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });
});
