// @ts-expect-error El proyecto no incluye los tipos de Node; solo se usa aquí.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const ROOT = 'projects/highstack/ui';
const read = (path: string): string => readFileSync(`${ROOT}/${path}`, 'utf8');
const entries = JSON.parse(read('package.json')).exports as Record<string, string>;

/** Lo que publica un archivo: `export *` o cada nombre, con la ruta desde `src/lib`. */
function published(file: string): string[] {
  const code = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
  return [
    ...code.matchAll(/export (type )?(\*|\{[^}]*\}) from '(?:\.\.?\/)+lib\/([^']+)'/g),
  ].flatMap(([, , what, from]) =>
    what === '*'
      ? [`${from} *`]
      : what
          .slice(1, -1)
          .split(',')
          .map((name) => name.replace(/\btype /, '').trim())
          .filter(Boolean)
          .map((name) => `${from} ${name}`),
  );
}

/** Lo que publica una entrada, sea un archivo que reúne varios o el del propio componente. */
const ofEntry = (file: string): string[] =>
  file.startsWith('./src/lib/')
    ? [`${file.slice('./src/lib/'.length).replace(/\.ts$/, '')} *`]
    : published(file.slice(2));

describe('entradas de la librería', () => {
  const names = Object.keys(entries).filter((key) => key !== '.' && key !== './styles.css');

  it('cada componente tiene la suya, con el nombre de su carpeta', () => {
    const folders = readdirSync(`${ROOT}/src/lib/atoms`) as string[];
    expect(folders.filter((folder) => !entries[`./${folder}`])).toEqual([]);
  });

  it('cada una apunta a un archivo que existe', () => {
    expect(names.filter((name) => !existsSync(`${ROOT}/${entries[name]}`))).toEqual([]);
  });

  it('juntas publican lo mismo que la entrada general, y nada dos veces', () => {
    const all = names.flatMap((name) => ofEntry(entries[name]));
    expect([...all].sort()).toEqual(published('src/public-api.ts').sort());
    expect(new Set(all).size).toBe(all.length);
  });
});
