// @ts-expect-error El proyecto no incluye los tipos de Node; solo se usa aquí.
import { readFileSync, readdirSync } from 'node:fs';

/** Etiquetas a las que el navegador les pone estilo propio. */
const NATIVE =
  /<(button|p|h[1-6]|[ou]l|li|d[ltd]|table|thead|tbody|tr|t[hd]|caption|fieldset|legend|input|textarea|select|figure|figcaption|blockquote|a|img|svg|label|kbd)(?=[\s>/])((?:[^>"'`]|"[^"]*"|'[^']*')*)>/g;

const files = (readdirSync('src/components', { recursive: true }) as string[]).filter(
  (file) => /\.(ts|html)$/.test(file) && !file.endsWith('.spec.ts'),
);
const read = (file: string): string => readFileSync(`src/components/${file}`, 'utf8');
/** De un .ts, solo las plantillas: los ejemplos de los comentarios no cuentan. */
const templates = (file: string): string =>
  file.endsWith('.html') ? read(file) : (read(file).match(/template: `[^`]*`/g) ?? []).join('\n');

describe('reset de los componentes', () => {
  const css: string = readFileSync('src/styles/reset.css', 'utf8');

  it('cada etiqueta nativa lleva `ui-reset`: sin Tailwind, saldría con el estilo del navegador', () => {
    const missing = files.flatMap((file) =>
      [...templates(file).matchAll(NATIVE)]
        .filter((tag) => !tag[2].includes('ui-reset'))
        .map((tag) => `${file}: <${tag[1]}>`),
    );
    expect(missing).toEqual([]);
  });

  it('todos los componentes están en la lista de reset.css', () => {
    const listed = new Set(css.match(/\bui-[a-z-]+/g));
    const selectors = files.flatMap((file) =>
      [...read(file).matchAll(/selector: '(ui-[a-z-]+)'/g)].map((match) => match[1]),
    );
    expect(selectors.length).toBeGreaterThan(100);
    expect(selectors.filter((selector) => !listed.has(selector))).toEqual([]);
  });

  it('la librería lleva el mismo reset que el sitio', () => {
    expect(readFileSync('projects/highstack/ui/styles/reset.css', 'utf8') === css).toBe(true);
  });
});
