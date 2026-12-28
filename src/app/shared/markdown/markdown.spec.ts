import { TestBed } from '@angular/core/testing';
import { parseInline, parseMarkdown } from './markdown';
import { MarkdownComponent } from './markdown.component';

describe('parseInline', () => {
  it('separa código, negrita y enlaces, también anidados', () => {
    expect(parseInline('Usa `ui*` y **el `size`** de [aquí](https://a.b).')).toEqual([
      { text: 'Usa ' },
      { text: 'ui*', code: true },
      { text: ' y ' },
      { text: 'el ', bold: true },
      { text: 'size', code: true, bold: true },
      { text: ' de ' },
      { text: 'aquí', href: 'https://a.b' },
      { text: '.' },
    ]);
  });
});

describe('parseMarkdown', () => {
  it('lo que hay dentro de un bloque de código no se interpreta', () => {
    expect(parseMarkdown('```ts\n# no es título\n\n- ni lista\n```')).toEqual([
      { type: 'code', lang: 'ts', code: '# no es título\n\n- ni lista' },
    ]);
  });

  it('listas ordenadas y con un nivel anidado', () => {
    expect(parseMarkdown('- Uno\n  - Dentro\n- Dos\n\n1. Primero')).toEqual([
      {
        type: 'list',
        ordered: false,
        items: [
          { text: [{ text: 'Uno' }], children: [[{ text: 'Dentro' }]] },
          { text: [{ text: 'Dos' }], children: [] },
        ],
      },
      { type: 'list', ordered: true, items: [{ text: [{ text: 'Primero' }], children: [] }] },
    ]);
  });

  it('en una tabla, la barra dentro de código no parte la celda', () => {
    const [table] = parseMarkdown("| Input | Tipo |\n|---|---|\n| `size` | `'sm'|'md'` |");
    expect(table).toEqual({
      type: 'table',
      header: [[{ text: 'Input' }], [{ text: 'Tipo' }]],
      rows: [[[{ text: 'size', code: true }], [{ text: "'sm'|'md'", code: true }]]],
    });
  });

  it('los títulos repetidos tienen ids distintos', () => {
    const ids = parseMarkdown('## Botón\n\n## Botón').map((b) => b.type === 'heading' && b.id);
    expect(ids).toEqual(['boton', 'boton-2']);
  });
});

describe('MarkdownComponent', () => {
  it('pinta el contenido sin símbolos de Markdown y no ejecuta el HTML del texto', () => {
    const fixture = TestBed.createComponent(MarkdownComponent);
    const source = [
      '# Guía',
      '## Uso',
      'Con **negrita** y <img src=x>.',
      '- Uno',
      '| A | B |',
      '|---|---|',
      '| `x` | dos |',
      '```bash',
      'npm start',
      '```',
    ].join('\n');
    fixture.componentRef.setInput('blocks', parseMarkdown(source));
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('section#uso > h2')?.textContent).toBe('Uso');
    expect(el.querySelector('strong')?.textContent).toBe('negrita');
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x>');
    expect(el.querySelector('td code')?.textContent).toBe('x');
    expect(el.querySelector('pre')?.textContent).toBe('npm start');
    expect(el.textContent).not.toMatch(/\*\*|##|```/);
  });
});
