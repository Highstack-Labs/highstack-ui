// @ts-expect-error El proyecto no incluye los tipos de Node; solo se usa aquí.
import { readFileSync } from 'node:fs';
import { CHECKLIST, HEIGHTS, MOTION, RADII, SPACES, TYPE } from './design-rules';

describe('Reglas de diseño', () => {
  const guide: string = readFileSync('AI-USAGE-GUIDE.md', 'utf8');
  const section = guide.slice(guide.indexOf('## 3. Reglas de diseño'), guide.indexOf('\n## 4. '));

  it('la guía para IA repite los mismos valores que la página', () => {
    const rows = [
      ...SPACES.map((s) => `| ${s.px} | ${s.use} |`),
      ...TYPE.map((t) => `| ${t.name} | ${t.size} / ${t.line} | ${t.weight} | ${t.use} |`),
      ...RADII.map((r) => `| ${r.px} | ${r.use} |`),
      ...MOTION.map((m) => `| \`${m.name}\` | ${m.use} |`),
      ...CHECKLIST.map((item, i) => `${i + 1}. ${item}`),
      HEIGHTS.map((h) => `\`${h.size}\` ${h.px}`).join(', '),
    ];
    expect(rows.filter((row) => !section.includes(row))).toEqual([]);
  });

  it('la copia que sirve el sitio es la misma', () => {
    expect(readFileSync('public/AI-USAGE-GUIDE.md', 'utf8') === guide).toBe(true);
  });
});
