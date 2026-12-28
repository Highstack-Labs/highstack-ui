export type TokenType = 'plain' | 'comment' | 'string' | 'keyword';

export interface Token {
  type: TokenType;
  text: string;
}

const COMMENT = String.raw`<!--[\s\S]*?-->|/\*[\s\S]*?\*/|(?<!:)//.*`;
const STRING = String.raw`"[^"\n]*"|'[^'\n]*'|` + '`[^`]*`';

/** Qué se resalta como palabra clave en cada lenguaje. */
const KEYWORDS: Record<string, string> = {
  html: String.raw`</?[a-zA-Z][\w-]*|/?>|@(?:if|else|for|empty|switch|case|default|let)\b`,
  css: String.raw`@[\w-]+|--[\w-]+`,
  typescript: String.raw`@[A-Z]\w*|\b(?:import|from|export|class|const|let|readonly|private|protected|return|new|this|if|else|async|await|function|interface|type|true|false|null|undefined)\b`,
};

/** Resaltado mínimo para los snippets. Los lenguajes sin reglas salen como texto plano. */
export function highlight(code: string, lang: string): Token[] {
  const keywords = KEYWORDS[lang];
  if (!keywords) return [{ type: 'plain', text: code }];

  const pattern = new RegExp(
    `(?<comment>${COMMENT})|(?<string>${STRING})|(?<keyword>${keywords})`,
    'g',
  );
  const tokens: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > last) tokens.push({ type: 'plain', text: code.slice(last, match.index) });
    const type = match.groups?.['comment']
      ? 'comment'
      : match.groups?.['string']
        ? 'string'
        : 'keyword';
    tokens.push({ type, text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ type: 'plain', text: code.slice(last) });
  return tokens;
}
