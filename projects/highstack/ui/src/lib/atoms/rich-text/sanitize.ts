/** Etiquetas que se conservan, y en qué se convierten las que tienen un equivalente. */
const TAGS: Record<string, string> = {
  P: 'p',
  DIV: 'p',
  BR: 'br',
  STRONG: 'strong',
  B: 'strong',
  EM: 'em',
  I: 'em',
  U: 'u',
  S: 's',
  STRIKE: 's',
  DEL: 's',
  H1: 'h2',
  H2: 'h2',
  H3: 'h3',
  H4: 'h3',
  UL: 'ul',
  OL: 'ol',
  LI: 'li',
  BLOCKQUOTE: 'blockquote',
  A: 'a',
};
/** Estas se van con todo lo de dentro; de las demás se conserva el texto. */
const DROPPED = new Set([
  'SCRIPT',
  'STYLE',
  'TEMPLATE',
  'NOSCRIPT',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'SVG',
  'MATH',
  'HEAD',
  'TITLE',
]);
const BLOCKS = 'p, h2, h3, ul, ol, blockquote';

/** El enlace si es de los que se pueden abrir sin riesgo; si no, ''. Sin protocolo se asume https. */
export function safeUrl(text: string): string {
  const url = text.trim();
  if (!url) return '';
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  // Con otro protocolo (`javascript:`, `data:`) no se acepta, aunque venga con espacios o controles.
  if (/^[^/?#.]*:/.test(url)) return '';
  if (/^[/#?]/.test(url)) return url.startsWith('//') ? '' : url;
  return /^[\w-]+(\.[\w-]+)+/.test(url) ? `https://${url}` : '';
}

/**
 * Deja solo el formato que el editor sabe hacer: sin estilos, clases, scripts ni atributos ajenos. Lo
 * que se pega de Word o de una web entra limpio. Devuelve '' si no queda texto.
 */
export function sanitizeHtml(html: string): string {
  // Un documento aparte: aquí nada se ejecuta ni se descarga.
  const source = new DOMParser().parseFromString(html, 'text/html');
  const out = source.implementation.createHTMLDocument('').createElement('div');
  copy(source.body, out);
  wrapLoose(out);
  return out.textContent?.trim() ? out.innerHTML : '';
}

/** El texto suelto pasa a un párrafo: la primera línea que se escribe no siempre trae el suyo. */
function wrapLoose(root: HTMLElement): void {
  let paragraph: HTMLElement | null = null;
  for (const node of [...root.childNodes]) {
    if (node.nodeType === Node.ELEMENT_NODE && (node as Element).matches(BLOCKS)) {
      paragraph = null;
      continue;
    }
    // Los espacios entre bloques son del formato del HTML, no una línea.
    if (!paragraph && !node.textContent?.trim()) {
      node.remove();
      continue;
    }
    if (!paragraph) {
      paragraph = root.ownerDocument.createElement('p');
      root.insertBefore(paragraph, node);
    }
    paragraph.append(node);
  }
}

function copy(from: Node, to: HTMLElement): void {
  for (const node of from.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      to.append(node.textContent ?? '');
      continue;
    }
    if (!(node.nodeType === Node.ELEMENT_NODE)) continue;
    const element = node as Element;
    const tag = element.tagName.toUpperCase();
    if (DROPPED.has(tag)) continue;

    const name = TAGS[tag];
    // Un bloque con otros dentro (el <div> que envuelve párrafos) sobra: se queda lo de dentro.
    const wrapper =
      name === 'p' && !!element.querySelector('p, div, h1, h2, h3, h4, ul, ol, blockquote');
    if (!name || wrapper) {
      copy(element, to);
      continue;
    }
    const clean = to.ownerDocument.createElement(name);
    if (name === 'a') {
      const href = safeUrl(element.getAttribute('href') ?? '');
      if (!href) {
        copy(element, to);
        continue;
      }
      clean.setAttribute('href', href);
      clean.setAttribute('rel', 'noopener noreferrer');
      clean.setAttribute('target', '_blank');
    }
    copy(element, clean);
    // Una negrita o un enlace vacíos no se ven y ensucian; un párrafo vacío sí es una línea en blanco.
    if (!clean.textContent && !clean.matches(BLOCKS) && name !== 'br' && name !== 'li') continue;
    to.append(clean);
  }
}
