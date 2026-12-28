/** Trozo de texto dentro de una línea. */
export interface Inline {
  text: string;
  bold?: boolean;
  code?: boolean;
  href?: string;
}

export interface ListItem {
  text: Inline[];
  /** Lista anidada; solo se admite un nivel. */
  children: Inline[][];
}

export type Block =
  | { type: 'heading'; level: number; id: string; text: Inline[]; plain: string }
  | { type: 'paragraph' | 'quote'; text: Inline[] }
  | { type: 'list'; ordered: boolean; items: ListItem[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; header: Inline[][]; rows: Inline[][][] };

const FENCE = /^```(\w*)\s*$/;
const HEADING = /^(#{1,6})\s+(.+)$/;
const RULE = /^-{3,}\s*$/;
const ITEM = /^(\s*)(?:[-*]|(\d+)\.)\s+(.+)$/;
const ROW = /^\s*\|(.+)\|\s*$/;
const INLINE = /`([^`]+)`|\*\*((?:`[^`]*`|[^`])+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Código, negrita y enlaces. Lo demás queda como texto. */
export function parseInline(source: string, bold = false): Inline[] {
  const parts: Inline[] = [];
  const style = bold ? { bold } : {};
  let last = 0;
  for (const match of source.matchAll(INLINE)) {
    if (match.index > last) parts.push({ text: source.slice(last, match.index), ...style });
    const [whole, code, strong, label, href] = match;
    if (code) parts.push({ text: code, code: true, ...style });
    else if (strong) parts.push(...parseInline(strong, true));
    else parts.push({ text: label, href, ...style });
    last = match.index + whole.length;
  }
  if (last < source.length) parts.push({ text: source.slice(last), ...style });
  return parts;
}

const plainText = (parts: Inline[]) => parts.map((p) => p.text).join('');

/** Celdas de una fila; una barra dentro de `código` no separa. */
const cells = (row: string) =>
  (row.match(/(?:`[^`]*`|[^|`])+/g) ?? []).map((cell) => parseInline(cell.trim()));

/**
 * El Markdown que usa la guía para IA: títulos, párrafos, citas, listas, tablas y bloques de código.
 * Devuelve datos, no HTML, para pintarlo con los componentes del sitio.
 */
export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  const ids = new Map<string, number>();
  let i = 0;

  const startsBlock = (line: string) =>
    !line.trim() ||
    line.startsWith('>') ||
    [FENCE, HEADING, RULE, ITEM, ROW].some((pattern) => pattern.test(line));

  while (i < lines.length) {
    const line = lines[i];

    const fence = FENCE.exec(line);
    if (fence) {
      const start = ++i;
      while (i < lines.length && !lines[i].startsWith('```')) i++;
      blocks.push({ type: 'code', lang: fence[1], code: lines.slice(start, i++).join('\n') });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const text = parseInline(heading[2]);
      const plain = plainText(text);
      blocks.push({ type: 'heading', level: heading[1].length, id: slug(plain, ids), text, plain });
      i++;
      continue;
    }

    if (ROW.test(line)) {
      const rows: string[] = [];
      for (let row; (row = ROW.exec(lines[i] ?? '')); i++) rows.push(row[1]);
      const [header, , ...body] = rows;
      blocks.push({ type: 'table', header: cells(header), rows: body.map(cells) });
      continue;
    }

    const first = ITEM.exec(line);
    if (first) {
      const items: ListItem[] = [];
      for (let item; (item = ITEM.exec(lines[i] ?? '')); i++) {
        const text = parseInline(item[3]);
        const parent = items.at(-1);
        if (item[1] && parent) parent.children.push(text);
        else items.push({ text, children: [] });
      }
      blocks.push({ type: 'list', ordered: !!first[2], items });
      continue;
    }

    if (!line.trim() || RULE.test(line)) {
      i++;
      continue;
    }

    const quote = line.startsWith('>');
    const text = [line.replace(/^>\s?/, '')];
    for (i++; i < lines.length; i++) {
      if (quote ? !lines[i].startsWith('>') : startsBlock(lines[i])) break;
      text.push(lines[i].replace(/^>\s?/, ''));
    }
    blocks.push({ type: quote ? 'quote' : 'paragraph', text: parseInline(text.join(' ')) });
  }
  return blocks;
}

/** Id para enlazar un título; los repetidos llevan número. */
function slug(text: string, used: Map<string, number>): string {
  const base =
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'seccion';
  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count ? `${base}-${count + 1}` : base;
}
