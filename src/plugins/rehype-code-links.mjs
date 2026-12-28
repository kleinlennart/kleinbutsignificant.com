// A link in the text to a line of the post's code: [`labels`](#labels) jumps to the first `labels <- …`,
// or for an argument to the first `vcov = …` on a line of its own. The line lights up (prose.css).
// Other links to a # on the page, such as a heading, stay as they are.
const text = (node) => node.value ?? (node.children ?? []).map(text).join('');

export default function rehypeCodeLinks() {
  return (tree) => {
    const wanted = new Set();
    const lines = [];
    const visit = (node) => {
      const { href, className, class: shikiClass } = node.properties ?? {};
      if (node.tagName === 'a' && href?.startsWith('#')) {
        if (node.children.some((child) => child.tagName === 'code')) wanted.add(href.slice(1));
      }
      if (node.tagName === 'span' && [className ?? shikiClass].flat().includes('line'))
        lines.push(node);
      else node.children?.forEach(visit);
    };
    visit(tree);
    const find = (start) => lines.find((node) => text(node).trimStart().startsWith(start));
    for (const name of wanted) {
      const line = find(`${name} <-`) ?? find(`${name} = `);
      if (line) line.properties.id = name;
    }
  };
}
