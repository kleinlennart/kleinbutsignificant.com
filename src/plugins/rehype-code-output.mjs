// Tells output apart from code: an unlabelled block right after a code block (or after other
// output) is what that code printed. Quarto writes it that way. It gets the class "output"
// (src/styles/prose.css). In printed tibbles, the header, column types and row numbers step back;
// after R code, NA stands out.

/** The text of a node and everything in it. */
const toString = (node) => node.value ?? (node.children ?? []).map(toString).join('');
const language = (node) =>
  node?.tagName === 'pre' ? String(node.properties?.dataLanguage ?? 'plaintext') : undefined;
const text = (value) => ({ type: 'text', value });
const span = (className, value) => ({
  type: 'element',
  tagName: 'span',
  properties: { className: [className] },
  children: [text(value)],
});

/** One printed line as nodes. */
function line(value, { tibble, r }) {
  if (tibble && /^(# |\s*(<[^<>\s]+>\s*)+$)/.test(value)) return [span('dim', value)];
  const start = value.match(tibble ? /^\s*\d+(?= )/ : /^\s*\[\d+\](?= )/)?.[0] ?? '';
  const nodes = start ? [span('dim', start)] : [];
  const rest = value.slice(start.length);
  if (!r) return [...nodes, text(rest)];
  // Not inside quotes: "NA" is a string. <NA> is how factors and characters print it.
  for (const part of rest.split(/(<NA>|(?<![\w."])NA(?![\w."]))/)) {
    if (part) nodes.push(/^<?NA>?$/.test(part) ? span('na', part) : text(part));
  }
  return nodes;
}

export default function rehypeCodeOutput() {
  return (tree) => {
    const walk = (parent) => {
      let code; // language of the code block just before
      for (const node of parent.children) {
        if (node.type === 'text' && !node.value.trim()) continue;
        const lang = language(node);
        if (lang === 'plaintext' && code) {
          const value = toString(node).replace(/\n$/, '');
          const context = { tibble: /^\s*# A tibble/.test(value), r: code === 'r' };
          const lines = value.split('\n').flatMap((l) => [...line(l, context), text('\n')]);
          node.properties = { className: ['output'] };
          node.children = [
            { type: 'element', tagName: 'code', properties: {}, children: lines.slice(0, -1) },
          ];
          continue;
        }
        code = lang === 'plaintext' ? undefined : lang;
        if (node.children && !lang) walk(node);
      }
    };
    walk(tree);
  };
}
