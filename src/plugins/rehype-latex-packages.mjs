// LaTeX packages in text: sans serif, as in LaTeX's own documentation (src/styles/prose.css), and linked
// to CTAN at the first mention in a post. In a .qmd, write [biblatex]{.pkg}; in a .md, what Quarto makes
// of it: <span class="pkg">biblatex</span>. Headings and links get only the font.
const OPEN = '<span class="pkg">';
const isRaw = (node, value) => node?.type === 'raw' && node.value === value;

export default function rehypeLatexPackages() {
  return (tree) => {
    const seen = new Set();
    const walk = (parent, linked) => {
      for (let i = 0; i < parent.children.length; i++) {
        const node = parent.children[i];
        const [name, end] = parent.children.slice(i + 1, i + 3);
        if (isRaw(node, OPEN) && name?.type === 'text' && isRaw(end, '</span>')) {
          const id = name.value.toLowerCase();
          const first = linked && !seen.has(id);
          if (first) seen.add(id);
          const link = {
            type: 'element',
            tagName: 'a',
            properties: { href: `https://ctan.org/pkg/${id}` },
            children: [name],
          };
          parent.children.splice(i, 3, {
            type: 'element',
            tagName: 'span',
            properties: { className: ['pkg'] },
            children: [first ? link : name],
          });
        } else if (node.children) walk(node, linked && !/^(a|h[1-6])$/.test(node.tagName));
      }
    };
    walk(tree, true);
  };
}
