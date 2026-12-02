// Text inside these elements is never linked.
const SKIP = new Set(['A', 'BUTTON', 'CODE', 'PRE', 'SCRIPT', 'STYLE', 'TEXTAREA', 'SELECT', 'SVG']);

// Letters, combining marks (needed for Indic and other scripts), digits, underscore.
const WORD = '[\\p{L}\\p{M}\\p{N}_]';
const IS_WORD = new RegExp(WORD, 'u');

const escapeRegExp = (value) => value.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');

const toKey = (value) => value.replace(/\s+/g, ' ').toUpperCase().toLowerCase();

/**
 * Build one regular expression covering every keyword. Returns null when there
 * is nothing to match.
 */
export function compile(rules) {
  const links = new Map();
  const keywords = [];

  for (const { keyword, link } of rules || []) {
    const text = String(keyword || '').trim();

    if (!text || !/^https?:\/\//i.test(link || '')) continue;

    links.set(toKey(text), link);
    keywords.push(text);
  }

  if (!keywords.length) return null;

  // Longest first, so "machine learning" wins over "machine".
  keywords.sort((a, b) => b.length - a.length);

  const alternatives = keywords.map((keyword) => {
    const chars = Array.from(keyword);
    const body = keyword.split(/\s+/).map(escapeRegExp).join('\\s+');

    // Require a word boundary only on sides that end in a word character,
    // so that keywords such as "C++" or ".NET" still match.
    const before = IS_WORD.test(chars[0]) ? `(?<!${WORD})` : '';
    const after = IS_WORD.test(chars[chars.length - 1]) ? `(?!${WORD})` : '';

    return before + body + after;
  });

  return { pattern: new RegExp(alternatives.join('|'), 'giu'), links };
}

function isSkipped(node, root) {
  for (let el = node.parentNode; el && el !== root; el = el.parentNode) {
    if (SKIP.has(el.nodeName.toUpperCase())) return true;
  }

  return false;
}

/**
 * Return `html` with every unlinked occurrence of a keyword wrapped in a link.
 * Only text is touched, never tag names or attributes.
 */
export default function linkify(html, compiled, doc = document) {
  if (!html || !compiled) return html;

  const { pattern, links } = compiled;

  // A <template> is inert: parsing into it runs no scripts and loads no images.
  const template = doc.createElement('template');
  template.innerHTML = html;
  const root = template.content;

  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const textNodes = [];

  while (walker.nextNode()) textNodes.push(walker.currentNode);

  let changed = false;

  for (const node of textNodes) {
    if (isSkipped(node, root)) continue;

    const text = node.nodeValue;
    const fragment = doc.createDocumentFragment();
    let end = 0;

    for (const match of text.matchAll(pattern)) {
      const href = links.get(toKey(match[0]));

      if (!href) continue;

      const anchor = doc.createElement('a');
      anchor.setAttribute('href', href);
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener');
      anchor.setAttribute('class', 'Autolink');
      anchor.textContent = match[0]; // keeps the author's capitalisation

      fragment.append(text.slice(end, match.index), anchor);
      end = match.index + match[0].length;
    }

    if (!end) continue;

    fragment.append(text.slice(end));
    node.parentNode.replaceChild(fragment, node);
    changed = true;
  }

  return changed ? template.innerHTML : html;
}
