// A code block with a file name gets a header bar (src/styles/prose.css). In a .qmd, write
//   ```{.latex filename="main.tex"}
// which Quarto turns into a bold line before the code; in a .md, write that line: **main.tex**
// or, for a chunk that runs, `#| filename: "R/utils/regression_table.R"`. The bar also names the language, so LaTeX
// doesn't pass for R code.
// Shell code without a file name is typed into a terminal, not the R console: its bar says "Terminal".
const LABELS = { latex: 'LaTeX', tex: 'LaTeX', r: 'R', bash: 'Bash', sh: 'Bash' };
const SHELL = ['bash', 'sh'];

const isSpace = (node) => node.type === 'text' && !node.value.trim();

/** The file name, if a paragraph holds nothing but that in bold. */
function fileName(node) {
  if (node.tagName !== 'p' || node.children.length !== 1) return;
  const [strong] = node.children;
  const value = strong.tagName === 'strong' && strong.children[0]?.value;
  return value && /^[\w./-]*\.[\w-]+$/.test(value) ? value : undefined;
}

/** The bar above a code block, which joins the block to it. */
function bar(name, pre) {
  pre.properties.className = [pre.properties.className ?? []].flat().concat('in-file');
  return {
    type: 'element',
    tagName: 'p',
    properties: { className: ['code-file'], dataLabel: LABELS[pre.properties.dataLanguage] },
    children: [{ type: 'text', value: name }],
  };
}

export default function rehypeCodeFile() {
  return (tree) => {
    const walk = (parent) => {
      const nodes = parent.children.filter((node) => !isSpace(node));
      const replace = (node, ...by) =>
        parent.children.splice(parent.children.indexOf(node), 1, ...by);
      nodes.forEach((node, i) => {
        const next = nodes[i + 1];
        const name = next?.properties?.dataLanguage && fileName(node);
        const hasBar = i > 0 && fileName(nodes[i - 1]);
        if (name) replace(node, bar(name, next));
        else if (SHELL.includes(node.properties?.dataLanguage)) {
          if (!hasBar) replace(node, bar('Terminal', node), node);
        } else if (node.children) walk(node);
      });
    };
    walk(tree);
  };
}
