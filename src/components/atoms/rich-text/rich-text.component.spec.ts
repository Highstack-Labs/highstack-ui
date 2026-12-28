import { TestBed } from '@angular/core/testing';
import { RichTextComponent, RichTextViewComponent } from './rich-text.component';
import { safeUrl, sanitizeHtml } from './sanitize';

describe('limpiar HTML', () => {
  it('quita scripts, manejadores, estilos y clases', () => {
    expect(
      sanitizeHtml(
        '<p class="x" style="color:red" onclick="hack()">Hola <script>hack()</script><img src=x onerror=hack()> tú</p>',
      ),
    ).toBe('<p>Hola  tú</p>');
    expect(sanitizeHtml('<svg><a href="javascript:x"><text>no</text></a></svg><p>sí</p>')).toBe(
      '<p>sí</p>',
    );
  });

  it('unifica etiquetas y desenvuelve lo que sobra', () => {
    expect(sanitizeHtml('<div><b>uno</b></div>')).toBe('<p><strong>uno</strong></p>');
    expect(sanitizeHtml('<div><p>uno</p><p><span>dos</span></p></div>')).toBe(
      '<p>uno</p><p>dos</p>',
    );
    expect(sanitizeHtml('<h1>Título</h1><table><tr><td>celda</td></tr></table>')).toBe(
      '<h2>Título</h2><p>celda</p>',
    );
  });

  it('el texto suelto pasa a un párrafo', () => {
    expect(sanitizeHtml('Hola <b>tú</b><ul><li>uno</li></ul> fin')).toBe(
      '<p>Hola <strong>tú</strong></p><ul><li>uno</li></ul><p> fin</p>',
    );
  });

  it('sin texto queda vacío', () => {
    expect(sanitizeHtml('<p><br></p>')).toBe('');
  });

  it('solo conserva enlaces que se pueden abrir sin riesgo', () => {
    expect(safeUrl('ejemplo.com/a')).toBe('https://ejemplo.com/a');
    expect(safeUrl('/clientes')).toBe('/clientes');
    expect(safeUrl('mailto:ana@nube.mx')).toBe('mailto:ana@nube.mx');
    for (const bad of [
      'javascript:alert(1)',
      ' JavaScript:alert(1)',
      'java\tscript:alert(1)',
      'data:text/html,x',
      '//malo.com',
      'hola',
    ]) {
      expect(safeUrl(bad)).toBe('');
    }
    expect(sanitizeHtml('<p><a href="javascript:x">clic</a></p>')).toBe('<p>clic</p>');
    expect(sanitizeHtml('<p><a href="https://a.com" onclick="x">a</a></p>')).toBe(
      '<p><a href="https://a.com" rel="noopener noreferrer" target="_blank">a</a></p>',
    );
  });
});

describe('RichTextComponent', () => {
  const exec = vi.fn();
  beforeEach(() => {
    exec.mockReset();
    // jsdom no tiene execCommand: aquí basta con saber qué se le pide.
    Object.assign(document, { execCommand: exec, queryCommandState: () => false });
  });
  afterEach(() => (document.body.innerHTML = ''));

  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(RichTextComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const editor = el.querySelector<HTMLElement>('[role=textbox]')!;
    const button = (name: string) => el.querySelector<HTMLElement>(`[aria-label="${name}"]`)!;
    return { fixture, el, editor, button, value: () => fixture.componentInstance.value() };
  }

  it('pinta el valor limpio, y lo que se escribe sale limpio', () => {
    const { editor, value } = create({ value: '<p onclick="x">Hola</p>' });
    expect(editor.innerHTML).toBe('<p>Hola</p>');
    editor.innerHTML = '<div style="x">Adiós</div>';
    editor.dispatchEvent(new Event('input'));
    expect(value()).toBe('<p>Adiós</p>');
  });

  it('no repinta mientras se escribe, pero sí si el valor cambia desde fuera', () => {
    const { fixture, editor } = create();
    editor.innerHTML = '<p>uno</p>';
    const paragraph = editor.firstChild;
    editor.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(editor.firstChild).toBe(paragraph);
    fixture.componentRef.setInput('value', '<p>dos</p>');
    fixture.detectChanges();
    expect(editor.textContent).toBe('dos');
  });

  it('los botones y los atajos dan formato', () => {
    const { button, editor } = create();
    button('Negrita').click();
    expect(exec).toHaveBeenCalledWith('bold', false, undefined);
    button('Título').click();
    expect(exec).toHaveBeenCalledWith('formatBlock', false, '<h2>');
    const event = new KeyboardEvent('keydown', { key: 'i', metaKey: true, cancelable: true });
    editor.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(exec).toHaveBeenCalledWith('italic', false, undefined);
  });

  it('pegar pierde los estilos de donde venía', () => {
    const { editor } = create();
    const event = new Event('paste', { cancelable: true });
    const data: Record<string, string> = { 'text/html': '<p style="x"><b>Hola</b></p>' };
    Object.assign(event, { clipboardData: { getData: (type: string) => data[type] ?? '' } });
    editor.dispatchEvent(event);
    expect(exec).toHaveBeenCalledWith('insertHTML', false, '<p><strong>Hola</strong></p>');
  });

  it('un enlace que no es seguro no se aplica, y dice por qué', () => {
    const { fixture, el, button } = create();
    button('Enlace').click();
    fixture.detectChanges();
    const input = el.querySelector('input')!;
    expect(document.activeElement).toBe(input);
    input.value = 'javascript:alert(1)';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Aplicar'))!.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Escribe una dirección completa');
    expect(exec).not.toHaveBeenCalledWith('createLink', expect.anything(), expect.anything());
  });

  it('de solo lectura no muestra la barra ni deja escribir', () => {
    const { el, editor } = create({ readonly: true });
    expect(el.querySelector('[role=toolbar]')).toBeNull();
    expect(editor.getAttribute('contenteditable')).toBe('false');
  });
});

describe('RichTextViewComponent', () => {
  it('limpia lo que muestra', () => {
    const fixture = TestBed.createComponent(RichTextViewComponent);
    fixture.componentRef.setInput('html', '<p>Hola<img src=x onerror=hack()></p>');
    fixture.detectChanges();
    expect(fixture.nativeElement.innerHTML).toBe('<p>Hola</p>');
  });
});
