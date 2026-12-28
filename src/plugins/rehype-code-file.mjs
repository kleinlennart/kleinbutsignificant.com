// A code block with a file name gets a header bar (src/styles/prose.css). In a .qmd, write
//   ```{.latex filename="main.tex"}
// which Quarto turns into a bold line before the code; in a .md, write that line: **main.tex**
// or, for a chunk that runs, `#| filename: "R/utils/reg_table.R"`. The bar also names the language, so LaTeX
// doesn't pass for R code.
const LABELS = { latex: 'LaTeX', tex: 'LaTeX', r: 'R' };

const isSpace = (node) => node.type === 'text' && !node.value.trim();

/** The file name, if a paragraph holds nothing but that in bold. */
function fileName(node) {
  if (node.tagName !== 'p' || node.children.length !== 1) return;
  const [strong] = node.children;
  const value = strong.tagName === 'strong' && strong.children[0]?.value;
  return value && /^[\w./-]*\.\w+$/.test(value) ? value : undefined;
}

export default function rehypeCodeFile() {
  return (tree) => {
    const walk = (parent) => {
      const nodes = parent.children.filter((node) => !isSpace(node));
      nodes.forEach((node, i) => {
        const pre = nodes[i + 1];
        const language = pre?.properties?.dataLanguage;
        const name = language && fileName(node);
        if (name) {
          node.properties = { className: ['code-file'], dataLabel: LABELS[language] };
          node.children = [{ type: 'text', value: name }];
          pre.properties.className = [pre.properties.className ?? []].flat().concat('in-file');
        } else if (node.children) walk(node);
      });
    };
    walk(tree);
  };
}
