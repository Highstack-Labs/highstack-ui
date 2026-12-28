import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, minLength } from '@angular/forms/signals';
import { FileRejection, FileUploadComponent, FileUploadState } from './file-upload.component';

/** Archivo de `size` bytes, sin reservar ese espacio de verdad. */
function fake(name: string, size = 10, type = ''): File {
  const file = new File(['x'], name, { type, lastModified: 1 });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const el = fixture.nativeElement;
  const picker = el.querySelector<HTMLInputElement>('input[type=file]')!;
  const zone = el.querySelector<HTMLElement>('[data-dropzone]')!;
  return {
    el,
    picker,
    zone,
    rows: () => [...el.querySelectorAll('li')].map((li) => li.textContent!.replace(/\s+/g, ' ')),
    rejected: () => el.querySelector(':scope [role=alert]:not(p)')!.textContent!.trim(),
    removers: () => [...el.querySelectorAll<HTMLButtonElement>('[data-remove]')],
    pick(...files: File[]) {
      Object.defineProperty(picker, 'files', { value: files, configurable: true });
      picker.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    },
    drag(type: string, ...files: File[]) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { dataTransfer: { files, dropEffect: '' } });
      zone.dispatchEvent(event);
      fixture.detectChanges();
      return event as DragEvent;
    },
    click(target: HTMLElement) {
      target.click();
      fixture.detectChanges();
    },
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(FileUploadComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  const cmp = fixture.componentInstance;
  const added: string[][] = [];
  const removed: string[] = [];
  const rejections: FileRejection[][] = [];
  cmp.filesAdded.subscribe((files) => added.push(files.map((f) => f.name)));
  cmp.fileRemoved.subscribe((file) => removed.push(file.name));
  cmp.filesRejected.subscribe((list) => rejections.push(list));
  const names = () => cmp.value().map((f) => f.name);
  return { fixture, cmp, added, removed, rejections, names, ...driver(fixture) };
}

describe('FileUploadComponent — elegir y soltar', () => {
  it('con un solo archivo, el nuevo reemplaza al anterior y avisa de los dos cambios', () => {
    const c = create();
    c.pick(fake('a.pdf'));
    c.pick(fake('b.pdf'));
    expect(c.names()).toEqual(['b.pdf']);
    expect(c.added).toEqual([['a.pdf'], ['b.pdf']]);
    expect(c.removed).toEqual(['a.pdf']);
  });

  it('con multiple los suma, sin duplicar el que ya estaba', () => {
    const c = create({ multiple: true });
    c.pick(fake('a.pdf'), fake('b.pdf'));
    c.pick(fake('a.pdf'), fake('c.pdf'));
    expect(c.names()).toEqual(['a.pdf', 'b.pdf', 'c.pdf']);
    expect(c.added.at(-1)).toEqual(['c.pdf']);
  });

  it('acepta archivos soltados y marca la zona mientras se arrastra', () => {
    const c = create();
    expect(c.drag('dragover').defaultPrevented).toBe(true);
    expect(c.zone.textContent).toContain('Suelta el archivo');
    c.drag('dragleave');
    expect(c.zone.textContent).toContain('Arrastra un archivo');

    expect(c.drag('drop', fake('a.pdf')).defaultPrevented).toBe(true);
    expect(c.names()).toEqual(['a.pdf']);
  });

  it('deshabilitado o de solo lectura ignora lo soltado, sin dejar que el navegador lo abra', () => {
    for (const state of ['disabled', 'readonly']) {
      const c = create({ [state]: true, value: [fake('a.pdf')] });
      expect(c.drag('drop', fake('b.pdf')).defaultPrevented).toBe(true);
      expect(c.names()).toEqual(['a.pdf']);
      expect(c.picker.disabled).toBe(true);
      expect(c.removers()[0].disabled).toBe(true);
    }
  });
});

describe('FileUploadComponent — límites', () => {
  it('muestra los límites y rechaza por tipo, tamaño y cantidad', () => {
    const c = create({ multiple: true, accept: '.pdf', maxSize: 2048, maxFiles: 2 });
    expect(c.zone.textContent).toContain('PDF · hasta 2 KB · máximo 2 archivos');

    c.pick(
      fake('foto.png'),
      fake('grande.pdf', 2049),
      fake('justo.pdf', 2048),
      fake('b.pdf'),
      fake('c.pdf'),
    );
    expect(c.names()).toEqual(['justo.pdf', 'b.pdf']);
    expect(c.rejections[0].map((r) => [r.file.name, r.reason])).toEqual([
      ['foto.png', 'type'],
      ['grande.pdf', 'size'],
      ['c.pdf', 'count'],
    ]);
    expect(c.rejected()).toContain('Solo se acepta PDF');
    expect(c.rejected()).toContain('No se agregó: máximo 2 archivos');
  });

  it('un archivo rechazado no reemplaza al que ya estaba', () => {
    const c = create({ accept: '.pdf' });
    c.pick(fake('a.pdf'));
    c.pick(fake('b.png'));
    expect(c.names()).toEqual(['a.pdf']);
    expect(c.removed).toEqual([]);
  });

  it('el aviso se puede descartar y desaparece en el siguiente intento', () => {
    const c = create({ accept: '.pdf' });
    c.pick(fake('b.png'));
    c.click(c.removers()[0]);
    expect(c.rejected()).toBe('');

    c.pick(fake('b.png'));
    c.pick(fake('a.pdf'));
    expect(c.rejected()).toBe('');
  });
});

describe('FileUploadComponent — lista', () => {
  it('pinta el avance, el final y el error que manda la app', () => {
    const [a, b, d] = [fake('a.pdf', 1024), fake('b.pdf'), fake('d.pdf')];
    const states = new Map<File, FileUploadState>([
      [a, { progress: 41.6 }],
      [b, { progress: 100 }],
      [d, { progress: 60, error: 'Se cortó la conexión' }],
    ]);
    const c = create({ multiple: true, value: [a, b, d], states });
    expect(c.rows()[0]).toContain('1 KB · 42 %');
    expect(c.rows()[1]).toContain('Listo');
    expect(c.rows()[2]).toContain('Se cortó la conexión');
    const bars = c.el.querySelectorAll('[role=progressbar]');
    expect(bars.length).toBe(1);
    expect(bars[0].getAttribute('aria-label')).toBe('Subiendo a.pdf');
    expect(bars[0].getAttribute('aria-valuenow')).toBe('42');
  });

  it('al quitar avisa a la app y el foco pasa a la fila vecina, o a la zona si no queda ninguna', () => {
    const c = create({ multiple: true, value: [fake('a.pdf'), fake('b.pdf')] });
    document.body.append(c.el);
    c.removers()[0].focus();
    c.click(c.removers()[0]);
    expect(c.removed).toEqual(['a.pdf']);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Quitar b.pdf');

    c.click(c.removers()[0]);
    expect(c.names()).toEqual([]);
    expect(document.activeElement).toBe(c.picker);
  });
});

describe('FileUploadComponent — accesibilidad', () => {
  it('relaciona label, ayuda y error con el campo nativo', () => {
    const c = create({ label: 'Contrato', hint: 'Firmado' });
    const described = () =>
      c.el.querySelector(`#${c.picker.getAttribute('aria-describedby')}`)?.textContent?.trim();
    expect([...c.picker.labels!].map((l) => l.textContent!.trim())[0]).toBe('Contrato');
    expect(described()).toBe('Firmado');

    c.fixture.componentRef.setInput('error', 'Falta el contrato');
    c.fixture.detectChanges();
    expect(described()).toBe('Falta el contrato');
    expect(c.picker.getAttribute('aria-invalid')).toBe('true');
  });
});

@Component({
  imports: [FileUploadComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-file-upload [formField]="signalForm.files" />
    } @else if (kind() === 'reactive') {
      <ui-file-upload multiple [formControl]="control" />
    } @else {
      <ui-file-upload [(value)]="files" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly model = signal({ files: [] as File[] });
  readonly signalForm = form(this.model, (path) => {
    minLength(path.files, 1, { message: 'Sube un archivo' });
  });
  readonly control = new FormControl<File[]>([], { nonNullable: true });
  readonly files = signal<File[]>([]);
}

describe('FileUploadComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: enlaza el valor y muestra el error tras salir del campo', () => {
    const c = host('signal');
    expect(c.el.textContent).not.toContain('Sube un archivo');
    c.picker.dispatchEvent(new Event('blur'));
    c.fixture.detectChanges();
    expect(c.el.textContent).toContain('Sube un archivo');

    const file = fake('a.pdf');
    c.pick(file);
    expect(c.cmp.model().files[0]).toBe(file);
    expect(c.cmp.signalForm().valid()).toBe(true);
    expect(c.el.textContent).not.toContain('Sube un archivo');
  });

  it('Reactive Forms: lee, escribe, marca touched, reinicia y deshabilita', () => {
    const c = host('reactive');
    c.cmp.control.setValue([fake('a.pdf')]);
    c.fixture.detectChanges();
    expect(c.rows()).toHaveLength(1);

    c.pick(fake('b.pdf'));
    expect(c.cmp.control.value).toHaveLength(2);
    expect(c.cmp.control.touched).toBe(true);

    c.cmp.control.reset();
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.rows()).toHaveLength(0);
    expect(c.picker.disabled).toBe(true);
  });

  it('[(value)]', () => {
    const c = host('value');
    c.pick(fake('a.pdf'));
    expect(c.cmp.files()).toHaveLength(1);
    c.cmp.files.set([]);
    c.fixture.detectChanges();
    expect(c.rows()).toHaveLength(0);
  });
});
