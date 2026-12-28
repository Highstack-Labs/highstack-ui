import { highlight } from './highlight';

const join = (code: string, lang: string) =>
  highlight(code, lang)
    .map((t) => t.text)
    .join('');

describe('highlight', () => {
  it('conserva el código original intacto', () => {
    const html = `<!-- nota -->\n<ui-button variant="ghost" (click)="go()">Ir</ui-button>`;
    const ts = `import { A } from 'x'; // fin\nconst url = 'https://a.b';`;
    expect(join(html, 'html')).toBe(html);
    expect(join(ts, 'typescript')).toBe(ts);
  });

  it('clasifica etiquetas, cadenas y comentarios', () => {
    expect(highlight(`<ui-badge color="success"> <!-- x -->`, 'html')).toEqual([
      { type: 'keyword', text: '<ui-badge' },
      { type: 'plain', text: ' color=' },
      { type: 'string', text: '"success"' },
      { type: 'keyword', text: '>' },
      { type: 'plain', text: ' ' },
      { type: 'comment', text: '<!-- x -->' },
    ]);
  });

  it('deja como texto plano los lenguajes sin reglas', () => {
    expect(highlight('npm install "x"', 'bash')).toEqual([
      { type: 'plain', text: 'npm install "x"' },
    ]);
  });
});
